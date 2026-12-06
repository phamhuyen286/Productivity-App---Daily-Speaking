import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface PacingTeleprompterProps {
  passage: string;
  targetWpm: number;
  onTargetWpmChange: (wpm: number) => void;
  recommendedMin: number;
  recommendedMax: number;
}

export function PacingTeleprompter({
  passage,
  targetWpm,
  onTargetWpmChange,
  recommendedMin,
  recommendedMax,
}: PacingTeleprompterProps) {
  const words = useMemo(() => passage.trim().split(/\s+/).filter(Boolean), [passage]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentIndex(-1);
  }, [passage]);

  const playSubtleTick = (accent: boolean) => {
    try {
      const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(accent ? 660 : 480, ctx.currentTime);
      gain.gain.setValueAtTime(accent ? 0.06 : 0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {
      // AudioContext may be unavailable
    }
  };

  useEffect(() => {
    if (!isPlaying) return;

    const currentWord = currentIndex >= 0 ? words[currentIndex] : '';
    const baseMs = Math.round(60000 / targetWpm);
    // Add realistic micro-pause on punctuation so cadence feels human, not robotic
    const punctuationMultiplier = /[.!?]$/.test(currentWord) ? 2.1 : /[,;:—]$/.test(currentWord) ? 1.45 : 1;
    const delayMs = Math.round(baseMs * punctuationMultiplier);

    const timer = window.setTimeout(() => {
      setCurrentIndex((prev) => {
        const next = prev + 1;
        if (next >= words.length) {
          setIsPlaying(false);
          return words.length - 1;
        }
        if (metronomeOn && next % 4 === 0) {
          playSubtleTick(next % 8 === 0);
        }
        return next;
      });
    }, currentIndex === -1 ? 150 : delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentIndex, words, targetWpm, metronomeOn]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentIndex >= words.length - 1) {
        setCurrentIndex(-1);
      }
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentIndex(-1);
  };

  const estDurationSec = Math.round((words.length / targetWpm) * 60);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC]">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#0F172A]">Articulation & Cadence Teleprompter</h3>
          <p className="text-xs text-[#64748B]">
            Read aloud with the moving highlight. Punctuation adds natural pause beats · Est.{' '}
            <span className="font-mono-tabular text-[#0F172A]">{estDurationSec}s</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Guide' : currentIndex >= words.length - 1 ? 'Replay Guide' : 'Start Guide'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset teleprompter"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setMetronomeOn((v) => !v)}
            aria-pressed={metronomeOn}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              metronomeOn
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                : 'bg-white border-[#E2E6EC] text-[#475569] hover:bg-[#F7F8FA]'
            }`}
          >
            {metronomeOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {metronomeOn ? 'Tick On' : 'Tick Off'}
          </button>
        </div>
      </div>

      {/* Labeled WPM Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="target-wpm-slider" className="font-medium text-[#334155]">
            Target pace: <span className="font-mono-tabular font-semibold text-[#0F172A]">{targetWpm} WPM</span>
          </label>
          <span className="text-[#64748B] font-mono-tabular">
            Day target: {recommendedMin}–{recommendedMax} WPM
          </span>
        </div>
        <input
          id="target-wpm-slider"
          type="range"
          min={100}
          max={180}
          step={5}
          value={targetWpm}
          onChange={(e) => onTargetWpmChange(Number(e.target.value))}
          className="w-full accent-[#1D4ED8] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono-tabular text-[#64748B]">
          <span>100 WPM · Deliberate</span>
          <span>135 WPM · Articulate Sweet Spot</span>
          <span>180 WPM · Rapid</span>
        </div>
      </div>

      {/* Passage display */}
      <div className="p-6 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC]">
        <p className="font-display text-xl sm:text-2xl leading-[1.65] text-[#334155]">
          {words.map((word, idx) => {
            const isCurrent = idx === currentIndex;
            const isPast = idx < currentIndex;
            return (
              <span
                key={`${word}-${idx}`}
                className={`inline-block mr-2 rounded px-1 -mx-0.5 transition-colors duration-100 ${
                  isCurrent
                    ? 'bg-[#1D4ED8] text-white'
                    : isPast
                    ? 'text-[#0F172A]'
                    : 'text-[#64748B]'
                }`}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
}
