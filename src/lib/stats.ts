import { ALL_PLANNED_PROBLEMS, PLAN_DAYS, TOTAL_PLANNED_PROBLEMS } from '../data/plan';
import { PATTERNS } from '../data/patterns';
import {
  MilestoneDef,
  PlanDay,
  PlanTask,
  ProgressState,
  TaskProgress,
  TaskStatus,
} from '../types';
import { getPlanDatePosition, TOTAL_PLAN_DAYS } from './dates';

export function isTaskSolved(status?: TaskStatus): boolean {
  return status === 'solved_alone' || status === 'solved_with_hint' || status === 'read_solution';
}

export function isTaskNeededHint(status?: TaskStatus): boolean {
  return status === 'solved_with_hint' || status === 'read_solution' || status === 'failed';
}

export function isTaskLogged(status?: TaskStatus): boolean {
  return Boolean(status && status !== 'not_started');
}

export function isDayCountedForStreak(dayNumber: number, state: ProgressState): boolean {
  if (state.days[dayNumber]?.completed) return true;
  const planDay = PLAN_DAYS[dayNumber - 1];
  if (!planDay) return false;
  return planDay.tasks.some((t) => isTaskLogged(state.tasks[t.id]?.status));
}

export interface DayComputedStats {
  day: number;
  planned: number;
  solved: number;
  solvedAlone: number;
  neededHint: number;
  minutes: number;
  completed: boolean;
  hasAnyActivity: boolean;
}

export function getDayStats(planDay: PlanDay, state: ProgressState): DayComputedStats {
  const dp = state.days[planDay.day];
  const problemTasks = planDay.tasks.filter((t) => t.type === 'problem');

  let autoSolved = 0;
  let solvedAlone = 0;
  let autoHint = 0;
  let autoMinutes = 0;
  let hasAnyActivity = Boolean(dp?.completed || dp?.triggerLearned?.trim());

  for (const task of planDay.tasks) {
    const tp = state.tasks[task.id];
    if (!tp) continue;
    autoMinutes += tp.minutes || 0;
    if (isTaskLogged(tp.status)) {
      hasAnyActivity = true;
    }
    if (task.type === 'problem') {
      if (isTaskSolved(tp.status)) autoSolved++;
      if (tp.status === 'solved_alone') solvedAlone++;
      if (isTaskNeededHint(tp.status)) autoHint++;
    }
  }

  return {
    day: planDay.day,
    planned: dp?.plannedOverride ?? problemTasks.length,
    solved: dp?.solvedOverride ?? autoSolved,
    solvedAlone,
    neededHint: dp?.hintOverride ?? autoHint,
    minutes: dp?.minutesOverride ?? autoMinutes,
    completed: Boolean(dp?.completed),
    hasAnyActivity,
  };
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
}

export function getStreakStats(state: ProgressState, todayISO: string): StreakStats {
  const pos = getPlanDatePosition(todayISO, state.settings.startDate);

  // Longest streak across all 90 days
  let longest = 0;
  let running = 0;
  for (let d = 1; d <= TOTAL_PLAN_DAYS; d++) {
    if (isDayCountedForStreak(d, state)) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  // Current streak
  let current = 0;
  if (pos.phase === 'before') {
    current = 0;
  } else {
    const anchorDay = pos.phase === 'active' && pos.dayNumber ? pos.dayNumber : TOTAL_PLAN_DAYS;
    // If today isn't logged yet, allow streak to continue from yesterday
    let startCheck = anchorDay;
    if (!isDayCountedForStreak(anchorDay, state) && anchorDay > 1) {
      startCheck = anchorDay - 1;
    }
    for (let d = startCheck; d >= 1; d--) {
      if (isDayCountedForStreak(d, state)) {
        current++;
      } else {
        break;
      }
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

export interface WeeklyCheckSummary {
  week: number;
  startDay: number;
  endDay: number;
  planned: number;
  solved: number;
  neededHint: number;
  minutes: number;
  prevNeededHint: number | null;
  deltaHint: number | null;
  trend: 'improving' | 'worsening' | 'flat' | 'none';
}

export function getWeeklySummaries(state: ProgressState): WeeklyCheckSummary[] {
  const weeks: WeeklyCheckSummary[] = [];
  const totalWeeks = Math.ceil(TOTAL_PLAN_DAYS / 7);

  for (let w = 1; w <= totalWeeks; w++) {
    const startDay = (w - 1) * 7 + 1;
    const endDay = Math.min(w * 7, TOTAL_PLAN_DAYS);

    let planned = 0;
    let solved = 0;
    let neededHint = 0;
    let minutes = 0;

    for (let d = startDay; d <= endDay; d++) {
      const planDay = PLAN_DAYS[d - 1];
      if (!planDay) continue;
      const ds = getDayStats(planDay, state);
      planned += ds.planned;
      solved += ds.solved;
      neededHint += ds.neededHint;
      minutes += ds.minutes;
    }

    const prev = weeks.length > 0 ? weeks[weeks.length - 1] : null;
    const prevNeededHint = prev ? prev.neededHint : null;
    const deltaHint = prevNeededHint !== null ? neededHint - prevNeededHint : null;

    let trend: WeeklyCheckSummary['trend'] = 'none';
    if (deltaHint !== null) {
      if (deltaHint < 0) trend = 'improving';
      else if (deltaHint > 0) trend = 'worsening';
      else trend = 'flat';
    }

    weeks.push({
      week: w,
      startDay,
      endDay,
      planned,
      solved,
      neededHint,
      minutes,
      prevNeededHint,
      deltaHint,
      trend,
    });
  }

  return weeks;
}

export interface PatternStats {
  name: string;
  shortName: string;
  hexColor: string;
  total: number;
  solved: number;
  solvedAlone: number;
  neededHint: number;
  failed: number;
  logged: number;
  totalMinutes: number;
  avgMinutes: number;
  percentSolved: number;
  hintRate: number;
  confidence: number;
  isComplete: boolean;
}

export function getPatternStats(state: ProgressState): PatternStats[] {
  return PATTERNS.map((pat) => {
    const tasks = ALL_PLANNED_PROBLEMS.filter((t) => t.pattern === pat.name);
    const total = tasks.length;
    let solved = 0;
    let solvedAlone = 0;
    let neededHint = 0;
    let failed = 0;
    let logged = 0;
    let totalMinutes = 0;
    let timedCount = 0;

    for (const t of tasks) {
      const tp = state.tasks[t.id];
      if (!tp) continue;
      if (isTaskLogged(tp.status)) logged++;
      if (isTaskSolved(tp.status)) solved++;
      if (tp.status === 'solved_alone') solvedAlone++;
      if (isTaskNeededHint(tp.status)) neededHint++;
      if (tp.status === 'failed') failed++;
      if (tp.minutes > 0) {
        totalMinutes += tp.minutes;
        timedCount++;
      }
    }

    const percentSolved = total > 0 ? Math.round((solved / total) * 100) : 0;
    const hintRate = logged > 0 ? Math.round((neededHint / logged) * 100) : 0;
    const aloneRate = total > 0 ? (solvedAlone / total) * 100 : 0;
    const confidence = Math.round(percentSolved * 0.5 + aloneRate * 0.5);

    return {
      name: pat.name,
      shortName: pat.shortName,
      hexColor: pat.hexColor,
      total,
      solved,
      solvedAlone,
      neededHint,
      failed,
      logged,
      totalMinutes,
      avgMinutes: timedCount > 0 ? Math.round(totalMinutes / timedCount) : 0,
      percentSolved,
      hintRate,
      confidence,
      isComplete: total > 0 && solved === total,
    };
  });
}

export interface RedoItem {
  task: PlanTask;
  progress: TaskProgress;
}

export function getRedoQueue(state: ProgressState, includeResolved = false): RedoItem[] {
  const items: RedoItem[] = [];
  for (const task of ALL_PLANNED_PROBLEMS) {
    const tp = state.tasks[task.id];
    if (!tp) continue;
    if (isTaskNeededHint(tp.status)) {
      if (includeResolved || !tp.redoResolved) {
        items.push({ task, progress: tp });
      }
    }
  }
  return items;
}

export function getRevisitQueue(state: ProgressState): RedoItem[] {
  const items: RedoItem[] = [];
  for (const task of ALL_PLANNED_PROBLEMS) {
    const tp = state.tasks[task.id];
    if (tp?.revisit) {
      items.push({ task, progress: tp });
    }
  }
  return items;
}

export interface OverallStats {
  totalPlanned: number;
  totalSolved: number;
  solvedAlone: number;
  solvedWithHint: number;
  readSolution: number;
  failed: number;
  notStarted: number;
  percentComplete: number;
  totalMinutes: number;
  totalHours: number;
  completedDays: number;
  expectedSolvedByToday: number;
  paceStatus: 'ahead' | 'on_track' | 'behind';
  paceDelta: number;
  projectedFinishDate: string | null;
  fastestProblem: { name: string; minutes: number; day: number } | null;
  slowestProblem: { name: string; minutes: number; day: number } | null;
}

export function getOverallStats(state: ProgressState, todayISO: string): OverallStats {
  let totalSolved = 0;
  let solvedAlone = 0;
  let solvedWithHint = 0;
  let readSolution = 0;
  let failed = 0;
  let totalMinutes = 0;
  let fastestProblem: OverallStats['fastestProblem'] = null;
  let slowestProblem: OverallStats['slowestProblem'] = null;

  for (const task of ALL_PLANNED_PROBLEMS) {
    const tp = state.tasks[task.id];
    const status = tp?.status ?? 'not_started';
    if (isTaskSolved(status)) totalSolved++;
    if (status === 'solved_alone') solvedAlone++;
    else if (status === 'solved_with_hint') solvedWithHint++;
    else if (status === 'read_solution') readSolution++;
    else if (status === 'failed') failed++;

    if (tp && tp.minutes > 0) {
      if (isTaskSolved(status)) {
        if (!fastestProblem || tp.minutes < fastestProblem.minutes) {
          fastestProblem = { name: task.name, minutes: tp.minutes, day: task.day };
        }
        if (!slowestProblem || tp.minutes > slowestProblem.minutes) {
          slowestProblem = { name: task.name, minutes: tp.minutes, day: task.day };
        }
      }
    }
  }

  for (const day of PLAN_DAYS) {
    const ds = getDayStats(day, state);
    totalMinutes += ds.minutes;
  }

  const completedDays = PLAN_DAYS.filter((d) => state.days[d.day]?.completed).length;
  const notStarted = TOTAL_PLANNED_PROBLEMS - (solvedAlone + solvedWithHint + readSolution + failed);
  const percentComplete =
    TOTAL_PLANNED_PROBLEMS > 0 ? Math.round((totalSolved / TOTAL_PLAN_DAYS_SAFE(TOTAL_PLANNED_PROBLEMS)) * 100) : 0;

  const pos = getPlanDatePosition(todayISO, state.settings.startDate);
  let expectedSolvedByToday = 0;
  if (pos.phase === 'active' && pos.dayNumber) {
    expectedSolvedByToday = PLAN_DAYS.slice(0, pos.dayNumber).reduce(
      (sum, d) => sum + d.tasks.filter((t) => t.type === 'problem').length,
      0
    );
  } else if (pos.phase === 'after') {
    expectedSolvedByToday = TOTAL_PLANNED_PROBLEMS;
  }

  const paceDelta = totalSolved - expectedSolvedByToday;
  const paceStatus: OverallStats['paceStatus'] =
    paceDelta > 2 ? 'ahead' : paceDelta < -2 ? 'behind' : 'on_track';

  // Projected finish date based on current rate
  let projectedFinishDate: string | null = null;
  if (totalSolved > 0 && totalSolved < TOTAL_PLANNED_PROBLEMS) {
    const activeDays = Math.max(
      1,
      pos.phase === 'active' && pos.dayNumber
        ? pos.dayNumber
        : pos.phase === 'after'
          ? TOTAL_PLAN_DAYS
          : 1
    );
    const ratePerDay = totalSolved / activeDays;
    if (ratePerDay > 0) {
      const remaining = TOTAL_PLANNED_PROBLEMS - totalSolved;
      const daysNeeded = Math.ceil(remaining / ratePerDay);
      const dt = new Date(
        Number(todayISO.slice(0, 4)),
        Number(todayISO.slice(5, 7)) - 1,
        Number(todayISO.slice(8, 10))
      );
      dt.setDate(dt.getDate() + daysNeeded);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      projectedFinishDate = `${y}-${m}-${d}`;
    }
  }

  return {
    totalPlanned: TOTAL_PLANNED_PROBLEMS,
    totalSolved,
    solvedAlone,
    solvedWithHint,
    readSolution,
    failed,
    notStarted,
    percentComplete,
    totalMinutes,
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    completedDays,
    expectedSolvedByToday,
    paceStatus,
    paceDelta,
    projectedFinishDate,
    fastestProblem,
    slowestProblem,
  };
}

function TOTAL_PLAN_DAYS_SAFE(n: number): number {
  return n > 0 ? n : 1;
}

export interface BehindDayInfo {
  day: number;
  dateLabel: string;
  pattern: string;
  unsolvedCount: number;
  unsolvedNames: string[];
}

export function getBehindScheduleDays(state: ProgressState, todayISO: string): BehindDayInfo[] {
  const pos = getPlanDatePosition(todayISO, state.settings.startDate);
  if (pos.phase === 'before') return [];

  const maxPastDay = pos.phase === 'active' && pos.dayNumber ? pos.dayNumber - 1 : TOTAL_PLAN_DAYS;
  const result: BehindDayInfo[] = [];

  for (let d = 1; d <= maxPastDay; d++) {
    const planDay = PLAN_DAYS[d - 1];
    if (!planDay || planDay.isBuffer) continue;
    if (state.days[d]?.completed) continue;

    const unsolved = planDay.tasks.filter(
      (t) => t.type === 'problem' && !isTaskSolved(state.tasks[t.id]?.status)
    );
    if (unsolved.length > 0) {
      result.push({
        day: d,
        dateLabel: planDay.dateLabel,
        pattern: planDay.pattern,
        unsolvedCount: unsolved.length,
        unsolvedNames: unsolved.map((u) => u.name),
      });
    }
  }

  return result;
}

export const MILESTONE_DEFS: MilestoneDef[] = [
  { id: 'first_solve', title: 'First Blood', description: 'Solve your very first problem', icon: 'Zap' },
  { id: 'streak_3', title: '3-Day Spark', description: 'Log progress 3 days in a row', icon: 'Flame' },
  { id: 'streak_7', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: 'Flame' },
  { id: 'streak_14', title: 'Fortnight Focus', description: 'Maintain a 14-day streak', icon: 'Award' },
  { id: 'streak_30', title: 'Unstoppable 30', description: 'Maintain a 30-day streak', icon: 'Crown' },
  { id: 'first_pattern', title: 'Pattern Unlocked', description: 'Complete every problem in 1 pattern', icon: 'Layers' },
  { id: 'halfway', title: 'Halfway Summit', description: 'Reach Day 45 completed or 50% solved', icon: 'Mountain' },
  { id: 'solved_100', title: 'Century Club', description: 'Solve 100 problems', icon: 'Target' },
  { id: 'solved_200', title: 'Double Century', description: 'Solve 200 problems', icon: 'Trophy' },
  { id: 'zero_hint_day', title: 'Pure Instinct', description: 'Complete a day (3+ problems) with zero hints', icon: 'Sparkles' },
  { id: 'comeback', title: 'Bounce Back', description: 'Log a day after missing at least one day', icon: 'RotateCcw' },
  { id: 'all_18_patterns', title: 'Pattern Master', description: 'Complete all 18 DSA patterns', icon: 'Medal' },
];

export function evaluateUnlockedMilestones(state: ProgressState, todayISO: string): string[] {
  const overall = getOverallStats(state, todayISO);
  const streaks = getStreakStats(state, todayISO);
  const patternStats = getPatternStats(state);
  const unlocked = new Set<string>(state.meta.unlockedMilestones);

  if (overall.totalSolved >= 1) unlocked.add('first_solve');
  if (streaks.longestStreak >= 3) unlocked.add('streak_3');
  if (streaks.longestStreak >= 7) unlocked.add('streak_7');
  if (streaks.longestStreak >= 14) unlocked.add('streak_14');
  if (streaks.longestStreak >= 30) unlocked.add('streak_30');

  const completedPatterns = patternStats.filter((p) => p.isComplete).length;
  if (completedPatterns >= 1) unlocked.add('first_pattern');
  if (completedPatterns >= 18) unlocked.add('all_18_patterns');

  if (state.days[45]?.completed || overall.percentComplete >= 50) unlocked.add('halfway');
  if (overall.totalSolved >= 100) unlocked.add('solved_100');
  if (overall.totalSolved >= 200) unlocked.add('solved_200');

  // Zero-hint day
  for (const day of PLAN_DAYS) {
    if (day.isBuffer) continue;
    const ds = getDayStats(day, state);
    if (ds.completed && ds.planned >= 3 && ds.solved >= 3 && ds.neededHint === 0) {
      unlocked.add('zero_hint_day');
      break;
    }
  }

  // Comeback: a counted day after a gap of >=1 uncounted day following an earlier counted day
  let sawActive = false;
  let sawGap = false;
  for (let d = 1; d <= TOTAL_PLAN_DAYS; d++) {
    const active = isDayCountedForStreak(d, state);
    if (active) {
      if (sawGap) {
        unlocked.add('comeback');
        break;
      }
      sawActive = true;
    } else if (sawActive) {
      sawGap = true;
    }
  }

  return Array.from(unlocked);
}
