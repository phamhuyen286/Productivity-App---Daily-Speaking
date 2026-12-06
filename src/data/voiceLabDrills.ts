export interface BreathPattern {
  id: string;
  name: string;
  purpose: string;
  phases: {
    label: 'Inhale' | 'Hold' | 'Exhale' | 'Rest';
    seconds: number;
    cue: string;
  }[];
  recommendedCycles: number;
}

export interface ResonanceRoutine {
  id: string;
  title: string;
  durationSec: number;
  goal: string;
  steps: string[];
  sampleCue: string;
}

export interface DictionDrill {
  id: string;
  category: 'Plosives (P / B / T / D)' | 'Crisp Back Sounds (K / G)' | 'Sibilants (S / SH / CH)' | 'Ending Consonants' | 'Fluency & Flow';
  title: string;
  text: string;
  focusTip: string;
  targetWpm: number;
}

export interface PitchPreset {
  id: string;
  label: string;
  minHz: number;
  maxHz: number;
  description: string;
}

export const PITCH_PRESETS: PitchPreset[] = [
  {
    id: 'balanced-bright',
    label: 'Clear Conversational (165–240 Hz)',
    minHz: 165,
    maxHz: 240,
    description: 'Warm, resonant mid-high speaking zone with crisp clarity and expressive range.',
  },
  {
    id: 'grounded-alto',
    label: 'Grounded Alto / Authoritative (135–195 Hz)',
    minHz: 135,
    maxHz: 195,
    description: 'Lower, calmer chest-anchored tone ideal for poised meetings and downward landings.',
  },
  {
    id: 'deep-chest',
    label: 'Deep Chest Register (95–150 Hz)',
    minHz: 95,
    maxHz: 150,
    description: 'Low, grounded vocal zone focused on steady diaphragmatic resonance.',
  },
];

export const BREATH_PATTERNS: BreathPattern[] = [
  {
    id: 'vocal-support-428',
    name: '4 · 2 · 8 Vocal Support (Ssss Exhale)',
    purpose: 'Builds steady diaphragmatic airflow so your voice never fades at the end of a long sentence.',
    phases: [
      { label: 'Inhale', seconds: 4, cue: 'Quiet nose inhale—expand lower ribs outward.' },
      { label: 'Hold', seconds: 2, cue: 'Relax shoulders and jaw; keep ribs gently open.' },
      { label: 'Exhale', seconds: 8, cue: 'Release steadily on a crisp, even "ssssss" sound.' },
    ],
    recommendedCycles: 5,
  },
  {
    id: 'box-calm-4444',
    name: '4 · 4 · 4 · 4 Pre-Meeting Composure',
    purpose: 'Calms nerves in two minutes before presentations, interviews, or tough conversations.',
    phases: [
      { label: 'Inhale', seconds: 4, cue: 'Slow, silent breath through the nose.' },
      { label: 'Hold', seconds: 4, cue: 'Still, effortless suspension—no throat tension.' },
      { label: 'Exhale', seconds: 4, cue: 'Smooth, unhurried release through relaxed lips.' },
      { label: 'Rest', seconds: 4, cue: 'Rest calmly at the bottom before the next cycle.' },
    ],
    recommendedCycles: 4,
  },
  {
    id: 'stamina-412',
    name: '4 · 12 Sustained Resonance Stamina',
    purpose: 'Trains extended breath control for delivering long structured thoughts without rushing.',
    phases: [
      { label: 'Inhale', seconds: 4, cue: 'Deep, wide belly breath through your nose.' },
      { label: 'Exhale', seconds: 12, cue: 'Sustain a gentle hum "mmmm" or soft "vvvv" evenly for all 12 seconds.' },
    ],
    recommendedCycles: 4,
  },
];

export const RESONANCE_ROUTINES: ResonanceRoutine[] = [
  {
    id: 'chest-hum',
    title: 'Chest & Mask Humming ("Mmmm")',
    durationSec: 45,
    goal: 'Eliminate thin or nasal tone by centering vibration behind your lips and sternum.',
    steps: [
      'Close your lips softly while keeping your back teeth slightly apart.',
      'Hum a comfortable middle note ("mmmm") and rest two fingers lightly on your chest and nose bridge.',
      'Glide smoothly downward five half-steps like a gentle sigh, then speak: "Good morning, let us begin."',
    ],
    sampleCue: 'Mmmmmm — Good morning, let us begin clearly.',
  },
  {
    id: 'lip-trill',
    title: 'Relaxed Lip Trill Glides',
    durationSec: 45,
    goal: 'Release throat tension and warm up vocal cords safely before speaking.',
    steps: [
      'Keep your lips completely loose and blow steady air to flutter them ("brrrrr").',
      'Slide pitch smoothly up from your low register to comfortable mid-high, then glide back down.',
      'Keep airflow steady—if the flutter stops, add gentle belly support rather than pushing your throat.',
    ],
    sampleCue: 'Brrrrr (glide up smoothly, then glide down with relaxed shoulders).',
  },
  {
    id: 'jaw-yawn-sigh',
    title: 'Open-Throat Yawn-Sigh',
    durationSec: 40,
    goal: 'Create richer vocal warmth and prevent tight, pinched delivery under stress.',
    steps: [
      'Trigger a gentle closed-mouth yawn to feel the soft palate lift at the back of your mouth.',
      'Exhale on a relaxed, resonant "haaaaah" sliding gently downward.',
      'Immediately say: "Clear ideas deserve an unhurried voice."',
    ],
    sampleCue: 'Haaaaah — Clear ideas deserve an unhurried voice.',
  },
  {
    id: 'inflection-ladder',
    title: 'Downward Authority Sentences',
    durationSec: 60,
    goal: 'Eliminate hesitant rising inflection ("uptalk") on factual statements.',
    steps: [
      'Read the sample cue aloud three times while watching the Live Pitch Tracker.',
      'Watch the pitch trace step cleanly downward on the final word of every sentence.',
      'Hold one full silent beat after each period.',
    ],
    sampleCue: 'The schedule is confirmed. Our prototype is ready. We launch on Thursday.',
  },
];

export const DICTION_DRILLS: DictionDrill[] = [
  {
    id: 'dict-1',
    category: 'Plosives (P / B / T / D)',
    title: 'Crisp Plosive Precision',
    text: 'Bright brass buttons bounce briskly beside polished pewter plates.',
    focusTip: 'Let your lips release cleanly on every B and P without puffing hard into the mic.',
    targetWpm: 120,
  },
  {
    id: 'dict-2',
    category: 'Plosives (P / B / T / D)',
    title: 'Tongue-Tip Agility',
    text: 'Twelve tidy travelers traded train tickets twice before Tuesday twilight.',
    focusTip: 'Keep every T crisp with the tip of your tongue lightly tapping the ridge behind your upper teeth.',
    targetWpm: 125,
  },
  {
    id: 'dict-3',
    category: 'Crisp Back Sounds (K / G)',
    title: 'Clean K & G Articulation',
    text: 'Quick gray cranes glide cleanly across cold granite creeks at dusk.',
    focusTip: 'Separate K and G cleanly so clusters like "cold granite creeks" never blur together.',
    targetWpm: 120,
  },
  {
    id: 'dict-4',
    category: 'Crisp Back Sounds (K / G)',
    title: 'Structured Metric Drill',
    text: 'Careful colleagues calculate critical quarterly metrics keeping key goals crystal clear.',
    focusTip: 'Real workplace phrasing—land every crisp K and ending S cleanly.',
    targetWpm: 130,
  },
  {
    id: 'dict-5',
    category: 'Sibilants (S / SH / CH)',
    title: 'Clean S & SH Separation',
    text: 'Sharp silver ships silently shelter beside sunlit cedar shores.',
    focusTip: 'Distinguish "sh" (rounded lips) from crisp "s" (relaxed smile) without hissing.',
    targetWpm: 120,
  },
  {
    id: 'dict-6',
    category: 'Sibilants (S / SH / CH)',
    title: 'CH & SH Switching',
    text: 'Cheerful chefs choose fresh peaches, chilled cherries, and crisp citrus slices.',
    focusTip: 'Keep transitions brisk between CH and SH while maintaining relaxed breathing.',
    targetWpm: 125,
  },
  {
    id: 'dict-7',
    category: 'Ending Consonants',
    title: 'Final Consonant Clarity',
    text: 'Direct facts protect exact budgets against abrupt project shifts.',
    focusTip: 'Never drop final T, S, or CT endings ("direct", "facts", "exact", "shifts").',
    targetWpm: 125,
  },
  {
    id: 'dict-8',
    category: 'Ending Consonants',
    title: 'Crisp Past-Tense Endings',
    text: 'She mapped the draft, checked the script, fixed the gap, and wrapped the talk.',
    focusTip: 'Pronounce the crisp T-like "-ed" ending on mapped, checked, fixed, and wrapped cleanly.',
    targetWpm: 130,
  },
  {
    id: 'dict-9',
    category: 'Fluency & Flow',
    title: 'Smooth L & R Transitions',
    text: 'Rarely do clear leaders rely on blurry rules when real clarity brings relief.',
    focusTip: 'Notice how your tongue curls softly for R and lifts cleanly for L—no rushing.',
    targetWpm: 130,
  },
  {
    id: 'dict-10',
    category: 'Fluency & Flow',
    title: 'Executive Briefing Pace',
    text: 'Precise phrasing replaces vague promises with verifiable progress and calm conviction.',
    focusTip: 'Deliver at a poised 135 WPM with a steady downward landing on "conviction."',
    targetWpm: 135,
  },
];
