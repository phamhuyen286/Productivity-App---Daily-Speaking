import { INTERVIEW_QUESTIONS } from '../data/interviewBank';
import { DailyQuestLog, UserProgressData } from '../types';
import { computeStreak, getLocalDateKey } from './storage';

export interface SpeakerLevel {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  pctToNext: number;
  xpToNext: number;
}

export interface DailyQuestItem {
  id: string;
  label: string;
  rewardXp: number;
  done: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  rule: string;
  unlocked: boolean;
  progressText: string;
}

const LEVELS = [
  { level: 1, title: 'Starter', minXp: 0 },
  { level: 2, title: 'Clear Speaker', minXp: 150 },
  { level: 3, title: 'Sharp Storyteller', minXp: 350 },
  { level: 4, title: 'Confident Pitcher', minXp: 650 },
  { level: 5, title: 'Executive Voice', minXp: 1050 },
  { level: 6, title: 'Interview Master', minXp: 1600 },
];

export function getSpeakerLevel(xp: number): SpeakerLevel {
  const safeXp = Math.max(0, xp);
  let current = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1];

  for (let i = 0; i < LEVELS.length; i++) {
    if (safeXp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      minXp: current.minXp,
      nextXp: null,
      pctToNext: 100,
      xpToNext: 0,
    };
  }

  const span = next.minXp - current.minXp;
  const gained = safeXp - current.minXp;
  const pctToNext = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    level: current.level,
    title: current.title,
    minXp: current.minXp,
    nextXp: next.minXp,
    pctToNext,
    xpToNext: Math.max(0, next.minXp - safeXp),
  };
}

export function getTodayQuests(progress: UserProgressData): {
  quests: DailyQuestItem[];
  completedCount: number;
  allDone: boolean;
  todayLog: DailyQuestLog;
} {
  const todayKey = getLocalDateKey();
  const todayLog: DailyQuestLog = progress.dailyLog?.[todayKey] ?? {};

  const warmUpDone = Boolean(todayLog.warmUpDone);
  const practicedAnswer = (todayLog.speakingTakes ?? 0) >= 1 || (todayLog.interviewTakes ?? 0) >= 1;
  const cleanDelivery = (todayLog.cleanTakes ?? 0) >= 1;

  const quests: DailyQuestItem[] = [
    {
      id: 'warmup',
      label: 'Warm up your voice in Voice Lab (1 drill)',
      rewardXp: 25,
      done: warmUpDone,
    },
    {
      id: 'practice',
      label: 'Record 1 Day lesson or Interview answer',
      rewardXp: 40,
      done: practicedAnswer,
    },
    {
      id: 'clean',
      label: 'Finish a clean take (2 or fewer filler words)',
      rewardXp: 20,
      done: cleanDelivery,
    },
  ];

  const completedCount = quests.filter((q) => q.done).length;
  return {
    quests,
    completedCount,
    allDone: completedCount === quests.length,
    todayLog,
  };
}

export function computeTakeXpBonus(params: {
  wordCount: number;
  fillerCount: number;
  wpm: number;
  durationSec: number;
}): { bonusXp: number; reasons: string[] } {
  let bonusXp = 0;
  const reasons: string[] = [];

  if ((params.wordCount >= 15 && params.fillerCount <= 1) || (params.durationSec >= 25 && params.fillerCount === 0)) {
    bonusXp += 20;
    reasons.push('+20 XP Clean voice');
  }
  if (params.wpm >= 115 && params.wpm <= 155) {
    bonusXp += 15;
    reasons.push('+15 XP Steady pace');
  }

  return { bonusXp, reasons };
}

export function computeBadges(progress: UserProgressData): AchievementBadge[] {
  const totalXp = progress.xp ?? 0;
  const streak = computeStreak(progress.sessions, progress.dailyLog);
  const completedInterviewSet = new Set(progress.completedInterviewIds ?? []);

  const salesCount = INTERVIEW_QUESTIONS.filter(
    (q) => q.track === 'sales' && completedInterviewSet.has(q.id)
  ).length;
  const techCount = INTERVIEW_QUESTIONS.filter(
    (q) => q.track === 'technical' && completedInterviewSet.has(q.id)
  ).length;
  const leadCount = INTERVIEW_QUESTIONS.filter(
    (q) => q.track === 'leadership' && completedInterviewSet.has(q.id)
  ).length;

  const hasCleanTake = progress.sessions.some(
    (s) => s.fillerCount === 0 && (s.wordCount >= 15 || s.durationSec >= 25)
  );

  return [
    {
      id: 'first-take',
      title: 'First Recording',
      rule: 'Save your first speaking or interview take',
      unlocked: progress.sessions.length >= 1,
      progressText: `${Math.min(1, progress.sessions.length)} / 1`,
    },
    {
      id: 'clean-voice',
      title: 'Zero Filler Take',
      rule: 'Finish a take with 0 filler words',
      unlocked: hasCleanTake,
      progressText: hasCleanTake ? 'Unlocked' : '0 / 1',
    },
    {
      id: 'streak-3',
      title: '3-Day Streak',
      rule: 'Practice 3 days in a row',
      unlocked: streak >= 3,
      progressText: `${Math.min(3, streak)} / 3 days`,
    },
    {
      id: 'sales-ready',
      title: 'Sales Pitcher',
      rule: 'Practice 3 Sales interview questions',
      unlocked: salesCount >= 3,
      progressText: `${Math.min(3, salesCount)} / 3`,
    },
    {
      id: 'tech-ready',
      title: 'AI Translator',
      rule: 'Practice 3 Tech & AI interview questions',
      unlocked: techCount >= 3,
      progressText: `${Math.min(3, techCount)} / 3`,
    },
    {
      id: 'leader-ready',
      title: 'Calm Leader',
      rule: 'Practice 3 Leadership interview questions',
      unlocked: leadCount >= 3,
      progressText: `${Math.min(3, leadCount)} / 3`,
    },
    {
      id: 'week-1',
      title: 'Week 1 Complete',
      rule: 'Finish 7 days of the 30-day plan',
      unlocked: progress.completedDays.length >= 7,
      progressText: `${Math.min(7, progress.completedDays.length)} / 7 days`,
    },
    {
      id: 'xp-500',
      title: '500 XP Club',
      rule: 'Earn 500 total practice XP',
      unlocked: totalXp >= 500,
      progressText: `${Math.min(500, totalXp)} / 500 XP`,
    },
  ];
}

export function getInterviewTrackStats(completedIds: string[]) {
  const set = new Set(completedIds);
  const countTrack = (track: 'sales' | 'technical' | 'leadership') => {
    const items = INTERVIEW_QUESTIONS.filter((q) => q.track === track);
    const done = items.filter((q) => set.has(q.id)).length;
    return { done, total: items.length };
  };
  return {
    sales: countTrack('sales'),
    technical: countTrack('technical'),
    leadership: countTrack('leadership'),
  };
}
