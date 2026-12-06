import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Mic,
  RotateCcw,
  Square,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RUBRIC_CRITERIA } from '../data/curriculum';
import { getDayScaffold } from '../data/practiceScaffolds';
import { DAY_SAMPLES } from '../data/sampleSentences';
import { PracticeSession, RubricScores, TrainingDay } from '../types';
import { computeTakeXpBonus } from '../utils/gamification';
import { getBestRecorderMime } from '../utils/pitchDetection';
import { analyzeTranscript, formatDuration, getPaceAssessment } from '../utils/speechAnalysis';
import { AudioVisualizer } from './AudioVisualizer';
import { PacingTeleprompter } from './PacingTeleprompter';
import { SampleReferencePanel } from './SampleReferencePanel';
import { SentenceVocabBuilder } from './SentenceVocabBuilder';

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

interface SpeakingStudioProps {
  day: TrainingDay;
  isCompleted: boolean;
  preferredWpm: number;
  initialNote: string;
  draftLines: string[];
  onDraftLinesChange: (lines: string[]) => void;
  onPreferredWpmChange: (wpm: number) => void;
  onSelectDay: (dayNumber: number) => void;
  onSaveSession: (session: PracticeSession, markDayComplete: boolean, note: string) => void;
}

type StudioTab = 'read-vocab' | 'builder' | 'prompt' | 'sample-drill';
type DrillSubTab = 'sample' | 'teleprompter' | 'warmup';

const DEFAULT_RUBRIC: RubricScores = {
  clarity: 3,
  pacing: 3,
  fillerDiscipline: 3,
  structure: 3,
  authority: 3,
};

export function SpeakingStudio({
  day,
  isCompleted,
  preferredWpm,
  initialNote,
  draftLines,
  onDraftLinesChange,
  onPreferredWpmChange,
  onSelectDay,
  onSaveSession,
}: SpeakingStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('read-vocab');
  const [drillSubTab, setDrillSubTab] = useState<DrillSubTab>('sample');
  const scaffold = useMemo(() => getDayScaffold(day.day), [day.day]);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioExt, setAudioExt] = useState<string>('webm');
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);

  const [checkedCriteria, setCheckedCriteria] = useState<boolean[]>(() =>
    day.successCriteria.map(() => false)
  );
  const [rubric, setRubric] = useState<RubricScores>(DEFAULT_RUBRIC);
  const [reflection, setReflection] = useState(initialNote);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isRecordingRef = useRef(false);

  const stopRecordingResources = useCallback(() => {
    isRecordingRef.current = false;
    setIsRecording(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAnalyserNode(null);
  }, []);

  // Reset take state when day changes
  useEffect(() => {
    stopRecordingResources();
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setMicError(null);
    setSpeechNotice(null);
    setSaveMessage(null);
    setCheckedCriteria(day.successCriteria.map(() => false));
    setRubric(DEFAULT_RUBRIC);
    setReflection(initialNote);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [day.day, day.successCriteria, initialNote, stopRecordingResources]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecordingResources();
    };
  }, [stopRecordingResources]);

  // Recording clock
  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    setMicError(null);
    setSpeechNotice(null);
    setSaveMessage(null);

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    chunksRef.current = [];

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        'Microphone capture is unavailable in this browser context. You can still use the timer, pacing drill, and manual transcript analyzer below.'
      );
      isRecordingRef.current = true;
      setIsRecording(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      // Web Audio analyser for real-time waveform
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

      // MediaRecorder for playback & local download (iOS MP4/M4A + Desktop WebM)
      if (typeof MediaRecorder !== 'undefined') {
        const { mimeType, ext } = getBestRecorderMime();
        setAudioExt(ext);
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };
        recorder.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'audio/mp4' });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
          }
        };
        recorder.start(250);
      }

      // Optional browser SpeechRecognition for live filler/WPM tracking
      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

      if (SpeechRecCtor) {
        try {
          const recognition = new SpeechRecCtor();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';

          recognition.onresult = (event) => {
            let interim = '';
            let addedFinal = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              if (res.isFinal) {
                addedFinal += `${res[0].transcript} `;
              } else {
                interim += res[0].transcript;
              }
            }
            if (addedFinal) {
              setFinalTranscript((prev) => `${prev}${addedFinal}`);
            }
            setInterimTranscript(interim);
          };

          recognition.onerror = (event) => {
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
              setSpeechNotice('Live speech-to-text was blocked by the browser. Audio is still recording normally.');
            }
          };

          recognition.onend = () => {
            if (isRecordingRef.current) {
              try {
                recognition.start();
              } catch {
                // ignore restart race
              }
            }
          };

          recognitionRef.current = recognition;
          recognition.start();
        } catch {
          setSpeechNotice('Live speech-to-text is unavailable here. Audio recording is active; you can paste notes below to analyze fillers.');
        }
      } else {
        setSpeechNotice(
          'Live browser transcription works best in Chrome or Edge. Your audio is recording cleanly—you can also type or paste your transcript below to check fillers and WPM.'
        );
      }

      isRecordingRef.current = true;
      setIsRecording(true);
    } catch {
      setMicError(
        'Microphone permission was denied or no microphone was detected. Allow microphone access in browser settings, or use Timer-Only mode.'
      );
    }
  };

  const handleStopRecording = () => {
    setFinalTranscript((prev) => (interimTranscript ? `${prev} ${interimTranscript}`.trim() : prev.trim()));
    setInterimTranscript('');
    stopRecordingResources();
  };

  const handleResetTake = () => {
    stopRecordingResources();
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setMicError(null);
    setSaveMessage(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  };

  const combinedTranscript = `${finalTranscript}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim();
  const analysis = useMemo(
    () => analyzeTranscript(combinedTranscript, elapsedSec),
    [combinedTranscript, elapsedSec]
  );

  const paceStatus = getPaceAssessment(analysis.wpm, day.targetWpmMin, day.targetWpmMax);

  // Determine which framework cue is currently active based on elapsedSec
  const activeCueIndex = useMemo(() => {
    if (!isRecording && elapsedSec === 0) return -1;
    let cumulative = 0;
    for (let i = 0; i < day.frameworkCues.length; i++) {
      cumulative += day.frameworkCues[i].durationSec;
      if (elapsedSec < cumulative) return i;
    }
    return day.frameworkCues.length - 1;
  }, [day.frameworkCues, elapsedSec, isRecording]);

  const rubricAverage = (
    (rubric.clarity + rubric.pacing + rubric.fillerDiscipline + rubric.structure + rubric.authority) /
    5
  ).toFixed(1);

  const handleSave = (markComplete: boolean) => {
    const baseXp = markComplete && !isCompleted ? 100 : 40;
    const { bonusXp, reasons } = computeTakeXpBonus({
      wordCount: analysis.wordCount,
      fillerCount: analysis.fillerCount,
      wpm: analysis.wpm,
      durationSec: elapsedSec,
    });
    const totalXp = baseXp + bonusXp;

    const session: PracticeSession = {
      id: `sess-${Date.now()}`,
      day: day.day,
      title: `Day ${day.day}: ${day.title}`,
      completedAt: new Date().toISOString(),
      durationSec: elapsedSec,
      wordCount: analysis.wordCount,
      wpm: analysis.wpm,
      fillerCount: analysis.fillerCount,
      hedgeCount: analysis.hedgeCount,
      rubric: { ...rubric },
      reflection: reflection.trim(),
      transcript: combinedTranscript,
      xpEarned: totalXp,
    };
    onSaveSession(session, markComplete, reflection.trim());
    const bonusText = reasons.length > 0 ? ` (${reasons.join(' · ')})` : '';
    setSaveMessage(
      markComplete
        ? `Day ${day.day} complete! +${totalXp} XP earned${bonusText}.`
        : `Take saved! +${totalXp} XP earned${bonusText}.`
    );
  };

  const progressPct = Math.min(100, Math.round((elapsedSec / day.targetDurationSec) * 100));

  return (
    <div className="space-y-6">
      {/* Studio Day Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="font-mono-tabular font-medium text-[#1D4ED8]">
              Day {String(day.day).padStart(2, '0')} of 30
            </span>
            <span aria-hidden="true">·</span>
            <span>Phase {day.phase}: {day.phaseName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">Target {formatDuration(day.targetDurationSec)}</span>
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#059669]">Completed</span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#0F172A]">
            {day.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={day.day <= 1}
            onClick={() => onSelectDay(day.day - 1)}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#334155] bg-white border border-[#E2E6EC] rounded-lg hover:bg-[#F7F8FA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Day {Math.max(1, day.day - 1)}
          </button>
          <button
            type="button"
            disabled={day.day >= 30}
            onClick={() => onSelectDay(day.day + 1)}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#334155] bg-white border border-[#E2E6EC] rounded-lg hover:bg-[#F7F8FA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Day {Math.min(30, day.day + 1)}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout (65% Interactive Stage / 35% Guidance & Rubric Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT STAGE: Interactive Prompt + Recording Console */}
        <div className="lg:col-span-8 space-y-6">
          {/* Mode Switcher + Prompt / Teleprompter / Warmup Card */}
          <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center p-1 bg-[#F1F5F9] rounded-lg" role="tablist">
                {(
                  [
                    { id: 'read-vocab', label: '1. Read & Vocab' },
                    { id: 'builder', label: '2. Build Sentences' },
                    { id: 'prompt', label: '3. Speak & Cues' },
                    { id: 'sample-drill', label: 'Sample & Drill' },
                  ] as { id: StudioTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#64748B]">
                Focus: <strong className="font-medium text-[#334155]">{day.focusSkill}</strong>
              </span>
            </div>

            {(activeTab === 'read-vocab' || activeTab === 'builder') && (
              <SentenceVocabBuilder
                mode={activeTab}
                dayNumber={day.day}
                frameworkName={day.frameworkName}
                scaffold={scaffold}
                draftLines={draftLines}
                onDraftLinesChange={onDraftLinesChange}
                onGoToBuilder={() => setActiveTab('builder')}
                onReadyToSpeak={() => setActiveTab('prompt')}
              />
            )}

            {activeTab === 'prompt' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[#64748B]">
                      Today’s Exercise · Framework: {day.frameworkName}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setDrillSubTab('sample');
                        setActiveTab('sample-drill');
                      }}
                      className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-2 cursor-pointer"
                    >
                      View &amp; Hear Model Sample
                    </button>
                  </div>
                  <p className="font-display text-xl sm:text-2xl leading-[1.45] text-[#0F172A]">
                    {day.prompt}
                  </p>
                </div>

                {/* Pinned Custom Sentences built in Step 2 */}
                {draftLines.some((l) => l.trim().length > 0) && (
                  <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1D4ED8]">
                        Your Built Speaking Cue Card
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('builder')}
                        className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Edit Sentences
                      </button>
                    </div>
                    <ol className="space-y-1.5 text-sm leading-relaxed text-[#0F172A]">
                      {draftLines
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line, i) => (
                          <li key={`${i}-${line.slice(0, 12)}`}>
                            <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] mr-1.5">
                              {i + 1}.
                            </span>
                            {line}
                          </li>
                        ))}
                    </ol>
                  </div>
                )}

                {/* Timed Framework Cue Track */}
                <div className="space-y-2.5 pt-2 border-t border-[#E2E6EC]">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>Timed Structure Cues</span>
                    <span className="font-mono-tabular">
                      Total {formatDuration(day.targetDurationSec)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {day.frameworkCues.map((cue, idx) => {
                      const isActive = idx === activeCueIndex;
                      return (
                        <div
                          key={cue.label}
                          className={`p-3.5 rounded-lg border transition-colors ${
                            isActive
                              ? 'bg-[#EFF6FF] border-[#93C5FD]'
                              : 'bg-[#F7F8FA] border-[#E2E6EC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span
                              className={`text-xs font-semibold ${
                                isActive ? 'text-[#1D4ED8]' : 'text-[#0F172A]'
                              }`}
                            >
                              {idx + 1}. {cue.label}
                            </span>
                            <span className="text-[11px] font-mono-tabular text-[#64748B] shrink-0">
                              {cue.durationSec}s
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-[#475569]">{cue.guidance}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sample-drill' && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 border-b border-[#E2E6EC] pb-3">
                  {(
                    [
                      { id: 'sample', label: 'Model Sample' },
                      { id: 'teleprompter', label: 'Pacing Teleprompter' },
                      { id: 'warmup', label: '2-Min Warm-Up' },
                    ] as { id: DrillSubTab; label: string }[]
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setDrillSubTab(sub.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        drillSubTab === sub.id
                          ? 'bg-[#0F172A] text-white'
                          : 'bg-[#F7F8FA] text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {drillSubTab === 'sample' && DAY_SAMPLES[day.day] && (
                  <SampleReferencePanel
                    sample={DAY_SAMPLES[day.day]}
                    title={`Day ${day.day} Model Sample Response`}
                  />
                )}

                {drillSubTab === 'teleprompter' && (
                  <PacingTeleprompter
                    passage={day.drillPassage}
                    targetWpm={preferredWpm}
                    onTargetWpmChange={onPreferredWpmChange}
                    recommendedMin={day.targetWpmMin}
                    recommendedMax={day.targetWpmMax}
                  />
                )}

                {drillSubTab === 'warmup' && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-[#0F172A]">{day.warmUpTitle}</h3>
                      <p className="text-xs text-[#64748B]">
                        Complete this quick mechanical reset before recording your primary take.
                      </p>
                    </div>
                    <ol className="space-y-3">
                      {day.warmUpSteps.map((step, idx) => (
                        <li
                          key={step}
                          className="flex items-start gap-3 p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC]"
                        >
                          <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] pt-0.5 shrink-0">
                            0{idx + 1}.
                          </span>
                          <span className="text-sm leading-relaxed text-[#334155]">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Recording Deck & Live Speech Telemetry */}
          <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    Start Recording
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#BE123C] hover:bg-[#9F1239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop Recording
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetTake}
                  disabled={elapsedSec === 0 && !combinedTranscript && !audioUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Take
                </button>
              </div>

              <div className="flex items-center gap-4">
                {isRecording && (
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#BE123C]">
                    <span className="w-2 h-2 rounded-full bg-[#BE123C] animate-pulse" aria-hidden="true" />
                    Recording
                  </span>
                )}
                <div className="text-right">
                  <div className="font-mono-tabular text-2xl font-medium text-[#0F172A] leading-none">
                    {formatDuration(elapsedSec)}
                    <span className="text-sm text-[#94A3B8]"> / {formatDuration(day.targetDurationSec)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Thin Target Progress Line */}
            <div className="h-1 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className={`h-full transition-transform duration-300 origin-left ${
                  elapsedSec > day.targetDurationSec ? 'bg-[#B45309]' : 'bg-[#1D4ED8]'
                }`}
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>

            {micError && (
              <div className="p-3.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#9F1239]">
                {micError}
              </div>
            )}

            <AudioVisualizer analyser={analyserNode} isRecording={isRecording} />

            {/* Playback & Local Archive Download */}
            {audioUrl && !isRecording && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC]">
                <audio controls src={audioUrl} className="w-full sm:max-w-md h-9" />
                <a
                  href={audioUrl}
                  download={`cadence30-day-${String(day.day).padStart(2, '0')}.${audioExt}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:bg-[#F1F5F9] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Take
                </a>
              </div>
            )}

            {/* Speech Metrics Strip (Tabular Numerals, Clean Hairline Dividers) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E2E6EC]">
              <div>
                <p className="text-xs text-[#64748B]">Speaking Pace</p>
                <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
                  {analysis.wpm > 0 ? `${analysis.wpm} WPM` : '—'}
                </p>
                <p
                  className={`text-[11px] font-medium mt-0.5 ${
                    paceStatus.tone === 'optimal'
                      ? 'text-[#059669]'
                      : paceStatus.tone === 'caution'
                      ? 'text-[#B45309]'
                      : 'text-[#64748B]'
                  }`}
                >
                  {paceStatus.label}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Filler Words</p>
                <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
                  {analysis.fillerCount}
                </p>
                <p
                  className={`text-[11px] font-medium mt-0.5 ${
                    analysis.fillerCount === 0
                      ? 'text-[#059669]'
                      : analysis.fillerCount <= 2
                      ? 'text-[#475569]'
                      : 'text-[#BE123C]'
                  }`}
                >
                  {analysis.fillerCount === 0 ? 'Clean delivery' : 'um / uh / like / actually'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Hedge Phrases</p>
                <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
                  {analysis.hedgeCount}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">kind of / just / maybe</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Words Captured</p>
                <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
                  {analysis.wordCount}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {analysis.wordCount > 0 ? `${analysis.clarityScorePct}% clean words` : 'No transcript yet'}
                </p>
              </div>
            </div>

            {/* Live Transcript & Filler Highlighter */}
            <div className="space-y-2.5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="studio-transcript" className="text-xs font-semibold text-[#334155]">
                  Live Transcript & Filler Audit
                </label>
                <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                  <span className="underline decoration-[#BE123C] decoration-2 underline-offset-2 text-[#9F1239]">
                    Filler word
                  </span>
                  <span className="underline decoration-[#D97706] decoration-2 underline-offset-2 text-[#B45309]">
                    Hedge phrase
                  </span>
                </div>
              </div>

              {speechNotice && <p className="text-xs text-[#64748B]">{speechNotice}</p>}

              {analysis.tokens.length > 0 && (
                <div className="p-4 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] text-sm leading-relaxed text-[#1E293B]">
                  {analysis.tokens.map((token, idx) => (
                    <span
                      key={`${token.text}-${idx}`}
                      className={
                        token.kind === 'filler'
                          ? 'bg-[#FFE4E6] text-[#9F1239] underline decoration-[#BE123C] decoration-2 underline-offset-2 rounded px-1 mr-1 font-medium'
                          : token.kind === 'hedge'
                          ? 'bg-[#FEF3C7] text-[#92400E] underline decoration-[#D97706] decoration-2 underline-offset-2 rounded px-1 mr-1 font-medium'
                          : 'mr-1'
                      }
                    >
                      {token.text}
                    </span>
                  ))}
                </div>
              )}

              <textarea
                id="studio-transcript"
                rows={3}
                value={combinedTranscript}
                onChange={(e) => {
                  setFinalTranscript(e.target.value);
                  setInterimTranscript('');
                }}
                placeholder="Your live transcript appears here while speaking in Chrome/Edge—or paste/type your spoken notes here to inspect fillers, hedging, and WPM."
                className="w-full rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>
          </section>
        </div>

        {/* RIGHT DECK: Core Principle, Checklist & 5-Axis Rubric */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Core Principle & Success Criteria */}
          <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">Core Principle</h2>
              <p className="text-sm leading-relaxed text-[#475569]">{day.principle}</p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#E2E6EC]">
              <h3 className="text-xs font-semibold text-[#334155]">Take Checklist</h3>
              <ul className="space-y-2.5">
                {day.successCriteria.map((criterion, idx) => {
                  const checked = checkedCriteria[idx] || false;
                  return (
                    <li key={criterion}>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedCriteria((prev) => prev.map((val, i) => (i === idx ? !val : val)))
                        }
                        className="flex items-start gap-2.5 text-left w-full group cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#059669] border-[#059669] text-white'
                              : 'bg-white border-[#CBD5E1] group-hover:border-[#94A3B8]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <span
                          className={`text-xs leading-relaxed ${
                            checked ? 'text-[#64748B] line-through' : 'text-[#334155]'
                          }`}
                        >
                          {criterion}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* 5-Axis Self-Assessment Rubric */}
          <section className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">Self-Assessment Rubric</h2>
              <span className="font-mono-tabular text-xs font-medium text-[#475569]">
                Avg {rubricAverage} / 5.0
              </span>
            </div>

            <div className="space-y-4">
              {RUBRIC_CRITERIA.map((item) => {
                const value = rubric[item.key];
                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1E293B]">{item.label}</span>
                      <span className="font-mono-tabular text-[#64748B]">{value}/5</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((score) => {
                        const selected = value === score;
                        return (
                          <button
                            key={score}
                            type="button"
                            onClick={() => setRubric((prev) => ({ ...prev, [item.key]: score }))}
                            className={`h-8 text-xs font-mono-tabular font-medium rounded-md border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                : 'bg-[#F7F8FA] border-[#E2E6EC] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]'
                            }`}
                          >
                            {score}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[11px] text-[#64748B]">
                      <span>{item.lowLabel}</span>
                      <span className="text-right">{item.highLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-3 border-t border-[#E2E6EC]">
              <label htmlFor="day-reflection" className="text-xs font-medium text-[#334155]">
                Session Reflection Note
              </label>
              <textarea
                id="day-reflection"
                rows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="What sounded crisp today? What one habit will you tighten tomorrow?"
                className="w-full rounded-lg border border-[#E2E6EC] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {isCompleted ? `Save & Update Day ${day.day} (+40 XP)` : `Complete Day ${day.day} (+100 XP)`}
              </button>
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="w-full px-4 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Save Practice Take (+40 XP)
              </button>
            </div>

            {saveMessage && (
              <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between gap-2 text-xs text-[#065F46]">
                <span>{saveMessage}</span>
                {day.day < 30 && (
                  <button
                    type="button"
                    onClick={() => onSelectDay(day.day + 1)}
                    className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Next Day
                  </button>
                )}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
