import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Download,
  Flame,
  ListChecks,
  Moon,
  Settings,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import { diffDaysISO, getTodayISO } from './lib/dates';
import { getOverallStats, getStreakStats } from './lib/stats';
import { useProgressStore } from './store/useProgressStore';
import { TodayPage } from './pages/TodayPage';
import { PlanPage } from './pages/PlanPage';
import { TrackerPage } from './pages/TrackerPage';
import { DashboardPage } from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';

type TabKey = 'today' | 'plan' | 'tracker' | 'dashboard' | 'settings';

interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'warning' | 'success';
}

const NAV_ITEMS: { key: TabKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { key: 'today', label: 'Today', icon: CheckCircle2 },
  { key: 'plan', label: 'Plan', icon: CalendarDays },
  { key: 'tracker', label: 'Tracker', icon: Table2 },
  { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const state = useProgressStore();
  const { updateSettings } = state;

  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  const todayISO = getTodayISO(state.settings.simulatedToday);
  const streaks = useMemo(() => getStreakStats(state, todayISO), [state, todayISO]);
  const overall = useMemo(() => getOverallStats(state, todayISO), [state, todayISO]);

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const addToast = useCallback(
    (message: string, tone: 'info' | 'warning' | 'success' = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const handleOpenDay = (day: number) => {
    setSelectedDay(day);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Backup nudge if >= 3 problems solved and no export in 7 days
  const showBackupNudge = useMemo(() => {
    if (nudgeDismissed || overall.totalSolved < 3) return false;
    if (!state.meta.lastExportAt) return true;
    const lastExportISO = state.meta.lastExportAt.slice(0, 10);
    return diffDaysISO(lastExportISO, todayISO) >= 7;
  }, [nudgeDismissed, overall.totalSolved, state.meta.lastExportAt, todayISO]);

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-[#090e1a] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0b1120] p-4 justify-between z-30">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-500">
              <ListChecks className="h-5 w-5" />
            </div>
            <div>
              <p className="font-extrabold text-base tracking-tight leading-none">
                DSA 90
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Pattern Tracker</p>
            </div>
          </div>

          <nav className="space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 p-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-500">Progress</p>
              <p className="font-mono-num text-sm font-bold">
                {overall.totalSolved}/{overall.totalPlanned}
              </p>
            </div>
            <div className="flex items-center gap-1 text-amber-500 font-mono-num text-sm font-bold">
              <Flame className="h-4 w-4" />
              {streaks.currentStreak}d
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSettings({
                theme: state.settings.theme === 'dark' ? 'light' : 'dark',
              })
            }
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span>{state.settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            {state.settings.theme === 'dark' ? (
              <Moon className="h-4 w-4 text-slate-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-white/85 dark:bg-[#0b1120]/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-500">
            <ListChecks className="h-4 w-4" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">DSA 90</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500 font-mono-num text-xs font-bold">
            <Flame className="h-3.5 w-3.5" />
            {streaks.currentStreak}d
          </span>
          <button
            type="button"
            onClick={() =>
              updateSettings({
                theme: state.settings.theme === 'dark' ? 'light' : 'dark',
              })
            }
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500"
          >
            {state.settings.theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-24 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
          {state.settings.simulatedToday && (
            <div className="rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-sky-500">
                Simulated Today Active: {state.settings.simulatedToday}
              </span>
              <button
                type="button"
                onClick={() => updateSettings({ simulatedToday: null })}
                className="underline text-sky-400 font-semibold"
              >
                Reset to real date
              </button>
            </div>
          )}

          {showBackupNudge && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300">
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  Progress is stored only on this device. Back up your JSON in Settings!
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="font-bold underline text-amber-500"
                >
                  Backup
                </button>
                <button
                  type="button"
                  onClick={() => setNudgeDismissed(true)}
                  aria-label="Dismiss backup reminder"
                  className="text-slate-400 hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'today' && (
            <TodayPage
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              onToast={addToast}
            />
          )}
          {activeTab === 'plan' && <PlanPage onOpenDay={handleOpenDay} />}
          {activeTab === 'tracker' && <TrackerPage onOpenDay={handleOpenDay} />}
          {activeTab === 'dashboard' && <DashboardPage onOpenDay={handleOpenDay} />}
          {activeTab === 'settings' && <SettingsPage onToast={addToast} />}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                active
                  ? 'text-emerald-500 bg-emerald-500/10'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Container */}
      <div className="fixed bottom-20 md:bottom-5 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-xl text-xs sm:text-sm font-medium backdrop-blur-md ${
                t.tone === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
                  : t.tone === 'warning'
                    ? 'bg-amber-950/90 border-amber-500/40 text-amber-200'
                    : 'bg-slate-900/95 border-slate-700 text-slate-100'
              }`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
