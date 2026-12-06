import { Download, Mic, RotateCcw, Shuffle, Square } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IMPROMPTU_PROMPTS } from '../data/curriculum';
import { IMPROMPTU_SAMPLES } from '../data/sampleSentences';
import { ImpromptuPrompt, PracticeSession } from '../types';
import { getBestRecorderMime } from '../utils/pitchDetection';
import { analyzeTranscript, formatDuration, getPaceAssessment } from '../utils/speechAnalysis';
import { AudioVisualizer } from './AudioVisualizer';
import { SampleReferencePanel } from './SampleReferencePanel';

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

interface ImpromptuViewProps {
  onSaveSession: (session: PracticeSession) => void;
}

type CategoryFilter = 'All' | ImpromptuPrompt['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Executive',
  'Analytical',
  'Storytelling',
  'Difficult Conversations',
];

export function ImpromptuView({ onSaveSession }: ImpromptuViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [prepSeconds, setPrepSeconds] = useState<number>(15);
  const [speakLimitSec, setSpeakLimitSec] = useState<number>(60);
  const [currentPrompt, setCurrentPrompt] = useState<ImpromptuPrompt>(IMPROMPTU_PROMPTS[0]);

  const [phase, setPhase] = useState<'idle' | 'prep' | 'recording' | 'review'>('idle');
  const [prepRemaining, setPrepRemaining] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioExt, setAudioExt] = useState<string>('webm');
  const [showSample, setShowSample] = useState(false);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isRecordingRef = useRef(false);

  const stopAudioResources = useCallback(() => {
    isRecordingRef.current = false;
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

  useEffect(() => {
    return () => {
      stopAudioResources();
    };
  }, [stopAudioResources]);

  const beginCapture = useCallback(async () => {
    setMicError(null);
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setSavedBanner(false);
    chunksRef.current = [];

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone unavailable in this context. Running timed impromptu drill.');
      isRecordingRef.current = true;
      setPhase('recording');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      mediaStreamRef.current = stream;

      const AudioContextCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      setAnalyserNode(analyser);

      if (typeof MediaRecorder !== 'undefined') {
        const { mimeType, ext } = getBestRecorderMime();
        setAudioExt(ext);
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'audio/mp4' });
            setAudioUrl(URL.createObjectURL(blob));
          }
        };
        recorder.start(250);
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
          // ignore if unavailable
        }
      }

      isRecordingRef.current = true;
      setPhase('recording');
    } catch {
      setMicError('Microphone permission denied. Running timer-only drill.');
      isRecordingRef.current = true;
      setPhase('recording');
    }
  }, [audioUrl]);

  // Prep countdown effect
  useEffect(() => {
    if (phase !== 'prep') return;
    if (prepRemaining <= 0) {
      void beginCapture();
      return;
    }
    const timer = window.setTimeout(() => {
      setPrepRemaining((p) => p - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [phase, prepRemaining, beginCapture]);

  // Recording clock
  useEffect(() => {
    if (phase !== 'recording') return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  const drawRandomPrompt = (targetCat: CategoryFilter = category) => {
    stopAudioResources();
    setPhase('idle');
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setSavedBanner(false);
    setShowSample(false);
    const pool =
      targetCat === 'All'
        ? IMPROMPTU_PROMPTS
        : IMPROMPTU_PROMPTS.filter((p) => p.category === targetCat);
    const filteredPool = pool.length > 1 ? pool.filter((p) => p.id !== currentPrompt.id) : pool;
    const pick = filteredPool[Math.floor(Math.random() * filteredPool.length)] ?? IMPROMPTU_PROMPTS[0];
    setCurrentPrompt(pick);
  };

  const handleStartRound = () => {
    if (prepSeconds > 0) {
      setPrepRemaining(prepSeconds);
      setPhase('prep');
    } else {
      void beginCapture();
    }
  };

  const handleStopRound = () => {
    setFinalTranscript((prev) => (interimTranscript ? `${prev} ${interimTranscript}`.trim() : prev.trim()));
    setInterimTranscript('');
    stopAudioResources();
    setPhase('review');
  };

  const handleReset = () => {
    stopAudioResources();
    setPhase('idle');
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setSavedBanner(false);
  };

  const combinedTranscript = `${finalTranscript}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim();
  const analysis = useMemo(
    () => analyzeTranscript(combinedTranscript, elapsedSec),
    [combinedTranscript, elapsedSec]
  );
  const paceStatus = getPaceAssessment(analysis.wpm, 125, 148);

  const handleLogTake = () => {
    onSaveSession({
      id: `imp-${Date.now()}`,
      day: null,
      title: `Impromptu · ${currentPrompt.category} (${currentPrompt.framework})`,
      completedAt: new Date().toISOString(),
      durationSec: elapsedSec,
      wordCount: analysis.wordCount,
      wpm: analysis.wpm,
      fillerCount: analysis.fillerCount,
      hedgeCount: analysis.hedgeCount,
      rubric: {
        clarity: 4,
        pacing: paceStatus.tone === 'optimal' ? 4 : 3,
        fillerDiscipline: analysis.fillerCount <= 1 ? 5 : analysis.fillerCount <= 3 ? 3 : 2,
        structure: 4,
        authority: 4,
      },
      reflection: `Prompt: ${currentPrompt.prompt}`,
      transcript: combinedTranscript,
    });
    setSavedBanner(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#64748B]">
            Spontaneous Thinking Lab · Zero-Script Table Topics
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#0F172A]">
            Impromptu Speaking Roulette
          </h1>
        </div>
        <button
          type="button"
          onClick={() => drawRandomPrompt()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Draw New Prompt
        </button>
      </div>

      {/* Category + Timer Config Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#E2E6EC] rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                drawRandomPrompt(cat);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#64748B]">Prep time:</span>
            <div className="inline-flex items-center gap-1">
              {[0, 10, 15, 30].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setPrepSeconds(sec)}
                  className={`px-2.5 py-1 rounded font-mono-tabular transition-colors cursor-pointer ${
                    prepSeconds === sec
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {sec === 0 ? 'Off' : `${sec}s`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#64748B]">Target window:</span>
            <div className="inline-flex items-center gap-1">
              {[30, 60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSpeakLimitSec(sec)}
                  className={`px-2.5 py-1 rounded font-mono-tabular transition-colors cursor-pointer ${
                    speakLimitSec === sec
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Prompt & Recording Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <span className="font-medium text-[#1D4ED8]">{currentPrompt.category}</span>
                <span aria-hidden="true">·</span>
                <span>Suggested Framework: {currentPrompt.framework}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">Window {formatDuration(speakLimitSec)}</span>
              </div>
              {IMPROMPTU_SAMPLES[currentPrompt.id] && (
                <button
                  type="button"
                  onClick={() => setShowSample((v) => !v)}
                  className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-2 cursor-pointer"
                >
                  {showSample ? 'Hide Sample Reference' : 'See Sample Sentence'}
                </button>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl leading-[1.38] text-[#0F172A]">
              {currentPrompt.prompt}
            </h2>
            {showSample && IMPROMPTU_SAMPLES[currentPrompt.id] && (
              <div className="pt-4">
                <SampleReferencePanel
                  sample={IMPROMPTU_SAMPLES[currentPrompt.id]}
                  title="Model Impromptu Sample"
                />
              </div>
            )}
          </div>

          {/* Live State / Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E6EC]">
            <div className="flex items-center gap-3">
              {phase === 'idle' || phase === 'review' ? (
                <button
                  type="button"
                  onClick={handleStartRound}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  {prepSeconds > 0 ? `Start ${prepSeconds}s Prep & Record` : 'Start Recording Now'}
                </button>
              ) : phase === 'prep' ? (
                <button
                  type="button"
                  onClick={() => void beginCapture()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Skip Prep · Speak Now
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRound}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#BE123C] hover:bg-[#9F1239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Finish Take
                </button>
              )}

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="flex items-center gap-3">
              {phase === 'prep' && (
                <span className="font-mono-tabular text-xl font-medium text-[#1D4ED8]">
                  Prep: {prepRemaining}s
                </span>
              )}
              {phase !== 'prep' && (
                <div className="flex items-center gap-3">
                  {phase === 'recording' && (
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#BE123C]">
                      <span className="w-2 h-2 rounded-full bg-[#BE123C] animate-pulse" aria-hidden="true" />
                      Recording
                    </span>
                  )}
                  <span className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
                    {formatDuration(elapsedSec)}
                    <span className="text-sm text-[#94A3B8]"> / {formatDuration(speakLimitSec)}</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {micError && (
            <div className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#9F1239]">
              {micError}
            </div>
          )}

          <AudioVisualizer analyser={analyserNode} isRecording={phase === 'recording'} />

          {audioUrl && phase !== 'recording' && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC]">
              <audio controls src={audioUrl} className="w-full sm:max-w-md h-9" />
              <a
                href={audioUrl}
                download={`cadence30-impromptu-${currentPrompt.id}.${audioExt}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:bg-[#F1F5F9] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download Take
              </a>
            </div>
          )}

          {/* Metrics & Log */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E6EC]">
            <div>
              <p className="text-xs text-[#64748B]">Speaking Pace</p>
              <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">
                {analysis.wpm > 0 ? `${analysis.wpm} WPM` : '—'}
              </p>
              <p className="text-[11px] text-[#64748B]">{paceStatus.label}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Fillers</p>
              <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">{analysis.fillerCount}</p>
              <p className="text-[11px] text-[#64748B]">um / uh / like</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Hedges</p>
              <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">{analysis.hedgeCount}</p>
              <p className="text-[11px] text-[#64748B]">kind of / maybe</p>
            </div>
          </div>

          {combinedTranscript && (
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

          {phase === 'review' && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleLogTake}
                disabled={savedBanner}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] disabled:bg-[#059669] rounded-lg transition-colors cursor-pointer"
              >
                {savedBanner ? 'Saved to Practice Log' : 'Save Impromptu Take to Log'}
              </button>
              <button
                type="button"
                onClick={() => drawRandomPrompt()}
                className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
              >
                Next Random Prompt →
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Suggested Mental Scaffold */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Scaffold: {currentPrompt.framework}
            </h3>
            <p className="text-xs text-[#64748B]">
              Anchor one keyword per step during prep—never try to script full sentences.
            </p>
          </div>
          <ol className="space-y-3">
            {currentPrompt.cues.map((cue, idx) => (
              <li
                key={cue.label}
                className="p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F172A]">
                    {idx + 1}. {cue.label}
                  </span>
                  <span className="font-mono-tabular text-[#64748B]">{cue.durationSec}s</span>
                </div>
                <p className="text-xs leading-relaxed text-[#475569]">{cue.guidance}</p>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
