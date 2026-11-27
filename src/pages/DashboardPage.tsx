import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookMarked,
  Check,
  Clock,
  Crown,
  ExternalLink,
  Flame,
  Gauge,
  Layers,
  Medal,
  Mountain,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ALL_PLANNED_PROBLEMS, PLAN_DAYS } from '../data/plan';
import { PATTERNS } from '../data/patterns';
import { formatShortDate, getDateForPlanDay, getPlanDatePosition, getTodayISO } from '../lib/dates';
import {
  getDayStats,
  getOverallStats,
  getPatternStats,
  getRedoQueue,
  getRevisitQueue,
  getStreakStats,
  getWeeklySummaries,
  MILESTONE_DEFS,
} from '../lib/stats';
import { useProgressStore } from '../store/useProgressStore';
import { getLeetCodeUrl } from '../lib/leetcode';
import { PlanTask } from '../types';
import { ProgressRing } from '../components/ProgressRing';
import { PatternBadge } from '../components/PatternBadge';
import { PremiumBadge } from '../components/PremiumBadge';
import { RedoQueueCard } from '../components/RedoQueueCard';

interface DashboardPageProps {
  onOpenDay: (day: number) => void;
}

const MILESTONE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Zap,
  Flame,
  Award,
  Crown,
  Layers,
  Mountain,
  Target,
  Trophy,
  Sparkles,
  RotateCcw,
  Medal,
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ onOpenDay }) => {
  const state = useProgressStore();
  const { markRedoResolved, toggleTaskRevisit } = state;
  const todayISO = getTodayISO(state.settings.simulatedToday);
  const pos = getPlanDatePosition(todayISO, state.settings.startDate);

  const [heatmapMetric, setHeatmapMetric] = useState<'solved' | 'minutes'>('solved');
  const [notebookSearch, setNotebookSearch] = useState('');
  const [notebookPattern, setNotebookPattern] = useState('ALL');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);

  const overall = useMemo(() => getOverallStats(state, todayISO), [state, todayISO]);
  const streaks = useMemo(() => getStreakStats(state, todayISO), [state, todayISO]);
  const weeklySummaries = useMemo(() => getWeeklySummaries(state), [state]);
  const patternStats = useMemo(() => getPatternStats(state), [state]);
  const redoQueue = useMemo(() => getRedoQueue(state, true), [state]);
  const revisitQueue = useMemo(() => getRevisitQueue(state), [state]);

  const daysLeft =
    pos.phase === 'before'
      ? 90
      : pos.phase === 'active' && pos.dayNumber
        ? 90 - pos.dayNumber + 1
        : 0;

  // Daily chart data
  const dailyChartData = useMemo(() => {
    return PLAN_DAYS.map((d) => {
      const ds = getDayStats(d, state);
      return {
        day: `D${d.day}`,
        dayNum: d.day,
        solved: ds.solved,
        minutes: ds.minutes,
      };
    });
  }, [state]);

  // Weekly trend chart data (THE KEY CHART)
  const weeklyChartData = useMemo(() => {
    return weeklySummaries.map((w) => ({
      name: `W${w.week}`,
      Solved: w.solved,
      'Needed Hint': w.neededHint,
    }));
  }, [weeklySummaries]);

  const latestCompletedWeek = useMemo(() => {
    const withData = weeklySummaries.filter((w) => w.solved > 0 || w.neededHint > 0);
    return withData.length > 0 ? withData[withData.length - 1] : null;
  }, [weeklySummaries]);

  // Weakest 3 patterns
  const weakest3 = useMemo(() => {
    return [...patternStats]
      .sort((a, b) => a.confidence - b.confidence || b.hintRate - a.hintRate)
      .slice(0, 3);
  }, [patternStats]);

  // Status donut data
  const statusPieData = useMemo(() => {
    return [
      { name: 'Solved Alone', value: overall.solvedAlone, color: '#10b981' },
      { name: 'Solved w/ Hint', value: overall.solvedWithHint, color: '#f59e0b' },
      { name: 'Read Solution', value: overall.readSolution, color: '#0ea5e9' },
      { name: 'Failed', value: overall.failed, color: '#f43f5e' },
      { name: 'Not Started', value: overall.notStarted, color: '#475569' },
    ].filter((d) => d.value > 0);
  }, [overall]);

  // Trigger Notebook entries (problem trigger notes + daily triggerLearned)
  const triggerEntries = useMemo(() => {
    const entries: {
      id: string;
      title: string;
      trigger: string;
      pattern: string;
      day: number;
      kind: 'problem' | 'day';
      task?: PlanTask;
    }[] = [];

    for (const task of ALL_PLANNED_PROBLEMS) {
      const tp = state.tasks[task.id];
      if (tp?.triggerNote?.trim()) {
        entries.push({
          id: task.id,
          title: task.name,
          trigger: tp.triggerNote.trim(),
          pattern: task.pattern,
          day: task.day,
          kind: 'problem',
          task,
        });
      }
    }

    for (const d of PLAN_DAYS) {
      const dp = state.days[d.day];
      if (dp?.triggerLearned?.trim()) {
        entries.push({
          id: `day-${d.day}`,
          title: `Day ${d.day} Key Trigger`,
          trigger: dp.triggerLearned.trim(),
          pattern: d.pattern,
          day: d.day,
          kind: 'day',
        });
      }
    }

    return entries.filter((e) => {
      if (notebookPattern !== 'ALL' && e.pattern !== notebookPattern) return false;
      if (notebookSearch.trim()) {
        const q = notebookSearch.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.trigger.toLowerCase().includes(q) ||
          e.pattern.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.tasks, state.days, notebookPattern, notebookSearch]);

  const activeFlashcard =
    triggerEntries.length > 0 ? triggerEntries[flashcardIdx % triggerEntries.length] : null;

  const heatmapColor = (val: number) => {
    if (val <= 0) return 'bg-slate-200 dark:bg-slate-800/80';
    if (heatmapMetric === 'solved') {
      if (val >= 5) return 'bg-emerald-400';
      if (val >= 3) return 'bg-emerald-500';
      if (val >= 2) return 'bg-emerald-600';
      return 'bg-emerald-800';
    } else {
      if (val >= 110) return 'bg-emerald-400';
      if (val >= 75) return 'bg-emerald-500';
      if (val >= 40) return 'bg-emerald-600';
      return 'bg-emerald-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
          Grind Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Track hint-rate decay, pattern mastery, streaks, and your trigger notebook.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex items-center gap-4">
          <ProgressRing
            value={overall.totalSolved}
            max={overall.totalPlanned}
            size={76}
            label={`${overall.percentComplete}%`}
          />
          <div>
            <p className="text-xs text-slate-500">Overall Progress</p>
            <p className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-100">
              {overall.totalSolved} / {overall.totalPlanned}
            </p>
            <p className="text-xs text-slate-500">
              {overall.totalPlanned - overall.totalSolved} left • {daysLeft}d left
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Streaks</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-4">
            <div>
              <span className="font-mono-num text-2xl font-bold text-amber-500">
                {streaks.currentStreak}d
              </span>
              <span className="block text-[11px] text-slate-500">Current</span>
            </div>
            <div>
              <span className="font-mono-num text-xl font-bold text-slate-700 dark:text-slate-300">
                {streaks.longestStreak}d
              </span>
              <span className="block text-[11px] text-slate-500">Longest</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Total Grind Time</span>
            <Clock className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2">
            <p className="font-mono-num text-2xl font-bold text-sky-500">
              {overall.totalHours} hrs
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {overall.completedDays} / 90 days completed
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Pace Indicator</span>
            <Gauge className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                overall.paceStatus === 'ahead'
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : overall.paceStatus === 'on_track'
                    ? 'bg-sky-500/15 text-sky-400'
                    : 'bg-amber-500/15 text-amber-500'
              }`}
            >
              {overall.paceStatus === 'ahead'
                ? 'Ahead of schedule'
                : overall.paceStatus === 'on_track'
                  ? 'On track'
                  : 'Behind pace'}
            </span>
            <p className="text-xs text-slate-500 mt-1.5">
              Expected by today: <span className="font-mono-num font-semibold">{overall.expectedSolvedByToday}</span>
              {overall.projectedFinishDate && (
                <> • Est. finish {formatShortDate(overall.projectedFinishDate)}</>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* THE KEY CHART: Weekly Needed Hint & Solved Trend */}
      <section className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
              The Number To Watch
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Weekly “Needed Hint” vs Solved Trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              If Needed Hint trends down week by week, your pattern recognition is genuinely improving.
            </p>
          </div>

          {latestCompletedWeek && latestCompletedWeek.trend !== 'none' && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                latestCompletedWeek.trend === 'improving'
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : latestCompletedWeek.trend === 'worsening'
                    ? 'bg-amber-500/15 text-amber-500'
                    : 'bg-slate-500/15 text-slate-400'
              }`}
            >
              {latestCompletedWeek.trend === 'improving' ? (
                <>
                  <TrendingDown className="h-4 w-4" /> Improving (Week {latestCompletedWeek.week})
                </>
              ) : latestCompletedWeek.trend === 'worsening' ? (
                <>
                  <TrendingUp className="h-4 w-4" /> More hints in Week {latestCompletedWeek.week}
                </>
              ) : (
                `Flat in Week ${latestCompletedWeek.week}`
              )}
            </span>
          )}
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '12px',
                  color: '#f1f5f9',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="Needed Hint"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="Solved"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 90-Day Calendar Heatmap */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              90-Day Activity Heatmap
            </h2>
            <p className="text-xs text-slate-500">Click any square to open that day.</p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-100 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setHeatmapMetric('solved')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                heatmapMetric === 'solved'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Problems
            </button>
            <button
              type="button"
              onClick={() => setHeatmapMetric('minutes')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                heatmapMetric === 'minutes'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Minutes
            </button>
          </div>
        </div>

        <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-18 gap-1.5">
          {PLAN_DAYS.map((d) => {
            const ds = getDayStats(d, state);
            const val = heatmapMetric === 'solved' ? ds.solved : ds.minutes;
            const dateStr = formatShortDate(
              getDateForPlanDay(d.day, state.settings.startDate)
            );
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onOpenDay(d.day)}
                title={`Day ${d.day} (${dateStr}): ${ds.solved} solved, ${ds.minutes}m`}
                className={`aspect-square rounded-md ${heatmapColor(val)} hover:ring-2 hover:ring-emerald-400 transition-all flex items-center justify-center text-[10px] font-mono-num text-white/75`}
              >
                {d.day}
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Solved & Minutes + Status Breakdown Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
            Problems Solved & Minutes per Day
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} interval={9} />
                <YAxis yAxisId="left" stroke="#10b981" fontSize={11} allowDecimals={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#38bdf8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="solved"
                  name="Solved"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="minutes"
                  name="Minutes"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 flex flex-col justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Status Breakdown
          </h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={2}
                >
                  {statusPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1 text-xs">
            {overall.fastestProblem && (
              <p className="text-slate-500 dark:text-slate-400">
                Fastest:{' '}
                <span className="font-semibold text-emerald-500">
                  {overall.fastestProblem.name} ({overall.fastestProblem.minutes}m)
                </span>
              </p>
            )}
            {overall.slowestProblem && (
              <p className="text-slate-500 dark:text-slate-400">
                Slowest:{' '}
                <span className="font-semibold text-amber-500">
                  {overall.slowestProblem.name} ({overall.slowestProblem.minutes}m)
                </span>
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Pattern Mastery Bars + Radar Chart + Weakest 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Pattern Mastery & Hint Rate
          </h2>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {patternStats.map((ps) => (
              <div key={ps.name} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {ps.name}
                  </span>
                  <div className="flex items-center gap-3 font-mono-num text-slate-500">
                    <span>
                      {ps.solved}/{ps.total} ({ps.percentSolved}%)
                    </span>
                    <span className="text-amber-500">{ps.hintRate}% hint</span>
                    <span>{ps.avgMinutes}m avg</span>
                    <span className="text-emerald-500 font-semibold">{ps.confidence}% conf</span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${ps.percentSolved}%`,
                      backgroundColor: ps.hexColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
              Pattern Strength Radar
            </h2>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={patternStats}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="shortName" tick={{ fill: '#94a3b8', fontSize: 9 }} />
                  <Radar
                    name="Confidence"
                    dataKey="confidence"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.35}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '12px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
            <h3 className="text-sm font-bold text-amber-600 dark:text-amber-400">
              Weakest 3 Patterns to Revise
            </h3>
            <div className="space-y-2">
              {weakest3.map((wp) => (
                <div
                  key={wp.name}
                  className="flex items-center justify-between text-xs bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {wp.shortName}
                  </span>
                  <span className="font-mono-num text-slate-500">
                    {wp.confidence}% conf • {wp.hintRate}% hint
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Redo Queue & Needs Revisit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RedoQueueCard items={redoQueue} onToggleResolved={markRedoResolved} />

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              <h2 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                Needs Revisit Starred ({revisitQueue.length})
              </h2>
            </div>
          </div>

          {revisitQueue.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              Star any problem on the Today page to bookmark it for revisit.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {revisitQueue.map(({ task }) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {task.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onOpenDay(task.day)}
                        className="text-[11px] font-mono-num text-emerald-500 hover:underline"
                      >
                        Day {task.day}
                      </button>
                      <PatternBadge pattern={task.pattern} short />
                      {task.isPremium && <PremiumBadge />}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleTaskRevisit(task.id)}
                      className="p-1.5 rounded-lg text-amber-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                      title="Unstar"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <a
                      href={getLeetCodeUrl(task)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open on LeetCode"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Trigger Notebook & Flashcard Mode */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-emerald-500" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Trigger Notebook ({triggerEntries.length})
              </h2>
              <p className="text-xs text-slate-500">
                Every problem trigger note and daily trigger you’ve logged.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={triggerEntries.length === 0}
            onClick={() => {
              setFlashcardMode((v) => !v);
              setFlashcardRevealed(false);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              flashcardMode
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25'
            } disabled:opacity-40`}
          >
            {flashcardMode ? 'Exit Flashcard Mode' : 'Flashcard Mode'}
          </button>
        </div>

        {flashcardMode && activeFlashcard ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-50 dark:bg-slate-950/70 p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <PatternBadge pattern={activeFlashcard.pattern} />
              {activeFlashcard.task?.isPremium && <PremiumBadge />}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {activeFlashcard.title}
            </h3>
            <p className="text-xs text-slate-500">
              What words or shape tell you the pattern & tool?
            </p>

            {flashcardRevealed ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm font-medium text-emerald-600 dark:text-emerald-300">
                {activeFlashcard.trigger}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setFlashcardRevealed(true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
              >
                Reveal Trigger
              </button>
            )}

            <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
              {activeFlashcard.task && (
                <a
                  href={getLeetCodeUrl(activeFlashcard.task)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open on LeetCode"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-500 hover:border-emerald-500/40"
                >
                  LeetCode
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setFlashcardIdx((i) => (i + 1) % triggerEntries.length);
                  setFlashcardRevealed(false);
                }}
                className="px-4 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Next Card ({(flashcardIdx % triggerEntries.length) + 1}/{triggerEntries.length})
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={notebookSearch}
                  onChange={(e) => setNotebookSearch(e.target.value)}
                  placeholder="Search trigger notes..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <select
                value={notebookPattern}
                onChange={(e) => setNotebookPattern(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Patterns</option>
                {PATTERNS.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {triggerEntries.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                Add trigger notes on your problems or Day Log to build your searchable Trigger Notebook.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {triggerEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {entry.title}
                        </span>
                        {entry.task?.isPremium && <PremiumBadge />}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <PatternBadge pattern={entry.pattern} short />
                        {entry.task && (
                          <a
                            href={getLeetCodeUrl(entry.task)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open on LeetCode"
                            className="p-1 rounded-lg text-slate-400 hover:text-emerald-500"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {entry.trigger}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Milestones & Badges */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
          Milestones & Badges ({state.meta.unlockedMilestones.length}/{MILESTONE_DEFS.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {MILESTONE_DEFS.map((m) => {
            const unlocked = state.meta.unlockedMilestones.includes(m.id);
            const Icon = MILESTONE_ICONS[m.icon] ?? Award;
            return (
              <motion.div
                key={m.id}
                whileHover={{ scale: 1.02 }}
                className={`rounded-2xl border p-3.5 transition-all ${
                  unlocked
                    ? 'bg-emerald-500/10 border-emerald-500/40 shadow-sm'
                    : 'bg-slate-50/60 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 opacity-55 grayscale'
                }`}
              >
                <div
                  className={`h-8 w-8 rounded-xl flex items-center justify-center mb-2 ${
                    unlocked
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {m.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {m.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
