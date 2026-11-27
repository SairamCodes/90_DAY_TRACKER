import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Filter, RotateCcw, Search } from 'lucide-react';
import { PLAN_DAYS } from '../data/plan';
import { BUFFER_PATTERN_META, getPatternMeta, PATTERNS } from '../data/patterns';
import { formatShortDate, getDateForPlanDay, getPlanDatePosition, getTodayISO } from '../lib/dates';
import { getLeetCodeUrl } from '../lib/leetcode';
import { getDayStats } from '../lib/stats';
import { useProgressStore } from '../store/useProgressStore';
import { PatternBadge } from '../components/PatternBadge';
import { PremiumBadge } from '../components/PremiumBadge';
import { PlanDay } from '../types';

interface PlanPageProps {
  onOpenDay: (day: number) => void;
}

type StatusFilter = 'all' | 'not_started' | 'partial' | 'done';

export const PlanPage: React.FC<PlanPageProps> = ({ onOpenDay }) => {
  const state = useProgressStore();
  const todayISO = getTodayISO(state.settings.simulatedToday);
  const pos = getPlanDatePosition(todayISO, state.settings.startDate);

  const [patternFilter, setPatternFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [reviewOnly, setReviewOnly] = useState(false);
  const [search, setSearch] = useState('');

  const allPatternNames = useMemo(
    () => [...PATTERNS.map((p) => p.name), BUFFER_PATTERN_META.name],
    []
  );

  const getDayTileState = (d: PlanDay) => {
    const ds = getDayStats(d, state);
    const totalCount = ds.planned || d.tasks.length;
    const isToday = pos.phase === 'active' && pos.dayNumber === d.day;
    const isPast =
      (pos.phase === 'active' && pos.dayNumber !== null && d.day < pos.dayNumber) ||
      pos.phase === 'after';

    let bucket: 'done' | 'partial' | 'not_started' = 'not_started';
    if (ds.completed || (ds.planned > 0 && ds.solved >= ds.planned)) {
      bucket = 'done';
    } else if (ds.hasAnyActivity || ds.solved > 0) {
      bucket = 'partial';
    }

    const visualState =
      bucket === 'done'
        ? 'done'
        : isToday
          ? 'today'
          : bucket === 'partial'
            ? 'partial'
            : isPast
              ? 'missed'
              : 'upcoming';

    const pct = totalCount > 0 ? Math.min(100, Math.round((ds.solved / totalCount) * 100)) : ds.completed ? 100 : 0;

    return { ds, bucket, visualState, pct, isToday };
  };

  const searchQuery = search.trim().toLowerCase();

  const filteredDays = useMemo(() => {
    return PLAN_DAYS.filter((d) => {
      if (patternFilter !== 'ALL' && d.pattern !== patternFilter) return false;
      if (reviewOnly && !d.isReview) return false;

      if (statusFilter !== 'all') {
        const { bucket } = getDayTileState(d);
        if (bucket !== statusFilter) return false;
      }

      if (searchQuery) {
        const matchesProblem = d.tasks.some((t) => t.name.toLowerCase().includes(searchQuery));
        const matchesPattern = d.pattern.toLowerCase().includes(searchQuery);
        if (!matchesProblem && !matchesPattern) return false;
      }

      return true;
    });
  }, [patternFilter, reviewOnly, statusFilter, searchQuery, state, pos]);

  // Group filtered days by pattern in plan order
  const groupedByPattern = useMemo(() => {
    const groups: { pattern: string; days: PlanDay[] }[] = [];
    const map = new Map<string, PlanDay[]>();

    for (const d of filteredDays) {
      let arr = map.get(d.pattern);
      if (!arr) {
        arr = [];
        map.set(d.pattern, arr);
        groups.push({ pattern: d.pattern, days: arr });
      }
      arr.push(d);
    }
    return groups;
  }, [filteredDays]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
          90-Day Pattern Plan
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Click any day to open it in Today view. Filter by pattern, status, or search any problem.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative sm:col-span-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem name..."
              aria-label="Search problem name"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
            <select
              value={patternFilter}
              onChange={(e) => setPatternFilter(e.target.value)}
              aria-label="Filter by pattern"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">All 18 Patterns + Buffer</option>
              {allPatternNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter by status"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All statuses</option>
              <option value="not_started">Not started</option>
              <option value="partial">Partial</option>
              <option value="done">Done</option>
            </select>

            <button
              type="button"
              onClick={() => setReviewOnly((v) => !v)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold shrink-0 transition-colors flex items-center gap-1.5 ${
                reviewOnly
                  ? 'bg-purple-500/20 border-purple-500/50 text-purple-400'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Review
            </button>
          </div>
        </div>
      </div>

      {/* Grouped Timeline / Grid */}
      {groupedByPattern.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          No days match those filters. Try clearing your search or status filter.
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByPattern.map(({ pattern, days }) => {
            const meta = getPatternMeta(pattern);
            return (
              <section key={pattern} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: meta.hexColor }}
                    />
                    <h2 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                      {pattern}
                    </h2>
                    <span className="text-xs font-mono-num text-slate-500">
                      ({days.length} {days.length === 1 ? 'day' : 'days'})
                    </span>
                  </div>
                  <PatternBadge pattern={pattern} short />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {days.map((d) => {
                    const { ds, visualState, pct, isToday } = getDayTileState(d);
                    const dateLabel = formatShortDate(
                      getDateForPlanDay(d.day, state.settings.startDate)
                    );
                    const matchingProblems = searchQuery
                      ? d.tasks.filter((t) => t.name.toLowerCase().includes(searchQuery))
                      : [];

                    return (
                      <div
                        key={d.day}
                        role="button"
                        tabIndex={0}
                        onClick={() => onOpenDay(d.day)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onOpenDay(d.day);
                          }
                        }}
                        className={`text-left rounded-2xl border p-4 transition-all hover:scale-[1.01] cursor-pointer ${
                          isToday
                            ? 'bg-emerald-500/10 border-emerald-500/60 ring-1 ring-emerald-500/30'
                            : visualState === 'done'
                              ? 'bg-white dark:bg-slate-900/90 border-emerald-500/30'
                              : visualState === 'missed'
                                ? 'bg-white dark:bg-slate-900/50 border-rose-500/25'
                                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                              Day {d.day}
                            </span>
                            <span className="text-xs text-slate-500">{dateLabel}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {d.isReview && (
                              <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-400 text-[10px] font-semibold">
                                Review
                              </span>
                            )}
                            {visualState === 'done' && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            )}
                            {isToday && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-bold">
                                TODAY
                              </span>
                            )}
                            {visualState === 'missed' && (
                              <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-400 text-[10px] font-semibold">
                                Missed
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {d.tasks.map((t) => t.name).join(' · ')}
                        </p>

                        {matchingProblems.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {matchingProblems.map((mp) => (
                              <a
                                key={mp.id}
                                href={getLeetCodeUrl(mp)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                title="Open on LeetCode"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 text-[11px] font-medium transition-colors"
                              >
                                <span>{mp.name}</span>
                                {mp.isPremium && <PremiumBadge />}
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        )}

                        <div className="mt-3 flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: meta.hexColor,
                              }}
                            />
                          </div>
                          <span className="font-mono-num text-[11px] text-slate-500">
                            {ds.planned > 0 ? `${ds.solved}/${ds.planned}` : ds.completed ? 'Done' : 'Buffer'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
