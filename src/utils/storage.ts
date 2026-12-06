import { PracticeSession, UserProgressData } from '../types';

const STORAGE_KEY = 'cadence30_progress_v1';

export function getDefaultProgress(): UserProgressData {
  return {
    version: 1,
    startedAt: new Date().toISOString(),
    completedDays: [],
    sessions: [],
    dayNotes: {},
    preferredWpm: 135,
  };
}

export function loadProgress(): UserProgressData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgressData>;
    return {
      version: 1,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : new Date().toISOString(),
      completedDays: Array.isArray(parsed.completedDays)
        ? parsed.completedDays.filter((d): d is number => typeof d === 'number' && d >= 1 && d <= 30)
        : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      dayNotes: parsed.dayNotes && typeof parsed.dayNotes === 'object' ? parsed.dayNotes : {},
      preferredWpm:
        typeof parsed.preferredWpm === 'number' && parsed.preferredWpm >= 100 && parsed.preferredWpm <= 180
          ? parsed.preferredWpm
          : 135,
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

export function computeStreak(sessions: PracticeSession[]): number {
  if (sessions.length === 0) return 0;
  const uniqueDates = Array.from(
    new Set(
      sessions.map((s) => {
        const d = new Date(s.completedAt);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      })
    )
  ).sort((a, b) => (a > b ? -1 : 1));

  if (uniqueDates.length === 0) return 0;

  const today = new Date();
  const toKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (uniqueDates[0] !== toKey(today) && uniqueDates[0] !== toKey(yesterday)) {
    return 0;
  }

  let streak = 1;
  let current = new Date(`${uniqueDates[0]}T12:00:00`);
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(current);
    prev.setDate(current.getDate() - 1);
    if (uniqueDates[i] === toKey(prev)) {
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
    return {
      version: 1,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : new Date().toISOString(),
      completedDays: Array.from(
        new Set(parsed.completedDays.filter((d): d is number => typeof d === 'number' && d >= 1 && d <= 30))
      ).sort((a, b) => a - b),
      sessions: parsed.sessions,
      dayNotes: parsed.dayNotes && typeof parsed.dayNotes === 'object' ? parsed.dayNotes : {},
      preferredWpm:
        typeof parsed.preferredWpm === 'number' && parsed.preferredWpm >= 100 && parsed.preferredWpm <= 180
          ? parsed.preferredWpm
          : 135,
    };
  } catch {
    return null;
  }
}
