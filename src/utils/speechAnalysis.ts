export interface SpeechAnalysisResult {
  wordCount: number;
  wpm: number;
  fillerCount: number;
  hedgeCount: number;
  clarityScorePct: number;
  fillerBreakdown: Record<string, number>;
  hedgeBreakdown: Record<string, number>;
  tokens: {
    text: string;
    kind: 'normal' | 'filler' | 'hedge';
  }[];
}

const SINGLE_FILLERS = new Set([
  'um',
  'uh',
  'umm',
  'uhh',
  'er',
  'erm',
  'ah',
  'basically',
  'literally',
  'actually',
  'like',
]);

const MULTI_WORD_FILLERS = ['you know', 'i mean', 'so yeah', 'right so'];

const MULTI_WORD_HEDGES = [
  'kind of',
  'sort of',
  'i guess',
  'i think maybe',
  'just wanted to',
  'to be honest',
  'a little bit',
];

const SINGLE_HEDGES = new Set(['maybe', 'just', 'probably', 'supposedly']);

function normalizeWord(raw: string): string {
  return raw.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
}

export function analyzeTranscript(transcript: string, durationSec: number): SpeechAnalysisResult {
  const trimmed = transcript.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      wpm: 0,
      fillerCount: 0,
      hedgeCount: 0,
      clarityScorePct: 100,
      fillerBreakdown: {},
      hedgeBreakdown: {},
      tokens: [],
    };
  }

  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = rawWords.length;
  const effectiveMinutes = Math.max(durationSec, 1) / 60;
  const wpm = durationSec >= 3 ? Math.round(wordCount / effectiveMinutes) : 0;

  const fillerBreakdown: Record<string, number> = {};
  const hedgeBreakdown: Record<string, number> = {};
  const tokens: { text: string; kind: 'normal' | 'filler' | 'hedge' }[] = [];

  let fillerCount = 0;
  let hedgeCount = 0;

  let i = 0;
  while (i < rawWords.length) {
    let matched = false;

    // Check 3-word phrases first
    if (i + 2 < rawWords.length) {
      const tri = `${normalizeWord(rawWords[i])} ${normalizeWord(rawWords[i + 1])} ${normalizeWord(rawWords[i + 2])}`;
      if (MULTI_WORD_HEDGES.includes(tri)) {
        hedgeCount += 1;
        hedgeBreakdown[tri] = (hedgeBreakdown[tri] || 0) + 1;
        tokens.push({ text: `${rawWords[i]} ${rawWords[i + 1]} ${rawWords[i + 2]}`, kind: 'hedge' });
        i += 3;
        matched = true;
      }
    }

    // Check 2-word phrases
    if (!matched && i + 1 < rawWords.length) {
      const bi = `${normalizeWord(rawWords[i])} ${normalizeWord(rawWords[i + 1])}`;
      if (MULTI_WORD_FILLERS.includes(bi)) {
        fillerCount += 1;
        fillerBreakdown[bi] = (fillerBreakdown[bi] || 0) + 1;
        tokens.push({ text: `${rawWords[i]} ${rawWords[i + 1]}`, kind: 'filler' });
        i += 2;
        matched = true;
      } else if (MULTI_WORD_HEDGES.includes(bi)) {
        hedgeCount += 1;
        hedgeBreakdown[bi] = (hedgeBreakdown[bi] || 0) + 1;
        tokens.push({ text: `${rawWords[i]} ${rawWords[i + 1]}`, kind: 'hedge' });
        i += 2;
        matched = true;
      }
    }

    // Check single words
    if (!matched) {
      const clean = normalizeWord(rawWords[i]);
      if (SINGLE_FILLERS.has(clean)) {
        fillerCount += 1;
        fillerBreakdown[clean] = (fillerBreakdown[clean] || 0) + 1;
        tokens.push({ text: rawWords[i], kind: 'filler' });
      } else if (SINGLE_HEDGES.has(clean)) {
        hedgeCount += 1;
        hedgeBreakdown[clean] = (hedgeBreakdown[clean] || 0) + 1;
        tokens.push({ text: rawWords[i], kind: 'hedge' });
      } else {
        tokens.push({ text: rawWords[i], kind: 'normal' });
      }
      i += 1;
    }
  }

  const penaltyWords = fillerCount + hedgeCount;
  const clarityScorePct =
    wordCount > 0 ? Math.max(0, Math.round(((wordCount - penaltyWords) / wordCount) * 100)) : 100;

  return {
    wordCount,
    wpm,
    fillerCount,
    hedgeCount,
    clarityScorePct,
    fillerBreakdown,
    hedgeBreakdown,
    tokens,
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getPaceAssessment(
  wpm: number,
  minTarget: number,
  maxTarget: number
): { label: string; tone: 'optimal' | 'caution' | 'neutral' } {
  if (wpm <= 0) {
    return { label: 'Awaiting speech', tone: 'neutral' };
  }
  if (wpm < minTarget) {
    return { label: 'Measured / Slow', tone: 'caution' };
  }
  if (wpm > maxTarget) {
    return { label: 'Rushed pace', tone: 'caution' };
  }
  return { label: 'Optimal pace', tone: 'optimal' };
}
