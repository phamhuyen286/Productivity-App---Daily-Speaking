import { ArrowRight, Check, Mic, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import heroStudioImg from '../assets/images/hero_speaking_studio_1796536982710.jpg';
import { CURRICULUM_DAYS, PHASES } from '../data/curriculum';
import { PhaseId, PracticeSession } from '../types';
import { formatDuration } from '../utils/speechAnalysis';
import { computeStreak } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallBanner';

interface CurriculumViewProps {
  completedDays: number[];
  sessions: PracticeSession[];
  nextRecommendedDay: number;
  onOpenDay: (dayNumber: number) => void;
  onToggleDayComplete: (dayNumber: number) => void;
}

export function CurriculumView({
  completedDays,
  sessions,
  nextRecommendedDay,
  onOpenDay,
  onToggleDayComplete,
}: CurriculumViewProps) {
  const [selectedPhase, setSelectedPhase] = useState<'all' | PhaseId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);
  const streak = useMemo(() => computeStreak(sessions), [sessions]);

  const avgWpm = useMemo(() => {
    const valid = sessions.filter((s) => s.wpm > 0);
    if (valid.length === 0) return null;
    return Math.round(valid.reduce((acc, s) => acc + s.wpm, 0) / valid.length);
  }, [sessions]);

  const filteredDays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURRICULUM_DAYS.filter((day) => {
      if (selectedPhase !== 'all' && day.phase !== selectedPhase) return false;
      if (!q) return true;
      return (
        day.title.toLowerCase().includes(q) ||
        day.focusSkill.toLowerCase().includes(q) ||
        day.frameworkName.toLowerCase().includes(q) ||
        `day ${day.day}`.includes(q)
      );
    });
  }, [selectedPhase, searchQuery]);

  const nextDayObj = CURRICULUM_DAYS.find((d) => d.day === nextRecommendedDay) ?? CURRICULUM_DAYS[0];
  const completionPct = Math.round((completedDays.length / 30) * 100);

  return (
    <div className="space-y-10">
      {/* Balanced 2-Column Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E2E6EC] rounded-xl p-7 sm:p-9 space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#64748B]">
              Huyen’s 30-Day Voice &amp; Rhetoric Studio · iOS Home Screen &amp; GitHub Ready
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-medium leading-[1.15] tracking-tight text-[#0F172A]">
              Train calm, articulate speech in fifteen deliberate minutes a day.
            </h1>
            <p className="text-base leading-relaxed text-[#475569] max-w-[60ch]">
              Four progressive weeks combining real-time vocal pitch tracking, guided breathing, tongue twisters,
              and model sample sentences you can listen to and practice aloud—stored privately on your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenDay(nextDayObj.day)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {completedDays.length === 0 ? 'Start Day 1 Baseline' : `Continue to Day ${nextDayObj.day}`}
              <ArrowRight className="w-4 h-4" />
            </button>
            <PWAInstallButton />
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#E2E6EC] bg-[#1E293B] min-h-[240px]">
          {!imgFailed ? (
            <img
              src={heroStudioImg}
              alt="Matte-black studio condenser microphone on a cool slate desk beside a notebook and pen in natural northern light"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white space-y-2">
              <Mic className="w-8 h-8 text-[#93C5FD]" />
              <p className="font-display text-lg">Cadence 30 Studio</p>
              <p className="text-xs text-[#CBD5E1]">Daily articulate speaking workspace</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5">
            <p className="text-xs text-white/90 font-medium">
              Day {String(nextDayObj.day).padStart(2, '0')} · {nextDayObj.frameworkName} ·{' '}
              <span className="font-mono-tabular">{formatDuration(nextDayObj.targetDurationSec)}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Progress Strip Below Hero Split */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#E2E6EC] rounded-xl p-5 sm:p-6">
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Curriculum Progress</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {completedDays.length} <span className="text-sm text-[#94A3B8]">/ 30 days</span>
          </p>
          <p className="text-xs text-[#475569] font-mono-tabular">{completionPct}% complete</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Active Streak</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {streak} <span className="text-sm text-[#94A3B8]">{streak === 1 ? 'day' : 'days'}</span>
          </p>
          <p className="text-xs text-[#475569]">Consecutive practice days</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Logged Takes</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">{sessions.length}</p>
          <p className="text-xs text-[#475569]">Saved locally in browser</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#64748B]">Average Pace</p>
          <p className="font-mono-tabular text-2xl font-medium text-[#0F172A]">
            {avgWpm !== null ? `${avgWpm} WPM` : '—'}
          </p>
          <p className="text-xs text-[#475569]">Target window: 125–145 WPM</p>
        </div>
      </section>

      {/* Filter Bar & 30-Day Index */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC]">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAEFF5] rounded-lg" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedPhase === 'all'}
              onClick={() => setSelectedPhase('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedPhase === 'all'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              All 30 Days
            </button>
            {PHASES.map((phase) => (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={selectedPhase === phase.id}
                onClick={() => setSelectedPhase(phase.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPhase === phase.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Phase {phase.id} · {phase.daysRange}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter skills or frameworks..."
              aria-label="Filter 30-day curriculum"
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E2E6EC] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {filteredDays.length === 0 ? (
          <div className="bg-white border border-[#E2E6EC] rounded-xl p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#0F172A]">No training days match “{searchQuery}”.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedPhase('all');
              }}
              className="px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {PHASES.filter((p) => selectedPhase === 'all' || selectedPhase === p.id).map((phase) => {
              const phaseDays = filteredDays.filter((d) => d.phase === phase.id);
              if (phaseDays.length === 0) return null;
              const phaseCompletedCount = CURRICULUM_DAYS.filter(
                (d) => d.phase === phase.id && completedSet.has(d.day)
              ).length;
              const phaseTotalCount = CURRICULUM_DAYS.filter((d) => d.phase === phase.id).length;

              return (
                <div key={phase.id} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <h2 className="font-display text-xl font-medium text-[#0F172A]">
                        0{phase.id}. {phase.title}
                      </h2>
                      <p className="text-xs text-[#64748B]">{phase.summary}</p>
                    </div>
                    <span className="font-mono-tabular text-xs text-[#64748B] whitespace-nowrap shrink-0">
                      {phaseCompletedCount} / {phaseTotalCount} completed
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {phaseDays.map((day) => {
                      const done = completedSet.has(day.day);
                      const isNext = day.day === nextRecommendedDay && !done;
                      return (
                        <article
                          key={day.day}
                          className={`group flex flex-col justify-between bg-white border rounded-xl p-5 transition-colors ${
                            isNext
                              ? 'border-[#93C5FD]'
                              : 'border-[#E2E6EC] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                                <span className="font-mono-tabular font-medium text-[#0F172A]">
                                  Day {String(day.day).padStart(2, '0')}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">
                                  {formatDuration(day.targetDurationSec)}
                                </span>
                                {done && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[#059669]">Completed</span>
                                  </>
                                )}
                                {isNext && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[#1D4ED8]">Next up</span>
                                  </>
                                )}
                              </div>

                              <button
                                type="button"
                                aria-label={
                                  done ? `Mark Day ${day.day} incomplete` : `Mark Day ${day.day} complete`
                                }
                                onClick={() => onToggleDayComplete(day.day)}
                                className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                                  done
                                    ? 'bg-[#059669] border-[#059669] text-white'
                                    : 'bg-white border-[#CBD5E1] text-transparent hover:border-[#94A3B8]'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              </button>
                            </div>

                            <h3 className="text-base font-semibold text-[#0F172A] leading-snug">
                              {day.title}
                            </h3>
                            <p className="text-xs leading-relaxed text-[#475569]">{day.focusSkill}</p>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#F1F5F9]">
                            <span className="text-xs text-[#64748B] truncate">{day.frameworkName}</span>
                            <button
                              type="button"
                              onClick={() => onOpenDay(day.day)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {done ? 'Review Studio' : 'Open Studio'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
