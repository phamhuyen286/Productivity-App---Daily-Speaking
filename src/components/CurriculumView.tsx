import { ArrowRight, Award, Briefcase, Check, Flame, Mic, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import heroStudioImg from '../assets/images/hero_speaking_studio_1796536982710.jpg';
import { CURRICULUM_DAYS, PHASES } from '../data/curriculum';
import { PhaseId, UserProgressData } from '../types';
import { getInterviewTrackStats, getSpeakerLevel, getTodayQuests } from '../utils/gamification';
import { formatDuration } from '../utils/speechAnalysis';
import { computeStreak } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallBanner';

interface CurriculumViewProps {
  progress: UserProgressData;
  nextRecommendedDay: number;
  onOpenDay: (dayNumber: number) => void;
  onOpenInterview: () => void;
  onOpenVoiceLab: () => void;
  onToggleDayComplete: (dayNumber: number) => void;
}

export function CurriculumView({
  progress,
  nextRecommendedDay,
  onOpenDay,
  onOpenInterview,
  onOpenVoiceLab,
  onToggleDayComplete,
}: CurriculumViewProps) {
  const [selectedPhase, setSelectedPhase] = useState<'all' | PhaseId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const completedDays = progress.completedDays;
  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);
  const streak = useMemo(() => computeStreak(progress.sessions, progress.dailyLog), [progress.sessions, progress.dailyLog]);
  const totalXp = progress.xp ?? 0;
  const level = useMemo(() => getSpeakerLevel(totalXp), [totalXp]);
  const { quests, completedCount: questsDone, allDone: allQuestsDone } = useMemo(
    () => getTodayQuests(progress),
    [progress]
  );
  const interviewStats = useMemo(
    () => getInterviewTrackStats(progress.completedInterviewIds ?? []),
    [progress.completedInterviewIds]
  );
  const totalInterviewDone =
    interviewStats.sales.done + interviewStats.technical.done + interviewStats.leadership.done;
  const totalInterviewAll =
    interviewStats.sales.total + interviewStats.technical.total + interviewStats.leadership.total;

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

  return (
    <div className="space-y-8">
      {/* Balanced 2-Column Hero Split in Simple English */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-3.5">
            <p className="text-xs font-medium text-[#64748B]">
              Huyen’s Daily Speaking &amp; Interview Studio · Simple English · Offline iPhone App
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-medium leading-[1.15] tracking-tight text-[#0F172A]">
              Speak clearly, win interviews, and level up in 15 minutes a day.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#475569] max-w-[58ch]">
              Practice your Sales, Tech &amp; AI, and Leadership stories using simple English, build stronger sentences,
              and earn XP, streaks, and badges every time you speak.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenDay(nextDayObj.day)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {completedDays.length === 0 ? 'Start Day 1 (+100 XP)' : `Continue Day ${nextDayObj.day}`}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenInterview}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] hover:border-[#93C5FD] hover:text-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Briefcase className="w-4 h-4 text-[#1D4ED8]" />
              Interview Coach
            </button>
            <PWAInstallButton compact />
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#E2E6EC] bg-[#1E293B] min-h-[230px]">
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
              <p className="text-xs text-[#CBD5E1]">Huyen’s daily speaking workspace</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5">
            <p className="text-xs text-white/95 font-medium">
              Next up: Day {String(nextDayObj.day).padStart(2, '0')} · {nextDayObj.title} ·{' '}
              <span className="font-mono-tabular">{formatDuration(nextDayObj.targetDurationSec)}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Gamification Strip: Level + XP Bar + Daily 3-Step Quests */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Level, XP & Streak Card */}
        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-[#64748B]">Your Speaker Rank</p>
              <h2 className="font-display text-2xl font-medium text-[#0F172A]">
                Level {level.level} · {level.title}
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold font-mono-tabular text-[#B45309] shrink-0">
              <Flame className="w-4 h-4" />
              {streak}d streak
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono-tabular">
              <span className="font-semibold text-[#1D4ED8]">{totalXp} XP</span>
              <span className="text-[#64748B]">
                {level.nextXp ? `${level.xpToNext} XP to Level ${level.level + 1}` : 'Max Level Reached'}
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, level.pctToNext)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E2E6EC]">
            <div>
              <p className="text-[11px] text-[#64748B]">30-Day Plan</p>
              <p className="font-mono-tabular text-base font-semibold text-[#0F172A]">
                {completedDays.length}/30
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748B]">Interview Qs</p>
              <p className="font-mono-tabular text-base font-semibold text-[#0F172A]">
                {totalInterviewDone}/{totalInterviewAll}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748B]">Saved Takes</p>
              <p className="font-mono-tabular text-base font-semibold text-[#0F172A]">
                {progress.sessions.length}
              </p>
            </div>
          </div>
        </div>

        {/* Today's 3 Simple Quests */}
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#1D4ED8]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">Today’s 3-Step Mission</h2>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[#475569]">
              {questsDone}/3 done · {allQuestsDone ? 'Bonus +50 XP unlocked!' : 'Finish all 3 for +50 XP'}
            </span>
          </div>

          <div className="space-y-2.5">
            {quests.map((q) => (
              <div
                key={q.id}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border ${
                  q.done
                    ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                    : 'bg-[#F7F8FA] border-[#E2E6EC]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      q.done ? 'bg-[#059669] text-white' : 'bg-white border border-[#CBD5E1]'
                    }`}
                  >
                    {q.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </span>
                  <span className={`text-xs sm:text-sm ${q.done ? 'text-[#065F46] line-through' : 'text-[#0F172A] font-medium'}`}>
                    {q.label}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono-tabular text-xs font-semibold text-[#B45309]">
                    +{q.rewardXp} XP
                  </span>
                  {!q.done && (
                    <button
                      type="button"
                      onClick={() => {
                        if (q.id === 'warmup') onOpenVoiceLab();
                        else if (q.id === 'practice') onOpenInterview();
                        else onOpenDay(nextDayObj.day);
                      }}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Go
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personalized Interview Tracks Quick Entry */}
      <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Your 3 Interview Tracks (from Huyen’s CV &amp; Decks)</h2>
            <p className="text-xs text-[#64748B]">
              Practice real interview answers in simple English with your exact numbers and stories.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenInterview}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
          >
            Open Interview Coach
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            {
              title: 'Sales & Client Solutions',
              detail: 'Merkle 50+ clients · Searce $600K pipeline · Netcore 100% retention',
              done: interviewStats.sales.done,
              total: interviewStats.sales.total,
            },
            {
              title: 'Technical / Data & AI',
              detail: 'CDP · Vertex AI & Dialogflow · 95% Churn ML · GenAI Leader 2026',
              done: interviewStats.technical.done,
              total: interviewStats.technical.total,
            },
            {
              title: 'Leadership & Management',
              detail: 'Hogan Ambition · Six Seconds EQ · DiSC C-D · ASEAN & India',
              done: interviewStats.leadership.done,
              total: interviewStats.leadership.total,
            },
          ].map((track) => (
            <button
              key={track.title}
              type="button"
              onClick={onOpenInterview}
              className="text-left p-4 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] hover:border-[#93C5FD] transition-colors space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0F172A]">{track.title}</span>
                <span className="font-mono-tabular text-xs font-medium text-[#1D4ED8]">
                  {track.done}/{track.total}
                </span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">{track.detail}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Filter Bar & 30-Day Speaking Plan */}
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
                Week {phase.id} · {phase.daysRange}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or frameworks..."
              aria-label="Search 30-day plan"
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E2E6EC] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {filteredDays.length === 0 ? (
          <div className="bg-white border border-[#E2E6EC] rounded-xl p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#0F172A]">No days match “{searchQuery}”.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedPhase('all');
              }}
              className="px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
            >
              Show All Days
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
                        Week {phase.id} · {phase.title}
                      </h2>
                      <p className="text-xs text-[#64748B]">{phase.summary}</p>
                    </div>
                    <span className="font-mono-tabular text-xs text-[#64748B] whitespace-nowrap shrink-0">
                      {phaseCompletedCount} / {phaseTotalCount} done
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
                                {done ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[#059669]">Done</span>
                                  </>
                                ) : (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-tabular font-medium text-[#B45309]">+100 XP</span>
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
                              {done ? 'Practice Again' : 'Start Practice'}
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
