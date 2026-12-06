import { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  isRecording: boolean;
  onLevelChange?: (level: number) => void;
}

export function AudioVisualizer({ analyser, isRecording, onLevelChange }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const levelBarRef = useRef<HTMLDivElement | null>(null);
  const levelLabelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;

    const drawIdle = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      ctx.clearRect(0, 0, rect.width, rect.height);
      const midY = rect.height / 2;

      // Subtle baseline guide
      ctx.strokeStyle = '#E2E6EC';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(rect.width, midY);
      ctx.stroke();

      // Gentle resting waveform markers
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const bars = 48;
      const step = rect.width / bars;
      for (let i = 0; i < bars; i++) {
        const x = i * step + step / 2;
        const amp = 2 + Math.sin(i * 0.45) * 2;
        ctx.moveTo(x, midY - amp);
        ctx.lineTo(x, midY + amp);
      }
      ctx.stroke();
    };

    if (!isRecording || !analyser) {
      drawIdle();
      if (levelBarRef.current) {
        levelBarRef.current.style.transform = 'scaleX(0)';
      }
      if (levelLabelRef.current) {
        levelLabelRef.current.textContent = 'Microphone idle';
        levelLabelRef.current.className = 'text-xs font-medium text-[#64748B]';
      }
      return;
    }

    const bufferLength = analyser.fftSize;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationId = window.requestAnimationFrame(render);
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      analyser.getByteTimeDomainData(dataArray);

      // Compute RMS amplitude
      let sumSquares = 0;
      for (let i = 0; i < bufferLength; i++) {
        const normalized = (dataArray[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / bufferLength);
      const scaledLevel = Math.min(1, rms * 4.2);

      if (onLevelChange) {
        onLevelChange(scaledLevel);
      }

      if (levelBarRef.current) {
        levelBarRef.current.style.transform = `scaleX(${scaledLevel.toFixed(3)})`;
      }
      if (levelLabelRef.current) {
        if (scaledLevel < 0.1) {
          levelLabelRef.current.textContent = 'Quiet / Pause beat';
          levelLabelRef.current.className = 'text-xs font-medium text-[#64748B]';
        } else if (scaledLevel > 0.82) {
          levelLabelRef.current.textContent = 'High projection / Near clip';
          levelLabelRef.current.className = 'text-xs font-medium text-[#B45309]';
        } else {
          levelLabelRef.current.textContent = 'Optimal projection';
          levelLabelRef.current.className = 'text-xs font-medium text-[#059669]';
        }
      }

      const midY = rect.height / 2;

      // Center guide line
      ctx.strokeStyle = '#E2E6EC';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(rect.width, midY);
      ctx.stroke();

      // Live oscilloscope trace
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2;
      ctx.beginPath();

      const sliceWidth = rect.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = (dataArray[i] - 128) / 128;
        const y = midY + v * (rect.height * 0.44);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.stroke();
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationId);
    };
  }, [analyser, isRecording, onLevelChange]);

  return (
    <div className="space-y-2.5">
      <div className="relative h-20 w-full rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block" aria-label="Live microphone audio waveform" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-xs text-[#64748B] whitespace-nowrap shrink-0">Projection</span>
          <div className="h-1.5 flex-1 bg-[#E2E6EC] rounded-full overflow-hidden">
            <div
              ref={levelBarRef}
              className="h-full w-full origin-left bg-[#1D4ED8] transition-transform duration-75"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
        <span ref={levelLabelRef} className="text-xs font-medium text-[#64748B] whitespace-nowrap shrink-0">
          Microphone idle
        </span>
      </div>
    </div>
  );
}
