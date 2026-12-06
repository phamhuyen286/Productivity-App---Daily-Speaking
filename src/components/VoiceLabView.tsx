import {
  Activity,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BREATH_PATTERNS,
  DICTION_DRILLS,
  PITCH_PRESETS,
  RESONANCE_ROUTINES,
} from '../data/voiceLabDrills';
import {
  computeWordMatchPct,
  detectPitchHz,
  getBestRecorderMime,
} from '../utils/pitchDetection';
import { formatDuration } from '../utils/speechAnalysis';

type LabMode = 'pitch' | 'breathing' | 'resonance' | 'diction';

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
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const PITCH_SAMPLE_LINES = [
  'Good morning. Today I want to walk through three clear priorities.',
  'The deadline is Thursday. Our plan is tested and ready.',
  'Most people rush through pauses; calm speakers let every point land.',
];

interface VoiceLabViewProps {
  onCompleteWarmUp?: (drillName: string) => void;
}

export function VoiceLabView({ onCompleteWarmUp }: VoiceLabViewProps) {
  const [mode, setMode] = useState<LabMode>('pitch');
  const [claimedNotice, setClaimedNotice] = useState<string | null>(null);

  const handleClaimWarmUp = (label: string) => {
    onCompleteWarmUp?.(label);
    setClaimedNotice(`Nice work! +25 XP earned for ${label}.`);
    window.setTimeout(() => setClaimedNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#64748B]">
            Daily Voice Warm-Up · Pitch, Breathing, Resonance &amp; Clear Pronunciation
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#0F172A]">
            Voice Lab
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAEFF5] rounded-lg" role="tablist">
            {(
              [
                { id: 'pitch', label: 'Pitch' },
                { id: 'breathing', label: 'Breathing' },
                { id: 'resonance', label: 'Warm-Up' },
                { id: 'diction', label: 'Tongue Twisters' },
              ] as { id: LabMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === tab.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {onCompleteWarmUp && (
            <button
              type="button"
              onClick={() => handleClaimWarmUp(`${mode} warm-up`)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Finish Warm-Up (+25 XP)
            </button>
          )}
        </div>
      </div>

      {claimedNotice && (
        <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46]">
          {claimedNotice}
        </div>
      )}

      {mode === 'pitch' && <PitchTrackerPanel />}
      {mode === 'breathing' && <BreathingPacerPanel />}
      {mode === 'resonance' && <ResonanceLabPanel />}
      {mode === 'diction' && <DictionTrainerPanel />}
    </div>
  );
}

/* ============================================================================
   1. REAL-TIME VOCAL PITCH & INFLECTION TRACKER
============================================================================ */
function PitchTrackerPanel() {
  const [selectedPresetId, setSelectedPresetId] = useState(PITCH_PRESETS[0].id);
  const [minHz, setMinHz] = useState(PITCH_PRESETS[0].minHz);
  const [maxHz, setMaxHz] = useState(PITCH_PRESETS[0].maxHz);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentHz, setCurrentHz] = useState<number | null>(null);
  const [stats, setStats] = useState({ avgHz: 0, spreadHz: 0, inZonePct: 0, samples: 0 });
  const [sampleIdx, setSampleIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const historyRef = useRef<(number | null)[]>([]);
  const validHzRef = useRef<number[]>([]);
  const minHzRef = useRef(minHz);
  const maxHzRef = useRef(maxHz);

  useEffect(() => {
    minHzRef.current = minHz;
    maxHzRef.current = maxHz;
  }, [minHz, maxHz]);

  const stopListening = useCallback(() => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setIsListening(false);
    setCurrentHz(null);
  }, []);

  useEffect(() => {
    return () => stopListening();
  }, [stopListening]);

  const drawPitchGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const chartMin = 75;
    const chartMax = 320;
    const hzToY = (hz: number) => {
      const clamped = Math.max(chartMin, Math.min(chartMax, hz));
      const pct = (clamped - chartMin) / (chartMax - chartMin);
      return rect.height - pct * rect.height;
    };

    // Shaded target pitch band
    const topY = hzToY(maxHzRef.current);
    const botY = hzToY(minHzRef.current);
    ctx.fillStyle = 'rgba(29, 78, 216, 0.08)';
    ctx.fillRect(0, topY, rect.width, Math.max(4, botY - topY));

    ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(rect.width, topY);
    ctx.moveTo(0, botY);
    ctx.lineTo(rect.width, botY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Horizontal Hz guide labels
    ctx.fillStyle = '#94A3B8';
    ctx.font = '10px "IBM Plex Mono", monospace';
    [100, 150, 200, 250, 300].forEach((hz) => {
      const y = hzToY(hz);
      ctx.fillText(`${hz} Hz`, 8, Math.max(12, y - 3));
    });

    // Plot pitch contour
    const history = historyRef.current;
    const maxPoints = 140;
    const stepX = rect.width / (maxPoints - 1);

    ctx.lineWidth = 2.25;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let drawing = false;
    ctx.beginPath();
    for (let i = 0; i < history.length; i++) {
      const val = history[i];
      const x = rect.width - (history.length - 1 - i) * stepX;
      if (val === null) {
        drawing = false;
        continue;
      }
      const y = hzToY(val);
      if (!drawing) {
        ctx.moveTo(x, y);
        drawing = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = '#1D4ED8';
    ctx.stroke();

    // Highlight latest point
    const last = history[history.length - 1];
    if (last !== null && last !== undefined) {
      const y = hzToY(last);
      const inZone = last >= minHzRef.current && last <= maxHzRef.current;
      ctx.fillStyle = inZone ? '#059669' : '#B45309';
      ctx.beginPath();
      ctx.arc(rect.width - 4, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  useEffect(() => {
    drawPitchGraph();
  }, [minHz, maxHz, drawPitchGraph]);

  const startListening = async () => {
    setError(null);
    historyRef.current = [];
    validHzRef.current = [];
    setStats({ avgHz: 0, spreadHz: 0, inZonePct: 0, samples: 0 });

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone access is not available in this browser context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;

      const AudioContextCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioContextCtor();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      const floatBuf = new Float32Array(analyser.fftSize);
      setIsListening(true);

      let frameCount = 0;
      const loop = () => {
        rafRef.current = window.requestAnimationFrame(loop);
        frameCount += 1;
        if (frameCount % 3 !== 0) return; // ~20 Hz pitch updates for clean contour

        analyser.getFloatTimeDomainData(floatBuf);
        const { hz } = detectPitchHz(floatBuf, audioCtx.sampleRate);

        historyRef.current.push(hz);
        if (historyRef.current.length > 140) historyRef.current.shift();

        if (hz !== null) {
          setCurrentHz(hz);
          validHzRef.current.push(hz);
          if (validHzRef.current.length > 400) validHzRef.current.shift();

          const arr = validHzRef.current;
          const avg = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
          const sorted = [...arr].sort((a, b) => a - b);
          const p10 = sorted[Math.floor(sorted.length * 0.1)] ?? avg;
          const p90 = sorted[Math.floor(sorted.length * 0.9)] ?? avg;
          const inZone = arr.filter((v) => v >= minHzRef.current && v <= maxHzRef.current).length;

          setStats({
            avgHz: avg,
            spreadHz: Math.max(0, p90 - p10),
            inZonePct: Math.round((inZone / arr.length) * 100),
            samples: arr.length,
          });
        } else {
          setCurrentHz(null);
        }

        drawPitchGraph();
      };

      loop();
    } catch {
      setError('Microphone permission was denied. Enable microphone access in Safari or browser settings to measure live vocal pitch.');
    }
  };

  const applyPreset = (presetId: string) => {
    const p = PITCH_PRESETS.find((item) => item.id === presetId);
    if (!p) return;
    setSelectedPresetId(p.id);
    setMinHz(p.minHz);
    setMaxHz(p.maxHz);
  };

  const zoneStatus = useMemo(() => {
    if (currentHz === null) return { label: isListening ? 'Listening for voice' : 'Tracker idle', tone: 'neutral' };
    if (currentHz < minHz) return { label: 'Below target zone', tone: 'caution' };
    if (currentHz > maxHz) return { label: 'Above target zone', tone: 'caution' };
    return { label: 'In target zone', tone: 'optimal' };
  }, [currentHz, minHz, maxHz, isListening]);

  const inflectionLabel =
    stats.samples < 8
      ? 'Speak 1–2 sentences'
      : stats.spreadHz < 22
      ? 'Monotone · Add inflection'
      : stats.spreadHz <= 75
      ? 'Natural dynamic range'
      : 'Wide expressive range';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#0F172A]">Real-Time Pitch &amp; Inflection Contour</h2>
            <p className="text-xs text-[#64748B]">
              Watch your pitch stay centered inside your target zone and step gently downward at sentence endings.
            </p>
          </div>
          {!isListening ? (
            <button
              type="button"
              onClick={() => void startListening()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              Start Pitch Monitor
            </button>
          ) : (
            <button
              type="button"
              onClick={stopListening}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#BE123C] hover:bg-[#9F1239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Stop Monitor
            </button>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#9F1239]">
            {error}
          </div>
        )}

        {/* Live Scrolling Pitch Canvas */}
        <div className="relative h-56 w-full rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] overflow-hidden">
          <canvas ref={canvasRef} className="w-full h-full block" aria-label="Live vocal pitch graph in Hz" />
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-white/90 border border-[#E2E6EC] text-xs font-mono-tabular text-[#0F172A]">
            Target: {minHz}–{maxHz} Hz
          </div>
        </div>

        {/* Live Pitch Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-[#E2E6EC]">
          <div>
            <p className="text-xs text-[#64748B]">Live Pitch</p>
            <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
              {currentHz !== null ? `${currentHz} Hz` : '—'}
            </p>
            <p
              className={`text-[11px] font-medium mt-0.5 ${
                zoneStatus.tone === 'optimal'
                  ? 'text-[#059669]'
                  : zoneStatus.tone === 'caution'
                  ? 'text-[#B45309]'
                  : 'text-[#64748B]'
              }`}
            >
              {zoneStatus.label}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Average Tone</p>
            <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
              {stats.avgHz > 0 ? `${stats.avgHz} Hz` : '—'}
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">Session baseline</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Inflection Spread</p>
            <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
              {stats.samples >= 8 ? `${stats.spreadHz} Hz` : '—'}
            </p>
            <p className="text-[11px] text-[#475569] mt-0.5">{inflectionLabel}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">In Target Zone</p>
            <p className="font-mono-tabular text-xl font-medium text-[#0F172A] mt-0.5">
              {stats.samples > 0 ? `${stats.inZonePct}%` : '—'}
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">Consistency</p>
          </div>
        </div>

        {/* Sample Sentence to Read While Watching Pitch */}
        <div className="p-5 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#334155]">Sample Line to Test Inflection</span>
            <button
              type="button"
              onClick={() => setSampleIdx((i) => (i + 1) % PITCH_SAMPLE_LINES.length)}
              className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Next sample line
            </button>
          </div>
          <p className="font-display text-lg sm:text-xl text-[#0F172A] leading-relaxed">
            “{PITCH_SAMPLE_LINES[sampleIdx]}”
          </p>
          <p className="text-xs text-[#64748B]">
            Watch the blue line step gently downward on the final word of each sentence.
          </p>
        </div>
      </section>

      <aside className="lg:col-span-4 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#0F172A]">Target Voice Range</h3>
          <p className="text-xs text-[#64748B]">
            Choose a natural range comfortable for your voice—never strain downward artificially.
          </p>
        </div>

        <div className="space-y-2">
          {PITCH_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                selectedPresetId === preset.id
                  ? 'bg-[#EFF6FF] border-[#93C5FD]'
                  : 'bg-[#F7F8FA] border-[#E2E6EC] hover:border-[#CBD5E1]'
              }`}
            >
              <p className="text-xs font-semibold text-[#0F172A]">{preset.label}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">{preset.description}</p>
            </button>
          ))}
        </div>

        <div className="space-y-3 pt-3 border-t border-[#E2E6EC]">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="min-hz" className="text-[#475569]">Lower Bound</label>
              <span className="font-mono-tabular font-medium text-[#0F172A]">{minHz} Hz</span>
            </div>
            <input
              id="min-hz"
              type="range"
              min={80}
              max={230}
              step={5}
              value={minHz}
              onChange={(e) => {
                const next = Number(e.target.value);
                setMinHz(Math.min(next, maxHz - 20));
                setSelectedPresetId('custom');
              }}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="max-hz" className="text-[#475569]">Upper Bound</label>
              <span className="font-mono-tabular font-medium text-[#0F172A]">{maxHz} Hz</span>
            </div>
            <input
              id="max-hz"
              type="range"
              min={120}
              max={310}
              step={5}
              value={maxHz}
              onChange={(e) => {
                const next = Number(e.target.value);
                setMaxHz(Math.max(next, minHz + 20));
                setSelectedPresetId('custom');
              }}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}

/* ============================================================================
   2. GUIDED DIAPHRAGMATIC BREATHING PACER
============================================================================ */
function BreathingPacerPanel() {
  const [patternId, setPatternId] = useState(BREATH_PATTERNS[0].id);
  const pattern = useMemo(
    () => BREATH_PATTERNS.find((p) => p.id === patternId) ?? BREATH_PATTERNS[0],
    [patternId]
  );

  const [isRunning, setIsRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(pattern.phases[0].seconds);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [chimeOn, setChimeOn] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = useCallback((freq: number) => {
    if (!chimeOn) return;
    try {
      const AudioContextCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContextCtor();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {
      // ignore
    }
  }, [chimeOn]);

  useEffect(() => {
    setIsRunning(false);
    setPhaseIdx(0);
    setSecLeft(pattern.phases[0].seconds);
    setCompletedCycles(0);
  }, [pattern]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setTimeout(() => {
      if (secLeft > 1) {
        setSecLeft((s) => s - 1);
      } else {
        const nextIdx = (phaseIdx + 1) % pattern.phases.length;
        if (nextIdx === 0) {
          setCompletedCycles((c) => c + 1);
        }
        setPhaseIdx(nextIdx);
        setSecLeft(pattern.phases[nextIdx].seconds);
        const nextLabel = pattern.phases[nextIdx].label;
        playChime(nextLabel === 'Inhale' ? 528 : nextLabel === 'Exhale' ? 396 : 440);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isRunning, secLeft, phaseIdx, pattern, playChime]);

  const currentPhase = pattern.phases[phaseIdx] ?? pattern.phases[0];
  const visualScale =
    !isRunning
      ? 0.72
      : currentPhase.label === 'Inhale'
      ? 1.0
      : currentPhase.label === 'Hold'
      ? 1.0
      : currentPhase.label === 'Exhale'
      ? 0.62
      : 0.62;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
        <div className="space-y-1 max-w-lg">
          <h2 className="font-display text-2xl font-medium text-[#0F172A]">{pattern.name}</h2>
          <p className="text-xs text-[#64748B] leading-relaxed">{pattern.purpose}</p>
        </div>

        {/* Calm Breath Circle Visual */}
        <div className="relative w-52 h-52 flex items-center justify-center">
          <div
            className="w-44 h-44 rounded-full bg-[#EFF6FF] border-2 border-[#93C5FD] transition-transform duration-1000 ease-in-out flex items-center justify-center"
            style={{ transform: `scale(${visualScale})` }}
          >
            <div className="text-center space-y-1">
              <p className="text-sm font-semibold text-[#1D4ED8]">{currentPhase.label}</p>
              <p className="font-mono-tabular text-3xl font-medium text-[#0F172A]">{secLeft}s</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-[#334155] max-w-md min-h-[2.5rem]">{currentPhase.cue}</p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!isRunning) playChime(528);
              setIsRunning((r) => !r);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause Breath' : 'Start Pacer'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setPhaseIdx(0);
              setSecLeft(pattern.phases[0].seconds);
              setCompletedCycles(0);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setChimeOn((c) => !c)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg cursor-pointer"
          >
            {chimeOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {chimeOn ? 'Chime On' : 'Chime Off'}
          </button>
        </div>

        <p className="font-mono-tabular text-xs text-[#64748B]">
          Completed cycles: {completedCycles} / {pattern.recommendedCycles} recommended
        </p>
      </section>

      <aside className="lg:col-span-4 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
          <Wind className="w-4 h-4 text-[#1D4ED8]" />
          Breathing Routines
        </div>
        {BREATH_PATTERNS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPatternId(item.id)}
            className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
              item.id === pattern.id
                ? 'bg-[#EFF6FF] border-[#93C5FD]'
                : 'bg-[#F7F8FA] border-[#E2E6EC] hover:border-[#CBD5E1]'
            }`}
          >
            <p className="text-xs font-semibold text-[#0F172A]">{item.name}</p>
            <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">{item.purpose}</p>
          </button>
        ))}
      </aside>
    </div>
  );
}

/* ============================================================================
   3. RESONANCE & VOCAL WARM-UP LAB
============================================================================ */
function ResonanceLabPanel() {
  const [selectedId, setSelectedId] = useState(RESONANCE_ROUTINES[0].id);
  const routine = useMemo(
    () => RESONANCE_ROUTINES.find((r) => r.id === selectedId) ?? RESONANCE_ROUTINES[0],
    [selectedId]
  );

  const [secRemaining, setSecRemaining] = useState(routine.durationSec);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRunning(false);
    setSecRemaining(routine.durationSec);
  }, [routine]);

  useEffect(() => {
    if (!running) return;
    if (secRemaining <= 0) {
      setRunning(false);
      return;
    }
    const t = window.setTimeout(() => setSecRemaining((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [running, secRemaining]);

  const speakCue = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(routine.sampleCue);
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E6EC]">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-medium text-[#0F172A]">{routine.title}</h2>
            <p className="text-xs text-[#64748B]">{routine.goal}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
              {formatDuration(secRemaining)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (secRemaining === 0) setSecRemaining(routine.durationSec);
                setRunning((r) => !r);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Start Timer'}
            </button>
          </div>
        </div>

        <ol className="space-y-3">
          {routine.steps.map((step, idx) => (
            <li
              key={step}
              className="flex items-start gap-3 p-4 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC]"
            >
              <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] pt-0.5 shrink-0">
                0{idx + 1}.
              </span>
              <span className="text-sm text-[#334155] leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>

        <div className="p-5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1D4ED8]">Sample Vocal Cue</p>
            <p className="font-display text-lg text-[#0F172A]">“{routine.sampleCue}”</p>
          </div>
          <button
            type="button"
            onClick={speakCue}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-white border border-[#BFDBFE] hover:bg-[#F7F8FA] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Listen Cue
          </button>
        </div>
      </section>

      <aside className="lg:col-span-4 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
          <Activity className="w-4 h-4 text-[#1D4ED8]" />
          Resonance &amp; Warm-Ups
        </div>
        {RESONANCE_ROUTINES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
              item.id === routine.id
                ? 'bg-[#EFF6FF] border-[#93C5FD]'
                : 'bg-[#F7F8FA] border-[#E2E6EC] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0F172A]">{item.title}</p>
              <span className="font-mono-tabular text-[11px] text-[#64748B] shrink-0">
                {item.durationSec}s
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">{item.goal}</p>
          </button>
        ))}
      </aside>
    </div>
  );
}

/* ============================================================================
   4. ORIGINAL TONGUE TWISTER & DICTION SPEED TRAINER
============================================================================ */
function DictionTrainerPanel() {
  const [selectedId, setSelectedId] = useState(DICTION_DRILLS[0].id);
  const drill = useMemo(
    () => DICTION_DRILLS.find((d) => d.id === selectedId) ?? DICTION_DRILLS[0],
    [selectedId]
  );

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [spoken, setSpoken] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const startTimeRef = useRef<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stopAll = useCallback(() => {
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
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    stopAll();
    setElapsedMs(0);
    setSpoken('');
    setMicError(null);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [drill.id, stopAll]);

  useEffect(() => {
    return () => stopAll();
  }, [stopAll]);

  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 100);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  const startDrill = async () => {
    setMicError(null);
    setSpoken('');
    setElapsedMs(0);
    chunksRef.current = [];
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    startTimeRef.current = Date.now();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone unavailable in this context. Running timed diction read.');
      setIsRecording(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      if (typeof MediaRecorder !== 'undefined') {
        const { mimeType } = getBestRecorderMime();
        const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        recorderRef.current = rec;
        rec.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };
        rec.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/mp4' });
            setAudioUrl(URL.createObjectURL(blob));
          }
        };
        rec.start(200);
      }

      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

      if (SpeechRecCtor) {
        try {
          const sr = new SpeechRecCtor();
          sr.continuous = true;
          sr.interimResults = true;
          sr.lang = 'en-US';
          sr.onresult = (event) => {
            let full = '';
            for (let i = 0; i < event.results.length; i++) {
              full += `${event.results[i][0].transcript} `;
            }
            setSpoken(full.trim());
          };
          recognitionRef.current = sr;
          sr.start();
        } catch {
          // ignore
        }
      }

      setIsRecording(true);
    } catch {
      setMicError('Microphone permission denied. Allow microphone access to record diction playback.');
    }
  };

  const listenModel = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(drill.text);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const matchPct = useMemo(() => computeWordMatchPct(drill.text, spoken), [drill.text, spoken]);
  const targetWordCount = drill.text.split(/\s+/).length;
  const actualWpm = elapsedMs >= 1500 ? Math.round((targetWordCount / (elapsedMs / 1000)) * 60) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E6EC]">
          <div>
            <p className="text-xs text-[#1D4ED8] font-medium">{drill.category}</p>
            <h2 className="font-display text-2xl font-medium text-[#0F172A] mt-0.5">{drill.title}</h2>
          </div>
          <button
            type="button"
            onClick={listenModel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-[#F7F8FA] border border-[#E2E6EC] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Hear Sample Pronunciation
          </button>
        </div>

        <div className="p-6 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] space-y-3">
          <p className="font-display text-2xl sm:text-3xl leading-[1.45] text-[#0F172A]">
            “{drill.text}”
          </p>
          <p className="text-xs text-[#475569]">Articulation tip: {drill.focusTip}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!isRecording ? (
              <button
                type="button"
                onClick={() => void startDrill()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                Record Drill
              </button>
            ) : (
              <button
                type="button"
                onClick={stopAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#BE123C] hover:bg-[#9F1239] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop Drill
              </button>
            )}
          </div>

          <div className="flex items-center gap-5 font-mono-tabular text-sm">
            <span className="text-[#0F172A]">{(elapsedMs / 1000).toFixed(1)}s</span>
            <span className="text-[#64748B]">Target {drill.targetWpm} WPM</span>
          </div>
        </div>

        {micError && (
          <div className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#9F1239]">
            {micError}
          </div>
        )}

        {audioUrl && !isRecording && (
          <div className="p-4 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC]">
            <audio controls src={audioUrl} className="w-full h-9" />
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E6EC]">
          <div>
            <p className="text-xs text-[#64748B]">Delivery Speed</p>
            <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">
              {actualWpm > 0 ? `${actualWpm} WPM` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Articulation Match</p>
            <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">
              {spoken ? `${matchPct}%` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Word Count</p>
            <p className="font-mono-tabular text-lg font-medium text-[#0F172A]">{targetWordCount} words</p>
          </div>
        </div>

        {spoken && (
          <div className="p-3.5 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] text-xs text-[#475569]">
            <strong className="text-[#0F172A]">Heard:</strong> {spoken}
          </div>
        )}
      </section>

      <aside className="lg:col-span-4 bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-2.5 max-h-[580px] overflow-y-auto">
        <h3 className="text-sm font-semibold text-[#0F172A] px-1">Original Diction Drills</h3>
        {DICTION_DRILLS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
              item.id === drill.id
                ? 'bg-[#EFF6FF] border-[#93C5FD]'
                : 'bg-[#F7F8FA] border-[#E2E6EC] hover:border-[#CBD5E1]'
            }`}
          >
            <p className="text-[11px] text-[#64748B]">{item.category}</p>
            <p className="text-xs font-semibold text-[#0F172A] mt-0.5">{item.title}</p>
          </button>
        ))}
      </aside>
    </div>
  );
}
