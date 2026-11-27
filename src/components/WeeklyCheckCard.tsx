import React from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { WeeklyCheckSummary } from '../lib/stats';

interface WeeklyCheckCardProps {
  summary: WeeklyCheckSummary;
}

export const WeeklyCheckCard: React.FC<WeeklyCheckCardProps> = ({ summary }) => {
  const { week, startDay, endDay, solved, neededHint, prevNeededHint, deltaHint, trend } = summary;

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 via-slate-900/5 to-emerald-500/10 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
            Weekly Check • Week {week} (Days {startDay}–{endDay})
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            Pattern Recognition Checkpoint
          </h3>
        </div>

        {trend !== 'none' && (
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
              trend === 'improving'
                ? 'bg-emerald-500/15 text-emerald-500'
                : trend === 'worsening'
                  ? 'bg-amber-500/15 text-amber-500'
                  : 'bg-slate-500/15 text-slate-400'
            }`}
          >
            {trend === 'improving' && <TrendingDown className="h-4 w-4" />}
            {trend === 'worsening' && <TrendingUp className="h-4 w-4" />}
            {trend === 'flat' && <Minus className="h-4 w-4" />}
            {trend === 'improving' && `${Math.abs(deltaHint ?? 0)} fewer hints vs Week ${week - 1}`}
            {trend === 'worsening' && `+${deltaHint} more hints vs Week ${week - 1}`}
            {trend === 'flat' && `Same hints as Week ${week - 1}`}
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Solved this week</p>
          <p className="font-mono-num text-xl font-bold text-emerald-500 mt-0.5">{solved}</p>
        </div>
        <div className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Needed hint</p>
          <p className="font-mono-num text-xl font-bold text-amber-500 mt-0.5">{neededHint}</p>
        </div>
        <div className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Prev week hints</p>
          <p className="font-mono-num text-xl font-bold text-slate-700 dark:text-slate-300 mt-0.5">
            {prevNeededHint !== null ? prevNeededHint : '—'}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic">
        “If Needed hint is going down week by week, your pattern recognition is improving. That is the number to watch, not the total solved.”
      </p>
    </div>
  );
};
