import { describe, expect, it } from 'vitest';
import { ALL_PLANNED_PROBLEMS, PER_PATTERN_COUNTS, PLAN_DAYS, TOTAL_PLANNED_PROBLEMS } from '../../data/plan';
import {
  DEFAULT_START_DATE,
  diffDaysISO,
  formatShortDate,
  getDateForPlanDay,
  getPlanDatePosition,
} from '../dates';
import { getDayStats, getStreakStats, getWeeklySummaries } from '../stats';
import { createInitialProgressState } from '../../store/useProgressStore';

describe('date mapping', () => {
  it('maps Day 1 to 2026-11-28 and Day 90 to 2027-02-25', () => {
    expect(getDateForPlanDay(1, DEFAULT_START_DATE)).toBe('2026-11-28');
    expect(getDateForPlanDay(90, DEFAULT_START_DATE)).toBe('2027-02-25');
    expect(formatShortDate(getDateForPlanDay(1, DEFAULT_START_DATE))).toBe('28 Nov');
    expect(formatShortDate(getDateForPlanDay(90, DEFAULT_START_DATE))).toBe('25 Feb');
  });

  it('computes plan phase before, active, and after', () => {
    const before = getPlanDatePosition('2026-11-27', DEFAULT_START_DATE);
    expect(before.phase).toBe('before');
    expect(before.daysUntilStart).toBe(1);
    expect(before.dayNumber).toBeNull();

    const day7 = getPlanDatePosition('2026-12-04', DEFAULT_START_DATE);
    expect(day7.phase).toBe('active');
    expect(day7.dayNumber).toBe(7);

    const after = getPlanDatePosition('2027-02-26', DEFAULT_START_DATE);
    expect(after.phase).toBe('after');
    expect(after.daysSinceEnd).toBe(1);
  });

  it('computes calendar day differences cleanly', () => {
    expect(diffDaysISO('2026-11-28', '2027-02-25')).toBe(89);
  });
});

describe('plan data integrity', () => {
  it('has 90 days with buffer days 81-90 and corrected problem spellings', () => {
    expect(PLAN_DAYS).toHaveLength(90);
    expect(PLAN_DAYS.filter((d) => d.isBuffer)).toHaveLength(10);
    expect(TOTAL_PLANNED_PROBLEMS).toBeGreaterThan(300);

    const names = ALL_PLANNED_PROBLEMS.map((t) => t.name);
    expect(names).toContain('Product of Array Except Self');
    expect(names).toContain('Subtree of Another Tree');
    expect(names).not.toContain('Product ofArray Except Self');
    expect(names).not.toContain('Subtree ofAnother Tree');

    const sumPerPattern = Object.values(PER_PATTERN_COUNTS).reduce((a, b) => a + b, 0);
    expect(sumPerPattern).toBe(TOTAL_PLANNED_PROBLEMS);
  });
});

describe('streak logic', () => {
  it('counts current and longest streaks from logged tasks or completed days', () => {
    const state = createInitialProgressState();
    // Log Day 1, Day 2, Day 3; skip Day 4; log Day 5
    state.tasks['d1-0'] = {
      status: 'solved_alone',
      minutes: 15,
      triggerNote: '',
      notes: '',
      revisit: false,
      warmupGuess: '',
    };
    state.days[2] = { routineChecks: [true, true, true, true, true], triggerLearned: '', completed: true };
    state.tasks['d3-1'] = {
      status: 'solved_with_hint',
      minutes: 25,
      triggerNote: '',
      notes: '',
      revisit: false,
      warmupGuess: '',
    };
    state.tasks['d5-1'] = {
      status: 'solved_alone',
      minutes: 30,
      triggerNote: '',
      notes: '',
      revisit: false,
      warmupGuess: '',
    };

    // On Day 5 (2026-12-02), current streak is 1, longest is 3
    const onDay5 = getStreakStats(state, '2026-12-02');
    expect(onDay5.currentStreak).toBe(1);
    expect(onDay5.longestStreak).toBe(3);

    // On Day 6 (2026-12-03) before logging Day 6, yesterday (Day 5) keeps current streak = 1
    const onDay6 = getStreakStats(state, '2026-12-03');
    expect(onDay6.currentStreak).toBe(1);

    // On Day 7 (2026-12-04) with Day 6 unlogged, current streak resets to 0
    const onDay7 = getStreakStats(state, '2026-12-04');
    expect(onDay7.currentStreak).toBe(0);
  });
});

describe('weekly aggregation and day stats', () => {
  it('aggregates solved and neededHint per week and computes improving/worsening trend', () => {
    const state = createInitialProgressState();

    // Week 1 (Day 1): 2 solved_with_hint, 1 solved_alone -> solved=3, neededHint=2
    state.tasks['d1-0'] = { status: 'solved_alone', minutes: 10, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };
    state.tasks['d1-1'] = { status: 'solved_with_hint', minutes: 25, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };
    state.tasks['d1-2'] = { status: 'read_solution', minutes: 40, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };

    // Week 2 (Day 8): 3 solved_alone, 1 solved_with_hint -> solved=4, neededHint=1 (improving vs Week 1!)
    state.tasks['d8-0'] = { status: 'solved_alone', minutes: 15, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };
    state.tasks['d8-1'] = { status: 'solved_alone', minutes: 15, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };
    state.tasks['d8-2'] = { status: 'solved_alone', minutes: 15, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };
    state.tasks['d8-3'] = { status: 'solved_with_hint', minutes: 25, triggerNote: '', notes: '', revisit: false, warmupGuess: '' };

    const day1Stats = getDayStats(PLAN_DAYS[0], state);
    expect(day1Stats.solved).toBe(3);
    expect(day1Stats.neededHint).toBe(2);
    expect(day1Stats.minutes).toBe(75);

    const weeks = getWeeklySummaries(state);
    expect(weeks[0].solved).toBe(3);
    expect(weeks[0].neededHint).toBe(2);
    expect(weeks[0].trend).toBe('none');

    expect(weeks[1].solved).toBe(4);
    expect(weeks[1].neededHint).toBe(1);
    expect(weeks[1].deltaHint).toBe(-1);
    expect(weeks[1].trend).toBe('improving');
  });
});
