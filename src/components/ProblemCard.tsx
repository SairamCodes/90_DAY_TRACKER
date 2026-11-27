import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react';
import { PlanTask, TaskProgress, TaskStatus } from '../types';
import { createDefaultTaskProgress } from '../store/useProgressStore';
import { getLeetCodeUrl } from '../lib/leetcode';
import { PremiumBadge } from './PremiumBadge';

interface ProblemCardProps {
  task: PlanTask;
  progress?: TaskProgress;
  compact?: boolean;
  disabled?: boolean;
  onUpdate: (patch: Partial<TaskProgress>) => void;
  onToggleRevisit: () => void;
  onToast?: (message: string, tone?: 'info' | 'warning' | 'success') => void;
}

const STATUS_OPTIONS: {
  value: TaskStatus;
  label: string;
  shortLabel: string;
  activeClass: string;
}[] = [
  {
    value: 'solved_alone',
    label: 'Solved alone',
    shortLabel: 'Alone',
    activeClass:
      'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/50 ring-1 ring-emerald-500/30',
  },
  {
    value: 'solved_with_hint',
    label: 'Solved with hint',
    shortLabel: 'Hint',
    activeClass:
      'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/50 ring-1 ring-amber-500/30',
  },
  {
    value: 'read_solution',
    label: 'Read solution',
    shortLabel: 'Read Sol',
    activeClass:
      'bg-sky-500/20 text-sky-600 dark:text-sky-300 border-sky-500/50 ring-1 ring-sky-500/30',
  },
  {
    value: 'failed',
    label: 'Failed / Skipped',
    shortLabel: 'Failed',
    activeClass:
      'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/50 ring-1 ring-rose-500/30',
  },
];

export const ProblemCard: React.FC<ProblemCardProps> = ({
  task,
  progress,
  compact = false,
  disabled = false,
  onUpdate,
  onToggleRevisit,
  onToast,
}) => {
  const tp = progress ?? createDefaultTaskProgress();
  const [notesOpen, setNotesOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(() => (tp.minutes || 0) * 60);
  const warned25Ref = useRef(tp.minutes >= 25);
  const warned40Ref = useRef(tp.minutes >= 40);

  // Sync when switching days or external import resets minutes
  useEffect(() => {
    if (!running) {
      setElapsedSec((tp.minutes || 0) * 60);
      warned25Ref.current = (tp.minutes || 0) >= 25;
      warned40Ref.current = (tp.minutes || 0) >= 40;
    }
  }, [task.id, tp.minutes, running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        const mins = Math.floor(next / 60);

        if (mins >= 25 && !warned25Ref.current) {
          warned25Ref.current = true;
          onToast?.(
            `25 min on "${task.name}": Stuck rule — take a HINT only (topic or key observation).`,
            'warning'
          );
        }
        if (mins >= 40 && !warned40Ref.current) {
          warned40Ref.current = true;
          onToast?.(
            `40 min on "${task.name}": Stuck rule — read the solution, close it, and rewrite it yourself.`,
            'warning'
          );
        }

        if (next % 60 === 0) {
          onUpdate({ minutes: mins });
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, task.name, onToast, onUpdate]);

  const handleToggleTimer = () => {
    if (running) {
      const mins = Math.max(1, Math.round(elapsedSec / 60));
      onUpdate({ minutes: mins });
      setRunning(false);
    } else {
      setRunning(true);
    }
  };

  const handleResetTimer = () => {
    setRunning(false);
    setElapsedSec(0);
    warned25Ref.current = false;
    warned40Ref.current = false;
    onUpdate({ minutes: 0 });
  };

  const displayMins = Math.floor(elapsedSec / 60);
  const displaySecs = elapsedSec % 60;
  const formattedTimer = `${String(displayMins).padStart(2, '0')}:${String(displaySecs).padStart(2, '0')}`;
  const isOver40 = displayMins >= 40;
  const isOver25 = displayMins >= 25 && !isOver40;

  const isSolvedAlone = tp.status === 'solved_alone';
  const isSolvedAny =
    tp.status === 'solved_alone' ||
    tp.status === 'solved_with_hint' ||
    tp.status === 'read_solution';

  const leetcodeUrl = getLeetCodeUrl(task);

  return (
    <div
      className={`rounded-2xl border transition-all ${
        isSolvedAny
          ? 'bg-white dark:bg-slate-900/90 border-emerald-500/30 shadow-sm'
          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      } ${compact ? 'p-3.5' : 'p-4 sm:p-5'}`}
    >
      {/* Top row: Quick check + Title + Actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onUpdate({ status: isSolvedAlone ? 'not_started' : 'solved_alone' })
            }
            aria-label={`Mark ${task.name} as solved alone`}
            className={`mt-0.5 h-6 w-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
              isSolvedAlone
                ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-transparent'
            } disabled:opacity-50`}
          >
            <Check className="h-4 w-4 stroke-[2.75]" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-snug">
                {task.name}
              </h3>
              {task.isPremium && <PremiumBadge />}
            </div>
            {tp.warmupGuess.trim() && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Warm-up guess:{' '}
                <span className="font-medium text-indigo-500 dark:text-indigo-400">
                  {tp.warmupGuess}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleRevisit}
            aria-label={tp.revisit ? 'Remove from revisit list' : 'Mark needs revisit'}
            title="Needs revisit"
            className={`p-2 rounded-xl border transition-colors ${
              tp.revisit
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`h-4 w-4 ${tp.revisit ? 'fill-amber-400' : ''}`} />
          </button>

          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-colors"
            title="Open on LeetCode"
          >
            <span className="hidden sm:inline">LeetCode</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Status selector buttons */}
      <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STATUS_OPTIONS.map((opt) => {
          const active = tp.status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() =>
                onUpdate({ status: active ? 'not_started' : opt.value })
              }
              className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all text-center ${
                active
                  ? opt.activeClass
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              } disabled:opacity-50`}
            >
              <span className="sm:hidden">{opt.shortLabel}</span>
              <span className="hidden sm:inline">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Stopwatch + Stuck Rule */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 px-3 py-2">
        <div className="flex items-center gap-2.5">
          <Clock
            className={`h-4 w-4 ${
              isOver40
                ? 'text-rose-500 animate-pulse'
                : isOver25
                  ? 'text-amber-500 animate-pulse'
                  : running
                    ? 'text-emerald-500'
                    : 'text-slate-400'
            }`}
          />
          <span
            className={`font-mono-num text-sm font-semibold ${
              isOver40
                ? 'text-rose-500'
                : isOver25
                  ? 'text-amber-500'
                  : 'text-slate-800 dark:text-slate-200'
            }`}
          >
            {formattedTimer}
          </span>

          {isOver40 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-500 text-[11px] font-semibold">
              <AlertTriangle className="h-3 w-3" />
              40m Solution Rule
            </span>
          )}
          {isOver25 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 text-[11px] font-semibold">
              <AlertTriangle className="h-3 w-3" />
              25m Hint Rule
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={handleToggleTimer}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              running
                ? 'bg-amber-500/20 text-amber-500 hover:bg-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
            } disabled:opacity-50`}
          >
            {running ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Start
              </>
            )}
          </button>

          {!running && (
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={300}
                disabled={disabled}
                value={tp.minutes || ''}
                placeholder="min"
                onChange={(e) => {
                  const val = Math.max(0, Math.min(300, Number(e.target.value) || 0));
                  onUpdate({ minutes: val });
                }}
                aria-label={`Minutes spent on ${task.name}`}
                className="w-14 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-mono-num text-center text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              {elapsedSec > 0 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={handleResetTimer}
                  title="Reset timer"
                  aria-label="Reset timer"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* One-line Trigger Note + Collapsible Notes */}
      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={tp.triggerNote}
          onChange={(e) => onUpdate({ triggerNote: e.target.value })}
          placeholder="Trigger note: what words or shape told you the tool?"
          aria-label={`Trigger note for ${task.name}`}
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-xs sm:text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
        <button
          type="button"
          onClick={() => setNotesOpen((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-expanded={notesOpen}
        >
          Notes
          {notesOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {notesOpen && (
        <div className="mt-2">
          <textarea
            rows={2}
            value={tp.notes}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            placeholder="Edge cases, complexity, or what tripped you up..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-xs sm:text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      )}
    </div>
  );
};
