/**
 * Client-side fundamental frequency (F0) estimator using normalized autocorrelation.
 * Tuned for human speaking voice range (75 Hz - 380 Hz).
 */
export function detectPitchHz(buffer: Float32Array, sampleRate: number): { hz: number | null; rms: number } {
  const size = buffer.length;
  let sumSq = 0;
  for (let i = 0; i < size; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / size);

  // Silence gate
  if (rms < 0.014) {
    return { hz: null, rms };
  }

  // Trim quiet leading/trailing edges for cleaner periodicity
  let start = 0;
  let end = size - 1;
  const threshold = 0.08 * rms;
  while (start < size / 2 && Math.abs(buffer[start]) < threshold) start++;
  while (end > size / 2 && Math.abs(buffer[end]) < threshold) end--;

  const trimmedLen = end - start;
  if (trimmedLen < 128) {
    return { hz: null, rms };
  }

  const minLag = Math.floor(sampleRate / 380); // ~380 Hz max speaking pitch
  const maxLag = Math.min(Math.floor(sampleRate / 75), Math.floor(trimmedLen / 2)); // ~75 Hz min

  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    let normA = 0;
    let normB = 0;
    const limit = trimmedLen - lag;
    for (let i = 0; i < limit; i++) {
      const a = buffer[start + i];
      const b = buffer[start + i + lag];
      corr += a * b;
      normA += a * a;
      normB += b * b;
    }
    const denom = Math.sqrt(normA * normB);
    const normalized = denom > 0 ? corr / denom : 0;
    if (normalized > bestCorr) {
      bestCorr = normalized;
      bestLag = lag;
    }
  }

  // Require strong periodicity to reject background noise or unvoiced consonants ("s", "f")
  if (bestLag === -1 || bestCorr < 0.62) {
    return { hz: null, rms };
  }

  const hz = sampleRate / bestLag;
  if (hz < 75 || hz > 380) {
    return { hz: null, rms };
  }

  return { hz: Math.round(hz), rms };
}

export function getBestRecorderMime(): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: '', ext: 'webm' };
  }
  // iOS Safari prefers MP4/AAC; Chrome/Edge/Firefox prefer WebM/Opus
  if (MediaRecorder.isTypeSupported('audio/mp4')) {
    return { mimeType: 'audio/mp4', ext: 'm4a' };
  }
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
    return { mimeType: 'audio/webm;codecs=opus', ext: 'webm' };
  }
  if (MediaRecorder.isTypeSupported('audio/webm')) {
    return { mimeType: 'audio/webm', ext: 'webm' };
  }
  return { mimeType: '', ext: 'webm' };
}

export function computeWordMatchPct(targetText: string, spokenText: string): number {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = clean(targetText);
  const spokenWords = clean(spokenText);
  if (targetWords.length === 0 || spokenWords.length === 0) return 0;

  const spokenCounts = new Map<string, number>();
  for (const w of spokenWords) {
    spokenCounts.set(w, (spokenCounts.get(w) || 0) + 1);
  }

  let matched = 0;
  for (const w of targetWords) {
    const count = spokenCounts.get(w) || 0;
    if (count > 0) {
      matched += 1;
      spokenCounts.set(w, count - 1);
    }
  }

  return Math.round((matched / targetWords.length) * 100);
}
