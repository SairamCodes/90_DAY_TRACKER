import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Lightbulb,
  Lock,
  RotateCcw,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { PLAN_DAY_MAP, PLAN_DAYS } from '../data/plan';
import { getPatternMeta } from '../data/patterns';
import { DAILY_ROUTINE_STEPS, MOTIVATIONAL_QUOTES } from '../data/quotes';
import { formatFullDate, getDateForPlanDay, getPlanDatePosition, getTodayISO } from '../lib/dates';
import {
  getBehindScheduleDays,
  getDayStats,
  getOverallStats,
  getPatternStats,
  getRedoQueue,
  getStreakStats,
  getWeeklySummaries,
  MILESTONE_DEFS,
} from '../lib/stats';
import { createDefaultDayProgress, createDefaultTaskProgress, useProgressStore } from '../store/useProgressStore';
import { PatternBadge } from '../components/PatternBadge';
import { ProgressRing } from '../components/ProgressRing';
import { ProblemCard } from '../components/ProblemCard';
import { RedoQueueCard } from '../components/RedoQueueCard';
import { WeeklyCheckCard } from '../components/WeeklyCheckCard';
import { PatternCheatSheetDrawer } from '../components/PatternCheatSheetDrawer';

interface TodayPageProps {
  selectedDay: number | null;
  onSelectDay: (day: number | null) => void;
  onToast: (message: string, tone?: 'info' | 'warning' | 'success') => void;
}

export const TodayPage: React.FC<TodayPageProps> = ({
  selectedDay,
  onSelectDay,
  onToast,
}) => {
  const state = useProgressStore();
  const {
    updateTask,
    toggleTaskRevisit,
    markRedoResolved,
    toggleRoutineCheck,
    updateDayLog,
    completeDay,
    reopenDay,
  } = state;

  const todayISO = getTodayISO(state.settings.simulatedToday);
  const pos = getPlanDatePosition(todayISO, state.settings.startDate);

  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [catchupOpen, setCatchupOpen] = useState(false);

  const overall = useMemo(() => getOverallStats(state, todayISO), [state, todayISO]);
  const streaks = useMemo(() => getStreakStats(state, todayISO), [state, todayISO]);
  const behindDays = useMemo(() => getBehindScheduleDays(state, todayISO), [state, todayISO]);
  const redoQueue = useMemo(() => getRedoQueue(state, true), [state]);
  const weeklySummaries = useMemo(() => getWeeklySummaries(state), [state]);
  const patternStats = useMemo(() => getPatternStats(state), [state]);

  // Weakest 3 patterns for buffer revision recommendations
  const weakestPatterns = useMemo(() => {
    return [...patternStats]
      .sort((a, b) => a.confidence - b.confidence || b.hintRate - a.hintRate)
      .slice(0, 3);
  }, [patternStats]);

  // Determine which day to show
  const activeDayNumber: number | null =
    selectedDay ?? (pos.phase === 'active' ? pos.dayNumber : null);

  // Before Start screen
  if (activeDayNumber === null && pos.phase === 'before') {
    const day1 = PLAN_DAY_MAP[1];
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 via-slate-900/10 to-indigo-500/10 p-6 sm:p-8 text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-semibold mb-4">
            <Calendar className="h-3.5 w-3.5" />
            Starts {formatFullDate(state.settings.startDate)}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Starts in{' '}
            <span className="font-mono-num text-emerald-500">{pos.daysUntilStart}</span>{' '}
            {pos.daysUntilStart === 1 ? 'day' : 'days'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            90 days. {overall.totalPlanned} curated problems across 18 patterns. 90–120 minutes a day of deliberate pattern training.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectDay(1)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all"
            >
              Preview Day 1
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Day 1 Preview — {day1.dateLabel}
            </h2>
            <PatternBadge pattern={day1.pattern} />
          </div>
          <ul className="space-y-2">
            {day1.tasks.map((t, idx) => (
              <li
                key={t.id}
                className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 py-1.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800/80"
              >
                <span className="font-mono-num text-xs text-slate-400 w-5">{idx + 1}.</span>
                <span>{t.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // After End screen
  if (activeDayNumber === null && pos.phase === 'after') {
    const completedPatterns = patternStats.filter((p) => p.isComplete).length;
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 via-slate-900/10 to-amber-500/10 p-6 sm:p-8 text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-semibold mb-4">
            <Award className="h-4 w-4" />
            90-Day Plan Completed
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50">
            Finish Line Reached!
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            You finished the 90-day window ({formatFullDate(state.settings.startDate)} – {formatFullDate(pos.endDateISO)}). Here is your final grind summary:
          </p>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className="rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Problems Solved</p>
              <p className="font-mono-num text-2xl font-bold text-emerald-500 mt-1">
                {overall.totalSolved}/{overall.totalPlanned}
              </p>
            </div>
            <div className="rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Total Hours</p>
              <p className="font-mono-num text-2xl font-bold text-sky-500 mt-1">
                {overall.totalHours}h
              </p>
            </div>
            <div className="rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Longest Streak</p>
              <p className="font-mono-num text-2xl font-bold text-amber-500 mt-1">
                {streaks.longestStreak}d
              </p>
            </div>
            <div className="rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Patterns Done</p>
              <p className="font-mono-num text-2xl font-bold text-purple-500 mt-1">
                {completedPatterns}/18
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectDay(90)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              Open Day 90
            </button>
            <button
              type="button"
              onClick={() => onSelectDay(1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Browse from Day 1
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const dayNum = activeDayNumber ?? 1;
  const planDay = PLAN_DAY_MAP[dayNum] ?? PLAN_DAYS[0];
  const dayDateISO = getDateForPlanDay(planDay.day, state.settings.startDate);
  const dayProgress = state.days[planDay.day] ?? createDefaultDayProgress();
  const dayStats = getDayStats(planDay, state);
  const patternMeta = getPatternMeta(planDay.pattern);
  const quote = MOTIVATIONAL_QUOTES[(planDay.day - 1) % MOTIVATIONAL_QUOTES.length];
  const isWeeklyCheckDay = planDay.day % 7 === 0;
  const weekSummary = isWeeklyCheckDay
    ? weeklySummaries[Math.floor(planDay.day / 7) - 1]
    : undefined;
  const isCompact = state.settings.density === 'compact';

  const problemTasks = planDay.tasks.filter((t) => t.type === 'problem');
  const redoTasks = planDay.tasks.filter((t) => t.type === 'redo');
  const bufferTasks = planDay.tasks.filter((t) => t.type === 'buffer');

  const handleCompleteDay = () => {
    const res = completeDay(planDay.day);
    confetti({
      particleCount: 75,
      spread: 65,
      origin: { y: 0.7 },
    });
    if (res.completedPattern) {
      onToast(`Pattern complete: ${res.completedPattern}!`, 'success');
    } else if (res.newMilestones.length > 0) {
      const m = MILESTONE_DEFS.find((d) => d.id === res.newMilestones[0]);
      onToast(`Milestone unlocked: ${m?.title ?? res.newMilestones[0]}!`, 'success');
    } else {
      onToast(`Day ${planDay.day} completed! Streak updated.`, 'success');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Day Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={planDay.day <= 1}
            onClick={() => onSelectDay(Math.max(1, planDay.day - 1))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            aria-label="Previous day"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <select
            value={planDay.day}
            onChange={(e) => onSelectDay(Number(e.target.value))}
            aria-label="Jump to any day"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            {PLAN_DAYS.map((d) => (
              <option key={d.day} value={d.day}>
                Day {d.day} — {d.dateLabel} ({d.pattern})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={planDay.day >= 90}
            onClick={() => onSelectDay(Math.min(90, planDay.day + 1))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            aria-label="Next day"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {pos.phase === 'active' && pos.dayNumber !== planDay.day && (
            <button
              type="button"
              onClick={() => onSelectDay(null)}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/25 transition-colors"
            >
              Jump to Today (Day {pos.dayNumber})
            </button>
          )}
          <button
            type="button"
            onClick={() => setCheatSheetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 hover:text-emerald-500 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Cheat Sheet
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <motion.div
        key={planDay.day}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 sm:p-6 shadow-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                Day {planDay.day} of 90
              </span>
              <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                {formatFullDate(dayDateISO)}
              </span>
              {planDay.isReview && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                  Review Day
                </span>
              )}
              {planDay.isBuffer && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  Buffer & Revision
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
                {planDay.pattern}
              </h1>
              <PatternBadge pattern={planDay.pattern} short />
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {patternMeta.whyItMatters}
            </p>
          </div>

          <ProgressRing
            value={dayStats.solved}
            max={Math.max(1, dayStats.planned || planDay.tasks.length)}
            color={patternMeta.hexColor}
            label={
              dayStats.planned > 0
                ? `${dayStats.solved}/${dayStats.planned}`
                : dayProgress.completed
                  ? 'Done'
                  : '0/1'
            }
            sublabel="solved"
          />
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="italic flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            {quote}
          </span>
          <span className="font-mono-num inline-flex items-center gap-1 text-amber-500 font-semibold">
            <Flame className="h-3.5 w-3.5" />
            {streaks.currentStreak}d streak
          </span>
        </div>
      </motion.div>

      {/* Behind-Schedule Banner */}
      {behindDays.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                {behindDays.length} {behindDays.length === 1 ? 'day' : 'days'} behind — Pick up where you left off.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Missed yesterday? Use a buffer day or chip away at one unfinished problem today.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCatchupOpen((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-semibold hover:bg-amber-500/25 transition-colors"
            >
              Catch-up list
              {catchupOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {catchupOpen && (
            <div className="mt-3 space-y-2 max-h-56 overflow-y-auto">
              {behindDays.map((bd) => (
                <div
                  key={bd.day}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Day {bd.day} ({bd.dateLabel}) • {bd.pattern}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      Remaining: {bd.unsolvedNames.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDay(bd.day);
                      setCatchupOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-semibold hover:bg-emerald-500/25 shrink-0"
                  >
                    Open Day {bd.day}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review Day Banner */}
      {planDay.isReview && (
        <div className="rounded-2xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 flex items-center gap-3">
          <RotateCcw className="h-5 w-5 text-purple-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">
              Review day: redo from a blank screen
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Lighter day—focus on clean recall without peeking at previous submissions or notes.
            </p>
          </div>
        </div>
      )}

      {/* Buffer Day Banner & Weakest Patterns */}
      {planDay.isBuffer && (
        <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 space-y-3">
          <div>
            <p className="text-sm font-semibold text-sky-600 dark:text-sky-300">
              Buffer & Revision Phase (Days 81–90)
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Catch up on any missed days, then re-solve the hardest problem of each assigned pattern from a blank screen.
            </p>
          </div>
          {planDay.bufferPatterns && planDay.bufferPatterns.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Today’s scheduled patterns:
              </span>
              {planDay.bufferPatterns.map((p) => (
                <PatternBadge key={p} pattern={p} />
              ))}
            </div>
          )}
          <div className="pt-2 border-t border-sky-500/20">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Your 3 weakest patterns (lowest confidence / most hints):
            </p>
            <div className="flex flex-wrap gap-2">
              {weakestPatterns.map((wp) => (
                <span
                  key={wp.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: wp.hexColor }}
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {wp.shortName}
                  </span>
                  <span className="font-mono-num text-slate-500">
                    ({wp.confidence}% conf)
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Weekly Check Card on every 7th day */}
      {isWeeklyCheckDay && weekSummary && <WeeklyCheckCard summary={weekSummary} />}

      {/* Optional Warm-up Mode */}
      {problemTasks.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
          <button
            type="button"
            onClick={() => setWarmupOpen((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Lightbulb className="h-4 w-4 text-amber-400 shrink-0" />
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Warm-up (10 min) — Guess the Pattern First
                </span>
                <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                  Optional & skippable
                </span>
              </div>
            </div>
            {warmupOpen ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {warmupOpen && (
            <div className="px-4 pb-4 pt-1 space-y-2.5 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Before opening LeetCode, read each problem name and guess the pattern or trigger words.
              </p>
              {problemTasks.map((t) => {
                const tp = state.tasks[t.id] ?? createDefaultTaskProgress();
                return (
                  <div key={t.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                    <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                      {t.name}
                    </span>
                    <input
                      type="text"
                      value={tp.warmupGuess}
                      onChange={(e) => updateTask(t.id, { warmupGuess: e.target.value })}
                      placeholder="Guess pattern / trigger..."
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Today's Problems */}
      {problemTasks.length > 0 && (
        <section className="space-y-3" aria-label="Today's problems">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            Problems ({problemTasks.length})
          </h2>
          {problemTasks.map((task) => (
            <ProblemCard
              key={task.id}
              task={task}
              progress={state.tasks[task.id]}
              compact={isCompact}
              disabled={dayProgress.completed}
              onUpdate={(patch) => {
                const newMilestones = updateTask(task.id, patch);
                if (newMilestones.length > 0) {
                  const m = MILESTONE_DEFS.find((d) => d.id === newMilestones[0]);
                  onToast(`Milestone unlocked: ${m?.title ?? newMilestones[0]}!`, 'success');
                }
              }}
              onToggleRevisit={() => toggleTaskRevisit(task.id)}
              onToast={onToast}
            />
          ))}
        </section>
      )}

      {/* Buffer Tasks (Days 81-90) */}
      {bufferTasks.length > 0 && (
        <section className="space-y-3" aria-label="Buffer tasks">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            Buffer & Revision Tasks
          </h2>
          {bufferTasks.map((task) => {
            const tp = state.tasks[task.id] ?? createDefaultTaskProgress();
            const done = tp.status === 'solved_alone';
            return (
              <div
                key={task.id}
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                  done
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    disabled={dayProgress.completed}
                    onClick={() =>
                      updateTask(task.id, {
                        status: done ? 'not_started' : 'solved_alone',
                      })
                    }
                    className={`h-6 w-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                    }`}
                  >
                    {done && <Check className="h-4 w-4 stroke-[2.75]" />}
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                      {task.name}
                    </p>
                    {task.suggestedPattern && (
                      <div className="mt-1">
                        <PatternBadge pattern={task.suggestedPattern} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Dynamic Redo Queue (on REDO days or Buffer days) */}
      {(redoTasks.length > 0 || planDay.isBuffer) && (
        <RedoQueueCard
          items={redoQueue}
          onToggleResolved={markRedoResolved}
          title={
            planDay.isBuffer
              ? 'Redo Queue — Clear Any Remaining Hint/Failed Problems'
              : 'Redo Queue (Today’s Review)'
          }
        />
      )}

      {/* Daily Routine Checklist */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 sm:p-5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
          Daily Routine Checklist (90–120 min)
        </h2>
        <div className="space-y-2">
          {DAILY_ROUTINE_STEPS.map((step, idx) => {
            const checked = Boolean(dayProgress.routineChecks?.[idx]);
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => toggleRoutineCheck(planDay.day, idx)}
                className={`w-full flex items-start gap-3 p-2.5 rounded-xl border text-left transition-colors ${
                  checked
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/70 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checked
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                </span>
                <div>
                  <p
                    className={`text-xs sm:text-sm font-semibold ${
                      checked
                        ? 'line-through text-slate-400'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {idx + 1}. {step.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {step.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Day Log & Complete Day */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            Day {planDay.day} Log
          </h2>
          {dayProgress.completed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-semibold">
              <Lock className="h-3.5 w-3.5" />
              Completed & Locked
            </span>
          ) : (
            <span className="text-xs text-slate-500">Auto-filled from your problems</span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
            <p className="text-xs text-slate-500">Planned</p>
            <p className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {dayStats.planned}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
            <p className="text-xs text-slate-500">Solved</p>
            <p className="font-mono-num text-lg font-bold text-emerald-500">
              {dayStats.solved}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
            <p className="text-xs text-slate-500">Needed hint</p>
            <p className="font-mono-num text-lg font-bold text-amber-500">
              {dayStats.neededHint}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
            <label htmlFor="day-minutes-override" className="block text-xs text-slate-500">
              Minutes
            </label>
            <input
              id="day-minutes-override"
              type="number"
              min={0}
              max={600}
              disabled={dayProgress.completed}
              value={dayProgress.minutesOverride ?? dayStats.minutes}
              onChange={(e) => {
                const raw = e.target.value;
                updateDayLog(planDay.day, {
                  minutesOverride: raw === '' ? undefined : Math.max(0, Number(raw) || 0),
                });
              }}
              className="w-full bg-transparent font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="day-trigger-learned"
            className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Trigger I learned today
          </label>
          <input
            id="day-trigger-learned"
            type="text"
            disabled={dayProgress.completed}
            value={dayProgress.triggerLearned}
            onChange={(e) => updateDayLog(planDay.day, { triggerLearned: e.target.value })}
            placeholder="subarray sum equals target means prefix sum plus hash map"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-60"
          />
        </div>

        {dayProgress.completed ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs sm:text-sm text-emerald-500 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              Day {planDay.day} logged ({dayStats.solved}/{dayStats.planned} solved, {dayStats.minutes} min).
            </p>
            <button
              type="button"
              onClick={() => reopenDay(planDay.day)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Unlock className="h-3.5 w-3.5" />
              Reopen Day
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleCompleteDay}
            className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm sm:text-base shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="h-5 w-5" />
            Complete Day {planDay.day}
          </button>
        )}
      </section>

      <PatternCheatSheetDrawer
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
        pattern={planDay.pattern}
      />
    </div>
  );
};
