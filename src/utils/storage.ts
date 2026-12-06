import { DailyQuestLog, PracticeSession, UserProgressData } from '../types';

const STORAGE_KEY = 'cadence30_progress_v1';

export function getLocalDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function getDefaultProgress(): UserProgressData {
  return {
    version: 1,
    startedAt: new Date().toISOString(),
    completedDays: [],
    sessions: [],
    dayNotes: {},
    dayDrafts: {},
    preferredWpm: 135,
    xp: 0,
    completedInterviewIds: [],
    interviewDrafts: {},
    voiceLabCount: 0,
    dailyLog: {},
  };
}

function sanitizeDailyLog(raw: unknown): Record<string, DailyQuestLog> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, DailyQuestLog> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value && typeof value === 'object') {
      const v = value as Partial<DailyQuestLog>;
      result[key] = {
        warmUpDone: Boolean(v.warmUpDone),
        speakingTakes: typeof v.speakingTakes === 'number' ? v.speakingTakes : 0,
        interviewTakes: typeof v.interviewTakes === 'number' ? v.interviewTakes : 0,
        cleanTakes: typeof v.cleanTakes === 'number' ? v.cleanTakes : 0,
        questBonusClaimed: Boolean(v.questBonusClaimed),
      };
    }
  }
  return result;
}

export function loadProgress(): UserProgressData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgressData>;
    const completedDays = Array.isArray(parsed.completedDays)
      ? parsed.completedDays.filter((d): d is number => typeof d === 'number' && d >= 1 && d <= 30)
      : [];
    const sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
    const completedInterviewIds = Array.isArray(parsed.completedInterviewIds)
      ? parsed.completedInterviewIds.filter((id): id is string => typeof id === 'string')
      : [];

    // Backfill starter XP if upgrading from earlier version with logged days/sessions
    const inferredXp = completedDays.length * 100 + sessions.length * 40;
    const storedXp = typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : inferredXp;

    return {
      version: 1,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : new Date().toISOString(),
      completedDays,
      sessions,
      dayNotes: parsed.dayNotes && typeof parsed.dayNotes === 'object' ? parsed.dayNotes : {},
      dayDrafts: parsed.dayDrafts && typeof parsed.dayDrafts === 'object' ? parsed.dayDrafts : {},
      preferredWpm:
        typeof parsed.preferredWpm === 'number' && parsed.preferredWpm >= 100 && parsed.preferredWpm <= 180
          ? parsed.preferredWpm
          : 135,
      xp: storedXp,
      completedInterviewIds,
      interviewDrafts:
        parsed.interviewDrafts && typeof parsed.interviewDrafts === 'object' ? parsed.interviewDrafts : {},
      voiceLabCount: typeof parsed.voiceLabCount === 'number' && parsed.voiceLabCount >= 0 ? parsed.voiceLabCount : 0,
      dailyLog: sanitizeDailyLog(parsed.dailyLog),
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(data: UserProgressData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function computeStreak(sessions: PracticeSession[], dailyLog?: Record<string, DailyQuestLog>): number {
  const dateSet = new Set<string>();
  sessions.forEach((s) => {
    const d = new Date(s.completedAt);
    dateSet.add(getLocalDateKey(d));
  });
  if (dailyLog) {
    Object.entries(dailyLog).forEach(([key, log]) => {
      if (log.warmUpDone || (log.speakingTakes ?? 0) > 0 || (log.interviewTakes ?? 0) > 0) {
        dateSet.add(key);
      }
    });
  }

  const uniqueDates = Array.from(dateSet).sort((a, b) => (a > b ? -1 : 1));
  if (uniqueDates.length === 0) return 0;

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (uniqueDates[0] !== getLocalDateKey(today) && uniqueDates[0] !== getLocalDateKey(yesterday)) {
    return 0;
  }

  let streak = 1;
  let current = new Date(`${uniqueDates[0]}T12:00:00`);
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(current);
    prev.setDate(current.getDate() - 1);
    if (uniqueDates[i] === getLocalDateKey(prev)) {
      streak += 1;
      current = prev;
    } else {
      break;
    }
  }
  return streak;
}

export function validateImportedBackup(jsonText: string): UserProgressData | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<UserProgressData>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.completedDays) || !Array.isArray(parsed.sessions)) return null;
    const completedDays = Array.from(
      new Set(parsed.completedDays.filter((d): d is number => typeof d === 'number' && d >= 1 && d <= 30))
    ).sort((a, b) => a - b);
    const inferredXp = completedDays.length * 100 + parsed.sessions.length * 40;
    return {
      version: 1,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : new Date().toISOString(),
      completedDays,
      sessions: parsed.sessions,
      dayNotes: parsed.dayNotes && typeof parsed.dayNotes === 'object' ? parsed.dayNotes : {},
      dayDrafts: parsed.dayDrafts && typeof parsed.dayDrafts === 'object' ? parsed.dayDrafts : {},
      preferredWpm:
        typeof parsed.preferredWpm === 'number' && parsed.preferredWpm >= 100 && parsed.preferredWpm <= 180
          ? parsed.preferredWpm
          : 135,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : inferredXp,
      completedInterviewIds: Array.isArray(parsed.completedInterviewIds)
        ? parsed.completedInterviewIds.filter((id): id is string => typeof id === 'string')
        : [],
      interviewDrafts:
        parsed.interviewDrafts && typeof parsed.interviewDrafts === 'object' ? parsed.interviewDrafts : {},
      voiceLabCount: typeof parsed.voiceLabCount === 'number' && parsed.voiceLabCount >= 0 ? parsed.voiceLabCount : 0,
      dailyLog: sanitizeDailyLog(parsed.dailyLog),
    };
  } catch {
    return null;
  }
}
