export type PhaseId = 1 | 2 | 3 | 4;

export type InterviewTrackId = 'sales' | 'technical' | 'leadership';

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
  day: number | null; // null for interview or impromptu drill
  interviewId?: string;
  track?: InterviewTrackId;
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
  xpEarned?: number;
}

export interface DailyQuestLog {
  warmUpDone?: boolean;
  speakingTakes?: number;
  interviewTakes?: number;
  cleanTakes?: number;
  questBonusClaimed?: boolean;
}

export interface UserProgressData {
  version: number;
  startedAt: string;
  completedDays: number[];
  sessions: PracticeSession[];
  dayNotes: Record<number, string>;
  dayDrafts?: Record<number, string[]>;
  preferredWpm: number;
  xp?: number;
  completedInterviewIds?: string[];
  interviewDrafts?: Record<string, string>;
  voiceLabCount?: number;
  dailyLog?: Record<string, DailyQuestLog>;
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

export interface InterviewWordSwap {
  weak: string;
  strong: string;
  tip: string;
}

export interface InterviewQuestion {
  id: string;
  track: InterviewTrackId;
  trackLabel: string;
  shortTitle: string;
  question: string;
  whyTheyAsk: string;
  targetDurationSec: number;
  framework: 'BLUF' | 'STAR' | 'PREP';
  cues: FrameworkCue[];
  proofPoints: string[];
  modelParts: {
    step: string;
    text: string;
  }[];
  wordSwaps: InterviewWordSwap[];
  followUpTip: string;
}

export type ActiveView = 'curriculum' | 'studio' | 'interview' | 'voicelab' | 'progress';
