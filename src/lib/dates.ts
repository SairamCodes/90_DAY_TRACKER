export const DEFAULT_START_DATE = '2026-11-28';
export const TOTAL_PLAN_DAYS = 90;

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Parse a YYYY-MM-DD string into a local Date at midnight (no UTC shift). */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

/** Format a local Date into YYYY-MM-DD. */
export function formatLocalISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Return today's local YYYY-MM-DD, or the simulated override if provided. */
export function getTodayISO(simulatedToday?: string | null): string {
  if (simulatedToday && /^\d{4}-\d{2}-\d{2}$/.test(simulatedToday)) {
    return simulatedToday;
  }
  return formatLocalISO(new Date());
}

/** Add `days` calendar days to an ISO date string in local time. */
export function addDaysISO(iso: string, days: number): string {
  const dt = parseLocalDate(iso);
  dt.setDate(dt.getDate() + days);
  return formatLocalISO(dt);
}

/** Return whole calendar day difference (toISO - fromISO). */
export function diffDaysISO(fromISO: string, toISO: string): number {
  const a = parseLocalDate(fromISO);
  const b = parseLocalDate(toISO);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

/** Compute the YYYY-MM-DD date for Day N (1..90) given startDateISO. */
export function getDateForPlanDay(day: number, startDateISO: string = DEFAULT_START_DATE): string {
  return addDaysISO(startDateISO, day - 1);
}

/** Format YYYY-MM-DD as "28 Nov". */
export function formatShortDate(iso: string): string {
  const dt = parseLocalDate(iso);
  return `${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}`;
}

/** Format YYYY-MM-DD as "Sat, 28 Nov 2026". */
export function formatFullDate(iso: string): string {
  const dt = parseLocalDate(iso);
  return `${SHORT_WEEKDAYS[dt.getDay()]}, ${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

export interface PlanDatePosition {
  phase: 'before' | 'active' | 'after';
  dayNumber: number | null;
  daysUntilStart: number;
  daysSinceEnd: number;
  endDateISO: string;
}

/** Determine where todayISO falls relative to the 90-day plan starting at startDateISO. */
export function getPlanDatePosition(
  todayISO: string,
  startDateISO: string = DEFAULT_START_DATE
): PlanDatePosition {
  const endDateISO = getDateForPlanDay(TOTAL_PLAN_DAYS, startDateISO);
  const offset = diffDaysISO(startDateISO, todayISO);

  if (offset < 0) {
    return {
      phase: 'before',
      dayNumber: null,
      daysUntilStart: Math.abs(offset),
      daysSinceEnd: 0,
      endDateISO,
    };
  }

  if (offset >= TOTAL_PLAN_DAYS) {
    return {
      phase: 'after',
      dayNumber: null,
      daysUntilStart: 0,
      daysSinceEnd: offset - (TOTAL_PLAN_DAYS - 1),
      endDateISO,
    };
  }

  return {
    phase: 'active',
    dayNumber: offset + 1,
    daysUntilStart: 0,
    daysSinceEnd: 0,
    endDateISO,
  };
}
