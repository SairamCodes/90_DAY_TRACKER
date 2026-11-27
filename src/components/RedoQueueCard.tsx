import React from 'react';
import { Check, ExternalLink, RotateCcw } from 'lucide-react';
import { RedoItem } from '../lib/stats';
import { getLeetCodeUrl } from '../lib/leetcode';
import { PatternBadge } from './PatternBadge';
import { PremiumBadge } from './PremiumBadge';

interface RedoQueueCardProps {
  items: RedoItem[];
  onToggleResolved: (taskId: string, resolved: boolean) => void;
  title?: string;
}

export const RedoQueueCard: React.FC<RedoQueueCardProps> = ({
  items,
  onToggleResolved,
  title = 'Dynamic Redo Queue',
}) => {
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <RotateCcw className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100">
              {title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Auto-populated from problems marked Needed Hint, Read Solution, or Failed. Re-solve from a blank screen.
            </p>
          </div>
        </div>
        <span className="font-mono-num text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500 shrink-0">
          {items.filter((i) => !i.progress.redoResolved).length} pending
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-amber-500/30 p-4 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Your Redo Queue is empty—either you solved everything alone so far, or you haven’t logged any hint/failed problems yet!
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {items.map(({ task, progress }) => {
            const resolved = Boolean(progress.redoResolved);
            return (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                  resolved
                    ? 'bg-emerald-500/5 border-emerald-500/30 opacity-75'
                    : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleResolved(task.id, !resolved)}
                    aria-label={`Mark ${task.name} re-solved`}
                    className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      resolved
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                    }`}
                  >
                    {resolved && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        resolved
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-[11px] font-mono-num text-slate-500">
                        Day {task.day}
                      </span>
                      <PatternBadge pattern={task.pattern} short />
                      {task.isPremium && <PremiumBadge />}
                    </div>
                  </div>
                </div>

                <a
                  href={getLeetCodeUrl(task)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  title="Open on LeetCode"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
