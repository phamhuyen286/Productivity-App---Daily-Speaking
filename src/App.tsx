import { Activity, BarChart3, BookOpen, Mic, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CurriculumView } from './components/CurriculumView';
import { ImpromptuView } from './components/ImpromptuView';
import { OfflineIndicator } from './components/PWAInstallBanner';
import { ProgressView } from './components/ProgressView';
import { SpeakingStudio } from './components/SpeakingStudio';
import { VoiceLabView } from './components/VoiceLabView';
import { CURRICULUM_DAYS } from './data/curriculum';
import { ActiveView, PracticeSession, UserProgressData } from './types';
import { getDefaultProgress, loadProgress, saveProgress } from './utils/storage';

const NAV_ITEMS: { id: ActiveView; label: string; mobileLabel: string }[] = [
  { id: 'curriculum', label: 'Curriculum', mobileLabel: '30 Days' },
  { id: 'studio', label: 'Studio', mobileLabel: 'Studio' },
  { id: 'voicelab', label: 'Voice Lab', mobileLabel: 'Voice Lab' },
  { id: 'impromptu', label: 'Impromptu', mobileLabel: 'Impromptu' },
  { id: 'progress', label: 'Progress', mobileLabel: 'Progress' },
];

function MobileTabIcon({ id, active }: { id: ActiveView; active: boolean }) {
  const cls = `w-5 h-5 ${active ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`;
  switch (id) {
    case 'curriculum':
      return <BookOpen className={cls} />;
    case 'studio':
      return <Mic className={cls} />;
    case 'voicelab':
      return <Activity className={cls} />;
    case 'impromptu':
      return <Shuffle className={cls} />;
    case 'progress':
      return <BarChart3 className={cls} />;
  }
}

export default function App() {
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgress());
  const [activeView, setActiveView] = useState<ActiveView>('curriculum');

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

  const selectedDay = useMemo(
    () => CURRICULUM_DAYS.find((d) => d.day === selectedDayNum) ?? CURRICULUM_DAYS[0],
    [selectedDayNum]
  );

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
      return { ...prev, completedDays: nextDays };
    });
  };

  const handleSaveStudioSession = (
    session: PracticeSession,
    markDayComplete: boolean,
    note: string
  ) => {
    setProgress((prev) => {
      const completedDays =
        markDayComplete && session.day !== null && !prev.completedDays.includes(session.day)
          ? [...prev.completedDays, session.day].sort((a, b) => a - b)
          : prev.completedDays;

      const dayNotes =
        session.day !== null ? { ...prev.dayNotes, [session.day]: note } : prev.dayNotes;

      return {
        ...prev,
        completedDays,
        dayNotes,
        sessions: [session, ...prev.sessions],
      };
    });
  };

  const handleSaveImpromptuSession = (session: PracticeSession) => {
    setProgress((prev) => ({
      ...prev,
      sessions: [session, ...prev.sessions],
    }));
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-13 md:h-16 flex items-center justify-between gap-8">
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
              onClick={() => handleOpenDay(nextRecommendedDay)}
              className="px-3.5 md:px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Day {nextRecommendedDay}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (extra bottom padding on mobile for iOS bottom tab bar) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 md:pb-10">
        {activeView === 'curriculum' && (
          <CurriculumView
            completedDays={progress.completedDays}
            sessions={progress.sessions}
            nextRecommendedDay={nextRecommendedDay}
            onOpenDay={handleOpenDay}
            onToggleDayComplete={handleToggleDayComplete}
          />
        )}

        {activeView === 'studio' && (
          <SpeakingStudio
            day={selectedDay}
            isCompleted={progress.completedDays.includes(selectedDay.day)}
            preferredWpm={progress.preferredWpm}
            initialNote={progress.dayNotes[selectedDay.day] ?? ''}
            onPreferredWpmChange={handlePreferredWpmChange}
            onSelectDay={handleOpenDay}
            onSaveSession={handleSaveStudioSession}
          />
        )}

        {activeView === 'voicelab' && <VoiceLabView />}

        {activeView === 'impromptu' && (
          <ImpromptuView onSaveSession={handleSaveImpromptuSession} />
        )}

        {activeView === 'progress' && (
          <ProgressView
            progress={progress}
            onOpenDay={handleOpenDay}
            onDeleteSession={handleDeleteSession}
            onImportProgress={handleImportProgress}
            onResetAllProgress={handleResetAll}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (Desktop) */}
      <footer className="hidden md:block border-t border-[#E2E6EC] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>Cadence 30 · Huyen’s private speaking studio. Works offline on iOS &amp; web.</p>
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
              onClick={() => setActiveView('voicelab')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Voice Lab
            </button>
            <button
              type="button"
              onClick={() => setActiveView('progress')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              iOS &amp; GitHub Setup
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
