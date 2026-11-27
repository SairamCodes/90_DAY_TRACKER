import React from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { PLAN_DAYS } from '../data/plan';
import { formatShortDate, getDateForPlanDay, getPlanDatePosition, getTodayISO } from '../lib/dates';
import { getDayStats, getWeeklySummaries } from '../lib/stats';
import { createDefaultDayProgress, useProgressStore } from '../store/useProgressStore';
import { PatternBadge } from '../components/PatternBadge';

interface TrackerPageProps {
  onOpenDay: (day: number) => void;
}

export const TrackerPage: React.FC<TrackerPageProps> = ({ onOpenDay }) => {
  const state = useProgressStore();
  const { updateDayLog } = state;
  const todayISO = getTodayISO(state.settings.simulatedToday);
  const pos = getPlanDatePosition(todayISO, state.settings.startDate);
  const weeklySummaries = getWeeklySummaries(state);

  const parseNumberOrUndefined = (val: string): number | undefined => {
    if (val.trim() === '') return undefined;
    const n = Number(val);
    return Number.isNaN(n) ? undefined : Math.max(0, n);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
          Daily Progress Tracker
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Synced automatically with your problem logs. Click any number or trigger cell to edit inline, or clear a number to revert to auto-count.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden shadow-sm">
        <div className="overflow-x-auto max-h-[75vh] overflow-y-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-3 w-16">Day</th>
                <th className="py-3 px-3 w-24">Date</th>
                <th className="py-3 px-3 w-40">Pattern</th>
                <th className="py-3 px-2 w-20 text-center">Planned</th>
                <th className="py-3 px-2 w-20 text-center">Solved</th>
                <th className="py-3 px-2 w-24 text-center">Needed hint</th>
                <th className="py-3 px-2 w-20 text-center">Minutes</th>
                <th className="py-3 px-3">Trigger I learned today</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
              {PLAN_DAYS.map((d) => {
                const ds = getDayStats(d, state);
                const dp = state.days[d.day] ?? createDefaultDayProgress();
                const dateLabel = formatShortDate(
                  getDateForPlanDay(d.day, state.settings.startDate)
                );
                const isToday = pos.phase === 'active' && pos.dayNumber === d.day;
                const isWeekEnd = d.day % 7 === 0;
                const weekSummary = isWeekEnd
                  ? weeklySummaries[Math.floor(d.day / 7) - 1]
                  : null;

                return (
                  <React.Fragment key={d.day}>
                    <tr
                      className={`transition-colors ${
                        isToday
                          ? 'bg-emerald-500/10 hover:bg-emerald-500/15'
                          : dp.completed
                            ? 'bg-emerald-500/[0.03] hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2 px-3">
                        <button
                          type="button"
                          onClick={() => onOpenDay(d.day)}
                          className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          {d.day}
                        </button>
                      </td>
                      <td className="py-2 px-3 font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {dateLabel}
                        {isToday && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-bold">
                            NOW
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3">
                        <PatternBadge pattern={d.pattern} short />
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          value={dp.plannedOverride ?? ds.planned}
                          onChange={(e) =>
                            updateDayLog(d.day, {
                              plannedOverride: parseNumberOrUndefined(e.target.value),
                            })
                          }
                          aria-label={`Day ${d.day} planned`}
                          className="w-14 text-center font-mono-num py-1 rounded-lg border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-emerald-500 bg-transparent focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          value={dp.solvedOverride ?? ds.solved}
                          onChange={(e) =>
                            updateDayLog(d.day, {
                              solvedOverride: parseNumberOrUndefined(e.target.value),
                            })
                          }
                          aria-label={`Day ${d.day} solved`}
                          className="w-14 text-center font-mono-num font-semibold text-emerald-500 py-1 rounded-lg border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-emerald-500 bg-transparent focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          value={dp.hintOverride ?? ds.neededHint}
                          onChange={(e) =>
                            updateDayLog(d.day, {
                              hintOverride: parseNumberOrUndefined(e.target.value),
                            })
                          }
                          aria-label={`Day ${d.day} needed hint`}
                          className="w-14 text-center font-mono-num font-semibold text-amber-500 py-1 rounded-lg border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-emerald-500 bg-transparent focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          value={dp.minutesOverride ?? ds.minutes}
                          onChange={(e) =>
                            updateDayLog(d.day, {
                              minutesOverride: parseNumberOrUndefined(e.target.value),
                            })
                          }
                          aria-label={`Day ${d.day} minutes`}
                          className="w-14 text-center font-mono-num py-1 rounded-lg border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-emerald-500 bg-transparent focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                        />
                      </td>
                      <td className="py-1.5 px-3">
                        <input
                          type="text"
                          value={dp.triggerLearned}
                          onChange={(e) =>
                            updateDayLog(d.day, { triggerLearned: e.target.value })
                          }
                          placeholder="One-line trigger..."
                          aria-label={`Day ${d.day} trigger learned`}
                          className="w-full px-2.5 py-1 rounded-lg border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-emerald-500 bg-transparent focus:bg-white dark:focus:bg-slate-950 text-xs sm:text-sm focus:outline-none"
                        />
                      </td>
                    </tr>

                    {weekSummary && (
                      <tr className="bg-indigo-500/10 border-y border-indigo-500/20 text-xs font-semibold">
                        <td colSpan={3} className="py-2 px-3 text-indigo-600 dark:text-indigo-300">
                          Week {weekSummary.week} Subtotal (Days {weekSummary.startDay}–{weekSummary.endDay})
                        </td>
                        <td className="py-2 px-2 text-center font-mono-num text-slate-600 dark:text-slate-300">
                          {weekSummary.planned}
                        </td>
                        <td className="py-2 px-2 text-center font-mono-num text-emerald-500">
                          {weekSummary.solved}
                        </td>
                        <td className="py-2 px-2 text-center font-mono-num text-amber-500">
                          {weekSummary.neededHint}
                        </td>
                        <td className="py-2 px-2 text-center font-mono-num text-slate-600 dark:text-slate-300">
                          {weekSummary.minutes}m
                        </td>
                        <td className="py-2 px-3">
                          {weekSummary.trend === 'improving' && (
                            <span className="inline-flex items-center gap-1 text-emerald-500">
                              <TrendingDown className="h-3.5 w-3.5" />
                              {Math.abs(weekSummary.deltaHint ?? 0)} fewer hints vs Week {weekSummary.week - 1}
                            </span>
                          )}
                          {weekSummary.trend === 'worsening' && (
                            <span className="inline-flex items-center gap-1 text-amber-500">
                              <TrendingUp className="h-3.5 w-3.5" />
                              +{weekSummary.deltaHint} more hints vs Week {weekSummary.week - 1}
                            </span>
                          )}
                          {weekSummary.trend === 'flat' && (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <Minus className="h-3.5 w-3.5" />
                              Flat hints vs Week {weekSummary.week - 1}
                            </span>
                          )}
                          {weekSummary.trend === 'none' && (
                            <span className="text-slate-400">Baseline week</span>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
