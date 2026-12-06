import {
  ArrowRight,
  Award,
  Check,
  Download,
  Mic,
  RotateCcw,
  Shuffle,
  Square,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERVIEW_QUESTIONS, INTERVIEW_TRACKS } from '../data/interviewBank';
import { InterviewQuestion, InterviewTrackId, PracticeSession } from '../types';
import { computeTakeXpBonus, getInterviewTrackStats } from '../utils/gamification';
import { getBestRecorderMime } from '../utils/pitchDetection';
import { analyzeTranscript, formatDuration, getPaceAssessment } from '../utils/speechAnalysis';
import { AudioVisualizer } from './AudioVisualizer';
import { ImpromptuView } from './ImpromptuView';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type InterviewMode = InterviewTrackId | 'mock' | 'impromptu';
type QuestionSubTab = 'facts' | 'model' | 'practice';

interface InterviewCoachViewProps {
  completedInterviewIds: string[];
  interviewDrafts: Record<string, string>;
  onChangeDraft: (questionId: string, text: string) => void;
  onSaveInterviewSession: (
    session: PracticeSession,
    questionId: string,
    isFirstTime: boolean,
    bonusReasons: string[]
  ) => void;
  onCompleteMockRound: (questionIds: string[]) => void;
  onSaveImpromptuSession: (session: PracticeSession) => void;
}

function pickMockRoundQuestions(): InterviewQuestion[] {
  const pickFrom = (track: InterviewTrackId) => {
    const pool = INTERVIEW_QUESTIONS.filter((q) => q.track === track);
    return pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
  };
  return [pickFrom('sales'), pickFrom('technical'), pickFrom('leadership')];
}

export function InterviewCoachView({
  completedInterviewIds,
  interviewDrafts,
  onChangeDraft,
  onSaveInterviewSession,
  onCompleteMockRound,
  onSaveImpromptuSession,
}: InterviewCoachViewProps) {
  const [mode, setMode] = useState<InterviewMode>('sales');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(INTERVIEW_QUESTIONS[0].id);
  const [subTab, setSubTab] = useState<QuestionSubTab>('facts');

  // Mock 3-question round state
  const [mockQuestions, setMockQuestions] = useState<InterviewQuestion[]>(() => pickMockRoundQuestions());
  const [mockIndex, setMockIndex] = useState(0);
  const [mockCompletedSteps, setMockCompletedSteps] = useState<boolean[]>([false, false, false]);
  const [mockRewarded, setMockRewarded] = useState(false);

  // Audio & recording state
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioExt, setAudioExt] = useState<string>('webm');
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isRecordingRef = useRef(false);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const completedSet = useMemo(() => new Set(completedInterviewIds), [completedInterviewIds]);
  const trackStats = useMemo(() => getInterviewTrackStats(completedInterviewIds), [completedInterviewIds]);

  const activeTrackQuestions = useMemo(() => {
    if (mode === 'sales' || mode === 'technical' || mode === 'leadership') {
      return INTERVIEW_QUESTIONS.filter((q) => q.track === mode);
    }
    return [];
  }, [mode]);

  const currentQuestion: InterviewQuestion = useMemo(() => {
    if (mode === 'mock') {
      return mockQuestions[mockIndex] ?? mockQuestions[0];
    }
    return (
      activeTrackQuestions.find((q) => q.id === selectedQuestionId) ??
      activeTrackQuestions[0] ??
      INTERVIEW_QUESTIONS[0]
    );
  }, [mode, mockQuestions, mockIndex, activeTrackQuestions, selectedQuestionId]);

  const stopSpeech = useCallback(() => {
    if (canSpeak) window.speechSynthesis.cancel();
    setIsSpeakingTts(false);
  }, [canSpeak]);

  const speakText = useCallback(
    (text: string) => {
      if (!canSpeak || !text.trim()) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.93;
      u.onstart = () => setIsSpeakingTts(true);
      u.onend = () => setIsSpeakingTts(false);
      u.onerror = () => setIsSpeakingTts(false);
      window.speechSynthesis.speak(u);
    },
    [canSpeak]
  );

  const stopRecordingResources = useCallback(() => {
    isRecordingRef.current = false;
    setIsRecording(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAnalyserNode(null);
  }, []);

  const resetTake = useCallback(() => {
    stopRecordingResources();
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setMicError(null);
    setSavedFeedback(null);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [stopRecordingResources]);

  // Reset recording whenever question or mode changes
  useEffect(() => {
    stopSpeech();
    resetTake();
  }, [currentQuestion.id, mode, resetTake, stopSpeech]);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopRecordingResources();
    };
  }, [stopRecordingResources, stopSpeech]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const handleSelectMode = (nextMode: InterviewMode) => {
    setMode(nextMode);
    if (nextMode === 'sales' || nextMode === 'technical' || nextMode === 'leadership') {
      const first = INTERVIEW_QUESTIONS.find((q) => q.track === nextMode);
      if (first) setSelectedQuestionId(first.id);
      setSubTab('facts');
    }
  };

  const startRecording = async () => {
    stopSpeech();
    setMicError(null);
    setSavedFeedback(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    chunksRef.current = [];

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Mic is not available here. Timer-only mode is running.');
      isRecordingRef.current = true;
      setIsRecording(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      mediaStreamRef.current = stream;

      const AudioContextCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioContextCtor();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      setAnalyserNode(analyser);

      if (typeof MediaRecorder !== 'undefined') {
        const { mimeType, ext } = getBestRecorderMime();
        setAudioExt(ext);
        const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = rec;
        rec.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        rec.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: rec.mimeType || mimeType || 'audio/mp4' });
            setAudioUrl(URL.createObjectURL(blob));
          }
        };
        rec.start(250);
      }

      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

      if (SpeechRecCtor) {
        try {
          const rec = new SpeechRecCtor();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-US';
          rec.onresult = (event) => {
            let interim = '';
            let added = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const r = event.results[i];
              if (r.isFinal) added += `${r[0].transcript} `;
              else interim += r[0].transcript;
            }
            if (added) setFinalTranscript((p) => `${p}${added}`);
            setInterimTranscript(interim);
          };
          rec.onend = () => {
            if (isRecordingRef.current) {
              try {
                rec.start();
              } catch {
                // ignore
              }
            }
          };
          recognitionRef.current = rec;
          rec.start();
        } catch {
          // ignore speech recognition errors
        }
      }

      isRecordingRef.current = true;
      setIsRecording(true);
    } catch {
      setMicError('Please allow microphone access in your browser to record your answer.');
    }
  };

  const handleStopRecording = () => {
    setFinalTranscript((prev) => (interimTranscript ? `${prev} ${interimTranscript}`.trim() : prev.trim()));
    setInterimTranscript('');
    stopRecordingResources();
  };

  const combinedTranscript = `${finalTranscript}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim();
  const analysis = useMemo(
    () => analyzeTranscript(combinedTranscript, elapsedSec),
    [combinedTranscript, elapsedSec]
  );
  const paceStatus = getPaceAssessment(analysis.wpm, 120, 150);

  const activeCueIndex = useMemo(() => {
    if (!isRecording && elapsedSec === 0) return -1;
    let sum = 0;
    for (let i = 0; i < currentQuestion.cues.length; i++) {
      sum += currentQuestion.cues[i].durationSec;
      if (elapsedSec < sum) return i;
    }
    return currentQuestion.cues.length - 1;
  }, [currentQuestion.cues, elapsedSec, isRecording]);

  const handleSavePractice = () => {
    const isFirstTime = !completedSet.has(currentQuestion.id);
    const baseXp = isFirstTime ? 50 : 25;
    const { bonusXp, reasons } = computeTakeXpBonus({
      wordCount: analysis.wordCount,
      fillerCount: analysis.fillerCount,
      wpm: analysis.wpm,
      durationSec: elapsedSec,
    });
    const totalXp = baseXp + bonusXp;

    const session: PracticeSession = {
      id: `int-${Date.now()}`,
      day: null,
      interviewId: currentQuestion.id,
      track: currentQuestion.track,
      title: `Interview (${currentQuestion.trackLabel.split(' ')[0]}): ${currentQuestion.shortTitle}`,
      completedAt: new Date().toISOString(),
      durationSec: elapsedSec,
      wordCount: analysis.wordCount,
      wpm: analysis.wpm,
      fillerCount: analysis.fillerCount,
      hedgeCount: analysis.hedgeCount,
      rubric: {
        clarity: analysis.clarityScorePct >= 95 ? 4 : 3,
        pacing: paceStatus.tone === 'optimal' ? 4 : 3,
        fillerDiscipline: analysis.fillerCount <= 1 ? 5 : analysis.fillerCount <= 3 ? 4 : 3,
        structure: 4,
        authority: 4,
      },
      reflection: interviewDrafts[currentQuestion.id] ?? '',
      transcript: combinedTranscript,
      xpEarned: totalXp,
    };

    onSaveInterviewSession(session, currentQuestion.id, isFirstTime, reasons);

    if (mode === 'mock') {
      const nextDone = mockCompletedSteps.map((v, i) => (i === mockIndex ? true : v));
      setMockCompletedSteps(nextDone);
      if (nextDone.every(Boolean) && !mockRewarded) {
        setMockRewarded(true);
        onCompleteMockRound(mockQuestions.map((q) => q.id));
        setSavedFeedback(`Mock Round complete! +${totalXp} XP + 120 XP Round Bonus.`);
        return;
      }
    }

    const bonusText = reasons.length > 0 ? ` (${reasons.join(' · ')})` : '';
    setSavedFeedback(`Saved! You earned +${totalXp} XP${bonusText}.`);
  };

  const handleNewMockRound = () => {
    setMockQuestions(pickMockRoundQuestions());
    setMockIndex(0);
    setMockCompletedSteps([false, false, false]);
    setMockRewarded(false);
    resetTake();
  };

  const fullModelText = currentQuestion.modelParts.map((p) => p.text).join(' ');
  const activeTrackMeta = INTERVIEW_TRACKS.find((t) => t.id === currentQuestion.track);
  const progressPct = Math.min(100, Math.round((elapsedSec / currentQuestion.targetDurationSec) * 100));

  return (
    <div className="space-y-6">
      {/* Header & Track Mode Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#64748B]">
            Built from Huyen’s CV, Data &amp; AI Deck &amp; Leadership Profile · Simple English
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#0F172A]">
            Interview Coach
          </h1>
          <p className="text-xs text-[#475569] font-mono-tabular">
            Sales {trackStats.sales.done}/{trackStats.sales.total} · Tech &amp; AI {trackStats.technical.done}/
            {trackStats.technical.total} · Leadership {trackStats.leadership.done}/{trackStats.leadership.total}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAEFF5] rounded-lg" role="tablist">
          {(
            [
              { id: 'sales', label: 'Sales (5)' },
              { id: 'technical', label: 'Tech & AI (5)' },
              { id: 'leadership', label: 'Leadership (5)' },
              { id: 'mock', label: 'Mock Round' },
              { id: 'impromptu', label: 'Impromptu' },
            ] as { id: InterviewMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => handleSelectMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === tab.id
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Impromptu Sub-View */}
      {mode === 'impromptu' ? (
        <ImpromptuView onSaveSession={onSaveImpromptuSession} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT MAIN STAGE */}
          <div className="lg:col-span-8 space-y-6">
            {/* Mock Round Banner (when in Mock Round mode) */}
            {mode === 'mock' && (
              <section className="bg-white border border-[#BFDBFE] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      3-Question Mock Interview Challenge · +120 XP Bonus
                    </p>
                    <p className="text-xs text-[#475569]">
                      Answer 1 Sales, 1 Tech &amp; AI, and 1 Leadership question in one round—just like a real panel interview.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNewMockRound}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#F7F8FA] border border-[#E2E6EC] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    New 3 Questions
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {mockQuestions.map((mq, idx) => {
                    const active = idx === mockIndex;
                    const done = mockCompletedSteps[idx];
                    return (
                      <button
                        key={mq.id}
                        type="button"
                        onClick={() => setMockIndex(idx)}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EFF6FF] border-[#93C5FD]'
                            : done
                            ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                            : 'bg-[#F7F8FA] border-[#E2E6EC]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-medium">
                          <span className={done ? 'text-[#059669]' : 'text-[#1D4ED8]'}>
                            Q{idx + 1} · {mq.track === 'technical' ? 'Tech & AI' : mq.track === 'sales' ? 'Sales' : 'Leader'}
                          </span>
                          {done && <Check className="w-3.5 h-3.5 text-[#059669]" />}
                        </div>
                        <p className="text-xs font-semibold text-[#0F172A] mt-1 line-clamp-1">{mq.shortTitle}</p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Question Stage Card */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#1D4ED8]">{currentQuestion.trackLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Framework: {currentQuestion.framework}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">Target {formatDuration(currentQuestion.targetDurationSec)}</span>
                    {completedSet.has(currentQuestion.id) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#059669]">Practiced</span>
                      </>
                    )}
                  </div>
                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => (isSpeakingTts ? stopSpeech() : speakText(currentQuestion.question))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Hear Question
                    </button>
                  )}
                </div>

                <h2 className="font-display text-xl sm:text-2xl leading-[1.4] text-[#0F172A]">
                  “{currentQuestion.question}”
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">
                  <strong className="text-[#0F172A]">Why they ask:</strong> {currentQuestion.whyTheyAsk}
                </p>
              </div>

              {/* 3-Step Inner Switcher (Simple English) */}
              {mode !== 'mock' && (
                <div className="inline-flex flex-wrap items-center p-1 bg-[#F1F5F9] rounded-lg" role="tablist">
                  {(
                    [
                      { id: 'facts', label: '1. Your Facts & Words' },
                      { id: 'model', label: '2. Simple Model Answer' },
                      { id: 'practice', label: '3. Record & Earn XP' },
                    ] as { id: QuestionSubTab; label: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={subTab === t.id}
                      onClick={() => setSubTab(t.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        subTab === t.id
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}

              {/* STEP 1: Huyen's Real Proof Points + Weak->Strong Swaps */}
              {mode !== 'mock' && subTab === 'facts' && (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] space-y-2.5">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      Your Real Proof Points (from Huyen’s CV &amp; Decks)
                    </p>
                    <ul className="space-y-2">
                      {currentQuestion.proofPoints.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-sm text-[#334155] leading-relaxed">
                          <Check className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      Simple English Upgrades (Say this instead)
                    </p>
                    <div className="divide-y divide-[#E2E6EC] border border-[#E2E6EC] rounded-xl overflow-hidden bg-white">
                      {currentQuestion.wordSwaps.map((swap) => (
                        <div key={swap.strong} className="p-4 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-[#64748B] line-through">{swap.weak}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                              <span className="font-semibold text-[#1D4ED8] text-sm">{swap.strong}</span>
                            </div>
                            {canSpeak && (
                              <button
                                type="button"
                                onClick={() => speakText(swap.strong)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#475569] bg-[#F7F8FA] border border-[#E2E6EC] hover:text-[#1D4ED8] rounded-md cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3" />
                                Hear
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B]">{swap.tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSubTab('model')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      Next: Read Simple Model Answer
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Simple English Model Answer + Personal Notes */}
              {mode !== 'mock' && subTab === 'model' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#64748B]">
                      Short, clear sentences you can say naturally in {formatDuration(currentQuestion.targetDurationSec)}.
                    </p>
                    {canSpeak && (
                      <button
                        type="button"
                        onClick={() => (isSpeakingTts ? stopSpeech() : speakText(fullModelText))}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isSpeakingTts ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {isSpeakingTts ? 'Stop Audio' : 'Listen Full Answer'}
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {currentQuestion.modelParts.map((part) => (
                      <div key={part.step} className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1D4ED8]">{part.step}</span>
                          {canSpeak && (
                            <button
                              type="button"
                              onClick={() => speakText(part.text)}
                              className="text-xs text-[#64748B] hover:text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 className="w-3 h-3" />
                              Hear
                            </button>
                          )}
                        </div>
                        <p className="font-display text-base sm:text-lg leading-[1.6] text-[#0F172A]">
                          “{part.text}”
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Personal short keywords/notes */}
                  <div className="space-y-1.5 pt-2 border-t border-[#E2E6EC]">
                    <label htmlFor="interview-notes" className="text-xs font-semibold text-[#334155]">
                      Your Short Cue Words (saved on your device)
                    </label>
                    <textarea
                      id="interview-notes"
                      rows={2}
                      value={interviewDrafts[currentQuestion.id] ?? ''}
                      onChange={(e) => onChangeDraft(currentQuestion.id, e.target.value)}
                      placeholder="Write 3 quick bullet words to glance at while speaking (e.g., 17 yrs · $600K Searce · 100% Netcore)..."
                      className="w-full rounded-lg border border-[#E2E6EC] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSubTab('practice')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      Ready to Speak &amp; Earn +50 XP
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 (or Mock Round): Cues + Live Recorder */}
              {(mode === 'mock' || subTab === 'practice') && (
                <div className="space-y-5">
                  {/* Pinned Personal Cue Words if written */}
                  {interviewDrafts[currentQuestion.id]?.trim() && (
                    <div className="p-3.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#0F172A]">
                      <strong className="text-[#1D4ED8]">Your Cue Words:</strong>{' '}
                      {interviewDrafts[currentQuestion.id]}
                    </div>
                  )}

                  {/* Timed Answer Cues */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {currentQuestion.cues.map((cue, idx) => {
                      const active = idx === activeCueIndex;
                      return (
                        <div
                          key={cue.label}
                          className={`p-3.5 rounded-lg border transition-colors ${
                            active
                              ? 'bg-[#EFF6FF] border-[#93C5FD]'
                              : 'bg-[#F7F8FA] border-[#E2E6EC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className={`text-xs font-semibold ${active ? 'text-[#1D4ED8]' : 'text-[#0F172A]'}`}>
                              {idx + 1}. {cue.label}
                            </span>
                            <span className="font-mono-tabular text-[11px] text-[#64748B]">{cue.durationSec}s</span>
                          </div>
                          <p className="text-xs text-[#475569] leading-relaxed">{cue.guidance}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Proof Reminder Strip */}
                  <div className="p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] space-y-1">
                    <p className="text-[11px] font-semibold text-[#64748B]">Numbers to drop naturally:</p>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {currentQuestion.proofPoints.slice(0, 2).join(' · ')}
                    </p>
                  </div>

                  {/* Recorder Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2E6EC]">
                    <div className="flex items-center gap-2.5">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={() => void startRecording()}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Mic className="w-4 h-4" />
                          Record Answer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopRecording}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#BE123C] hover:bg-[#9F1239] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" />
                          Stop Recording
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={resetTake}
                        disabled={elapsedSec === 0 && !combinedTranscript && !audioUrl}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] disabled:opacity-40 rounded-lg cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      {isRecording && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BE123C]">
                          <span className="w-2 h-2 rounded-full bg-[#BE123C] animate-pulse" aria-hidden="true" />
                          Live
                        </span>
                      )}
                      <span className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
                        {formatDuration(elapsedSec)}
                        <span className="text-sm text-[#94A3B8]"> / {formatDuration(currentQuestion.targetDurationSec)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="h-1 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-transform duration-300 origin-left ${
                        elapsedSec > currentQuestion.targetDurationSec ? 'bg-[#B45309]' : 'bg-[#1D4ED8]'
                      }`}
                      style={{ transform: `scaleX(${progressPct / 100})` }}
                    />
                  </div>

                  {micError && (
                    <div className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#9F1239]">
                      {micError}
                    </div>
                  )}

                  <AudioVisualizer analyser={analyserNode} isRecording={isRecording} />

                  {audioUrl && !isRecording && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC]">
                      <audio controls src={audioUrl} className="w-full sm:max-w-md h-9" />
                      <a
                        href={audioUrl}
                        download={`huyen-interview-${currentQuestion.id}.${audioExt}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:bg-[#F1F5F9] rounded-lg whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </a>
                    </div>
                  )}

                  {/* Quick Metrics Strip */}
                  <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#E2E6EC]">
                    <div>
                      <p className="text-xs text-[#64748B]">Speed</p>
                      <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">
                        {analysis.wpm > 0 ? `${analysis.wpm} WPM` : '—'}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{paceStatus.label}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Filler Words</p>
                      <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">
                        {analysis.fillerCount}
                      </p>
                      <p
                        className={`text-[11px] font-medium ${
                          analysis.fillerCount <= 1 ? 'text-[#059669]' : 'text-[#BE123C]'
                        }`}
                      >
                        {analysis.fillerCount <= 1 ? 'Clean! (+20 XP bonus)' : 'Try to pause instead'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Words</p>
                      <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">
                        {analysis.wordCount}
                      </p>
                      <p className="text-[11px] text-[#64748B]">Live or typed</p>
                    </div>
                  </div>

                  {/* Transcript Box */}
                  <textarea
                    rows={2}
                    value={combinedTranscript}
                    onChange={(e) => {
                      setFinalTranscript(e.target.value);
                      setInterimTranscript('');
                    }}
                    placeholder="Your spoken words appear here in Chrome/Edge (or type/paste your practice answer to check fillers)..."
                    className="w-full rounded-lg border border-[#E2E6EC] bg-[#F7F8FA] focus:bg-white px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />

                  {/* Save & Claim XP */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSavePractice}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-[#FBBF24]" />
                      {completedSet.has(currentQuestion.id)
                        ? 'Save Practice Take (+25 XP)'
                        : 'Mark Practiced & Claim +50 XP'}
                    </button>

                    {mode === 'mock' && mockIndex < mockQuestions.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setMockIndex((i) => i + 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer"
                      >
                        Next Mock Question ({mockIndex + 2}/3)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {savedFeedback && (
                    <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46]">
                      {savedFeedback}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT SIDEBAR: Track Question List & Coach Tip */}
          <aside className="lg:col-span-4 space-y-5">
            {mode !== 'mock' && activeTrackMeta && (
              <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{activeTrackMeta.label}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{activeTrackMeta.summary}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E2E6EC]">
                  {activeTrackQuestions.map((q, idx) => {
                    const selected = q.id === currentQuestion.id;
                    const done = completedSet.has(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setSelectedQuestionId(q.id);
                          setSubTab('facts');
                        }}
                        className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] border-[#93C5FD]'
                            : 'bg-[#F7F8FA] border-[#E2E6EC] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono-tabular text-[#64748B]">
                            Q0{idx + 1} · {q.framework} · {q.targetDurationSec}s
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-0.5 font-medium text-[#059669]">
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              Done
                            </span>
                          ) : (
                            <span className="font-mono-tabular text-[#B45309] font-medium">+50 XP</span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#0F172A] mt-1">{q.shortTitle}</p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Quick Interview Tip Card */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#0F172A]">Quick Delivery Tip</h3>
              <p className="text-xs text-[#475569] leading-relaxed">{currentQuestion.followUpTip}</p>
              <div className="pt-3 border-t border-[#E2E6EC] space-y-1.5">
                <p className="text-[11px] font-semibold text-[#64748B]">3 Simple Rules for Interviews</p>
                <ul className="space-y-1 text-xs text-[#475569]">
                  <li>1. Start with the clear answer first (first 15 seconds).</li>
                  <li>2. Use short sentences and real numbers from your CV.</li>
                  <li>3. Pause silently instead of saying “um” or “actually”.</li>
                </ul>
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
