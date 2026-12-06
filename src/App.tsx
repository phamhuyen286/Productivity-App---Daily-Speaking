import { Activity, Award, BarChart3, BookOpen, Briefcase, Mic } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CurriculumView } from './components/CurriculumView';
import { InterviewCoachView } from './components/InterviewCoachView';
import { OfflineIndicator } from './components/PWAInstallBanner';
import { ProgressView } from './components/ProgressView';
import { SpeakingStudio } from './components/SpeakingStudio';
import { VoiceLabView } from './components/VoiceLabView';
import { CURRICULUM_DAYS } from './data/curriculum';
import { ActiveView, DailyQuestLog, PracticeSession, UserProgressData } from './types';
import { getSpeakerLevel } from './utils/gamification';
import { getDefaultProgress, getLocalDateKey, loadProgress, saveProgress } from './utils/storage';

const NAV_ITEMS: { id: ActiveView; label: string; mobileLabel: string }[] = [
  { id: 'curriculum', label: '30 Days', mobileLabel: '30 Days' },
  { id: 'studio', label: 'Studio', mobileLabel: 'Studio' },
  { id: 'interview', label: 'Interview', mobileLabel: 'Interview' },
  { id: 'voicelab', label: 'Voice Lab', mobileLabel: 'Voice Lab' },
  { id: 'progress', label: 'Progress', mobileLabel: 'Progress' },
];

function MobileTabIcon({ id, active }: { id: ActiveView; active: boolean }) {
  const cls = `w-5 h-5 ${active ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`;
  switch (id) {
    case 'curriculum':
      return <BookOpen className={cls} />;
    case 'studio':
      return <Mic className={cls} />;
    case 'interview':
      return <Briefcase className={cls} />;
    case 'voicelab':
      return <Activity className={cls} />;
    case 'progress':
      return <BarChart3 className={cls} />;
  }
}

function applyDailyQuestBonus(
  prevLog: DailyQuestLog,
  patch: Partial<DailyQuestLog>
): { nextLog: DailyQuestLog; bonusXp: number } {
  const merged: DailyQuestLog = {
    ...prevLog,
    ...patch,
  };
  const allThreeDone =
    Boolean(merged.warmUpDone) &&
    ((merged.speakingTakes ?? 0) >= 1 || (merged.interviewTakes ?? 0) >= 1) &&
    (merged.cleanTakes ?? 0) >= 1;

  if (allThreeDone && !merged.questBonusClaimed) {
    return {
      nextLog: { ...merged, questBonusClaimed: true },
      bonusXp: 50,
    };
  }
  return { nextLog: merged, bonusXp: 0 };
}

export default function App() {
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgress());
  const [activeView, setActiveView] = useState<ActiveView>('curriculum');
  const [rewardToast, setRewardToast] = useState<string | null>(null);

  const nextRecommendedDay = useMemo(() => {
    const completedSet = new Set(progress.completedDays);
    for (let d = 1; d <= 30; d++) {
      if (!completedSet.has(d)) return d;
    }
    return 30;
  }, [progress.completedDays]);

  const [selectedDayNum, setSelectedDayNum] = useState<number>(() => nextRecommendedDay);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showRewardToast = useCallback((message: string) => {
    setRewardToast(message);
    window.setTimeout(() => {
      setRewardToast((curr) => (curr === message ? null : curr));
    }, 3600);
  }, []);

  const selectedDay = useMemo(
    () => CURRICULUM_DAYS.find((d) => d.day === selectedDayNum) ?? CURRICULUM_DAYS[0],
    [selectedDayNum]
  );

  const speakerLevel = useMemo(() => getSpeakerLevel(progress.xp ?? 0), [progress.xp]);

  const handleOpenDay = (dayNumber: number) => {
    const clamped = Math.min(30, Math.max(1, dayNumber));
    setSelectedDayNum(clamped);
    setActiveView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleDayComplete = (dayNumber: number) => {
    setProgress((prev) => {
      const exists = prev.completedDays.includes(dayNumber);
      const nextDays = exists
        ? prev.completedDays.filter((d) => d !== dayNumber)
        : [...prev.completedDays, dayNumber].sort((a, b) => a - b);
      const xpDelta = exists ? 0 : 100;
      if (!exists) {
        showRewardToast(`Day ${dayNumber} complete · +100 XP`);
      }
      return {
        ...prev,
        completedDays: nextDays,
        xp: (prev.xp ?? 0) + xpDelta,
      };
    });
  };

  const handleSaveStudioSession = (
    session: PracticeSession,
    markDayComplete: boolean,
    note: string
  ) => {
    const todayKey = getLocalDateKey();
    const earned = session.xpEarned ?? 40;
    const isClean = session.fillerCount <= 2;

    setProgress((prev) => {
      const completedDays =
        markDayComplete && session.day !== null && !prev.completedDays.includes(session.day)
          ? [...prev.completedDays, session.day].sort((a, b) => a - b)
          : prev.completedDays;

      const dayNotes =
        session.day !== null ? { ...prev.dayNotes, [session.day]: note } : prev.dayNotes;

      const prevDayLog = prev.dailyLog?.[todayKey] ?? {};
      const { nextLog, bonusXp } = applyDailyQuestBonus(prevDayLog, {
        speakingTakes: (prevDayLog.speakingTakes ?? 0) + 1,
        cleanTakes: (prevDayLog.cleanTakes ?? 0) + (isClean ? 1 : 0),
      });

      const totalEarned = earned + bonusXp;
      showRewardToast(
        bonusXp > 0
          ? `+${totalEarned} XP · Today’s 3-Step Mission Complete!`
          : `+${totalEarned} XP earned`
      );

      return {
        ...prev,
        completedDays,
        dayNotes,
        xp: (prev.xp ?? 0) + totalEarned,
        dailyLog: { ...(prev.dailyLog ?? {}), [todayKey]: nextLog },
        sessions: [session, ...prev.sessions],
      };
    });
  };

  const handleSaveInterviewSession = (
    session: PracticeSession,
    questionId: string,
    _isFirstTime: boolean,
    _bonusReasons: string[]
  ) => {
    const todayKey = getLocalDateKey();
    const earned = session.xpEarned ?? 50;
    const isClean = session.fillerCount <= 2;

    setProgress((prev) => {
      const prevIds = prev.completedInterviewIds ?? [];
      const nextIds = prevIds.includes(questionId) ? prevIds : [...prevIds, questionId];

      const prevDayLog = prev.dailyLog?.[todayKey] ?? {};
      const { nextLog, bonusXp } = applyDailyQuestBonus(prevDayLog, {
        interviewTakes: (prevDayLog.interviewTakes ?? 0) + 1,
        cleanTakes: (prevDayLog.cleanTakes ?? 0) + (isClean ? 1 : 0),
      });

      const totalEarned = earned + bonusXp;
      showRewardToast(
        bonusXp > 0
          ? `+${totalEarned} XP · Today’s 3-Step Mission Complete!`
          : `Interview practiced · +${totalEarned} XP`
      );

      return {
        ...prev,
        completedInterviewIds: nextIds,
        xp: (prev.xp ?? 0) + totalEarned,
        dailyLog: { ...(prev.dailyLog ?? {}), [todayKey]: nextLog },
        sessions: [session, ...prev.sessions],
      };
    });
  };

  const handleCompleteMockRound = (questionIds: string[]) => {
    setProgress((prev) => {
      const prevIds = new Set(prev.completedInterviewIds ?? []);
      questionIds.forEach((id) => prevIds.add(id));
      return {
        ...prev,
        completedInterviewIds: Array.from(prevIds),
        xp: (prev.xp ?? 0) + 120,
      };
    });
    showRewardToast('Mock Interview Round finished · +120 XP Bonus!');
  };

  const handleChangeInterviewDraft = (questionId: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      interviewDrafts: {
        ...(prev.interviewDrafts ?? {}),
        [questionId]: text,
      },
    }));
  };

  const handleCompleteVoiceWarmUp = (drillName: string) => {
    const todayKey = getLocalDateKey();
    setProgress((prev) => {
      const prevDayLog = prev.dailyLog?.[todayKey] ?? {};
      const { nextLog, bonusXp } = applyDailyQuestBonus(prevDayLog, {
        warmUpDone: true,
      });
      const totalEarned = 25 + bonusXp;
      showRewardToast(
        bonusXp > 0
          ? `+${totalEarned} XP · Today’s 3-Step Mission Complete!`
          : `Voice warm-up done (${drillName}) · +25 XP`
      );
      return {
        ...prev,
        voiceLabCount: (prev.voiceLabCount ?? 0) + 1,
        xp: (prev.xp ?? 0) + totalEarned,
        dailyLog: { ...(prev.dailyLog ?? {}), [todayKey]: nextLog },
      };
    });
  };

  const handleSaveImpromptuSession = (session: PracticeSession) => {
    const todayKey = getLocalDateKey();
    const withXp: PracticeSession = { ...session, xpEarned: 40 };
    const isClean = session.fillerCount <= 2;

    setProgress((prev) => {
      const prevDayLog = prev.dailyLog?.[todayKey] ?? {};
      const { nextLog, bonusXp } = applyDailyQuestBonus(prevDayLog, {
        speakingTakes: (prevDayLog.speakingTakes ?? 0) + 1,
        cleanTakes: (prevDayLog.cleanTakes ?? 0) + (isClean ? 1 : 0),
      });
      const totalEarned = 40 + bonusXp;
      showRewardToast(`Impromptu take saved · +${totalEarned} XP`);
      return {
        ...prev,
        xp: (prev.xp ?? 0) + totalEarned,
        dailyLog: { ...(prev.dailyLog ?? {}), [todayKey]: nextLog },
        sessions: [withXp, ...prev.sessions],
      };
    });
  };

  const handleDeleteSession = (sessionId: string) => {
    setProgress((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const handlePreferredWpmChange = (wpm: number) => {
    setProgress((prev) => ({ ...prev, preferredWpm: wpm }));
  };

  const handleDraftLinesChange = (lines: string[]) => {
    setProgress((prev) => ({
      ...prev,
      dayDrafts: {
        ...(prev.dayDrafts ?? {}),
        [selectedDay.day]: lines,
      },
    }));
  };

  const handleImportProgress = (imported: UserProgressData) => {
    setProgress(imported);
  };

  const handleResetAll = () => {
    setProgress(getDefaultProgress());
    setSelectedDayNum(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract (compact 52px mobile / 64px desktop) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E2E6EC] pt-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-13 md:h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('curriculum')}
            className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cadence 30
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] text-[#0F172A]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveView('interview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3.5 md:px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lv {speakerLevel.level} · Interview
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (extra bottom padding on mobile for iOS bottom tab bar) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 pb-24 md:pb-10">
        {activeView === 'curriculum' && (
          <CurriculumView
            progress={progress}
            nextRecommendedDay={nextRecommendedDay}
            onOpenDay={handleOpenDay}
            onOpenInterview={() => {
              setActiveView('interview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenVoiceLab={() => {
              setActiveView('voicelab');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleDayComplete={handleToggleDayComplete}
          />
        )}

        {activeView === 'studio' && (
          <SpeakingStudio
            day={selectedDay}
            isCompleted={progress.completedDays.includes(selectedDay.day)}
            preferredWpm={progress.preferredWpm}
            initialNote={progress.dayNotes[selectedDay.day] ?? ''}
            draftLines={progress.dayDrafts?.[selectedDay.day] ?? []}
            onDraftLinesChange={handleDraftLinesChange}
            onPreferredWpmChange={handlePreferredWpmChange}
            onSelectDay={handleOpenDay}
            onSaveSession={handleSaveStudioSession}
          />
        )}

        {activeView === 'interview' && (
          <InterviewCoachView
            completedInterviewIds={progress.completedInterviewIds ?? []}
            interviewDrafts={progress.interviewDrafts ?? {}}
            onChangeDraft={handleChangeInterviewDraft}
            onSaveInterviewSession={handleSaveInterviewSession}
            onCompleteMockRound={handleCompleteMockRound}
            onSaveImpromptuSession={handleSaveImpromptuSession}
          />
        )}

        {activeView === 'voicelab' && (
          <VoiceLabView onCompleteWarmUp={handleCompleteVoiceWarmUp} />
        )}

        {activeView === 'progress' && (
          <ProgressView
            progress={progress}
            onOpenDay={handleOpenDay}
            onOpenInterview={() => {
              setActiveView('interview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteSession={handleDeleteSession}
            onImportProgress={handleImportProgress}
            onResetAllProgress={handleResetAll}
          />
        )}
      </main>

      {/* Non-blocking XP Earned Toast */}
      {rewardToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F172A] text-white text-xs font-medium shadow-lg border border-[#334155]"
        >
          <Award className="w-4 h-4 text-[#FBBF24] shrink-0" />
          <span>{rewardToast}</span>
        </div>
      )}

      {/* Quiet Editorial Footer (Desktop) */}
      <footer className="hidden md:block border-t border-[#E2E6EC] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>Cadence 30 · Huyen’s private speaking &amp; interview coach. Works offline on iPhone &amp; web.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('curriculum')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              30-Day Plan
            </button>
            <button
              type="button"
              onClick={() => setActiveView('interview')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Interview Coach
            </button>
            <button
              type="button"
              onClick={() => setActiveView('progress')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Backup &amp; iPhone Setup
            </button>
          </div>
        </div>
      </footer>

      {/* Ergonomic iOS Thumb-Zone Bottom Tab Bar (Mobile Only) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E6EC] pb-safe"
        aria-label="iOS bottom tab navigation"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex flex-col items-center justify-center min-h-[44px] gap-0.5 cursor-pointer"
              >
                <MobileTabIcon id={item.id} active={active} />
                <span
                  className={`text-[10px] font-medium tracking-tight whitespace-nowrap ${
                    active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                  }`}
                >
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
