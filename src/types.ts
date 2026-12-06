export type PhaseId = 1 | 2 | 3 | 4;

export interface FrameworkCue {
  label: string;
  guidance: string;
  durationSec: number;
}

export interface TrainingDay {
  day: number;
  phase: PhaseId;
  phaseName: string;
  title: string;
  focusSkill: string;
  targetDurationSec: number;
  targetWpmMin: number;
  targetWpmMax: number;
  principle: string;
  warmUpTitle: string;
  warmUpSteps: string[];
  prompt: string;
  frameworkName: string;
  frameworkCues: FrameworkCue[];
  drillPassage: string;
  successCriteria: string[];
}

export interface RubricScores {
  clarity: number;
  pacing: number;
  fillerDiscipline: number;
  structure: number;
  authority: number;
}

export interface PracticeSession {
  id: string;
  day: number | null; // null for standalone impromptu drill
  title: string;
  completedAt: string; // ISO date string
  durationSec: number;
  wordCount: number;
  wpm: number;
  fillerCount: number;
  hedgeCount: number;
  rubric: RubricScores;
  reflection: string;
  transcript: string;
}

export interface UserProgressData {
  version: number;
  startedAt: string;
  completedDays: number[];
  sessions: PracticeSession[];
  dayNotes: Record<number, string>;
  preferredWpm: number;
}

export interface ImpromptuPrompt {
  id: string;
  category: 'Executive' | 'Analytical' | 'Storytelling' | 'Difficult Conversations';
  framework: string;
  prompt: string;
  cues: FrameworkCue[];
}

export interface SampleReference {
  leadPhrases: string[];
  modelSentences: {
    cue: string;
    text: string;
    deliveryTip: string;
  }[];
}

export type ActiveView = 'curriculum' | 'studio' | 'voicelab' | 'impromptu' | 'progress';
