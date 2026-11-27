import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Download,
  History,
  Moon,
  ShieldAlert,
  Sliders,
  Sun,
  Terminal,
  Upload,
} from 'lucide-react';
import { DEFAULT_START_DATE, getTodayISO } from '../lib/dates';
import {
  countSolvedProblemsInState,
  getPreImportBackupInfo,
  useProgressStore,
} from '../store/useProgressStore';
import { ProgressState } from '../types';

interface SettingsPageProps {
  onToast: (message: string, tone?: 'info' | 'warning' | 'success') => void;
}

interface PendingImport {
  rawJson: string;
  currentSolved: number;
  importedSolved: number;
  importedTasksCount: number;
  importedDaysCount: number;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onToast }) => {
  const state = useProgressStore();
  const { updateSettings, exportProgress, importProgress, restorePreImportBackup } = state;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [importConfirmText, setImportConfirmText] = useState('');
  const [backupTick, setBackupTick] = useState(0);

  const preImportBackup = useMemo(() => {
    void backupTick;
    return getPreImportBackupInfo();
  }, [backupTick, state.tasks, state.days]);

  const handleExport = () => {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = getTodayISO(state.settings.simulatedToday);
    a.href = url;
    a.download = `dsa90-backup-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup JSON downloaded!', 'success');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      try {
        const parsed = JSON.parse(text) as Partial<ProgressState>;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          parsed.version !== 1 ||
          !parsed.tasks ||
          typeof parsed.tasks !== 'object' ||
          !parsed.days ||
          typeof parsed.days !== 'object'
        ) {
          onToast('Invalid backup file format (expected dsa90 v1 JSON).', 'warning');
          return;
        }
        const currentSolved = countSolvedProblemsInState(state);
        const importedSolved = countSolvedProblemsInState({
          version: 1,
          tasks: parsed.tasks,
          days: parsed.days,
          settings: state.settings,
          meta: { lastExportAt: null, unlockedMilestones: [] },
        });
        setImportConfirmText('');
        setPendingImport({
          rawJson: text,
          currentSolved,
          importedSolved,
          importedTasksCount: Object.keys(parsed.tasks).length,
          importedDaysCount: Object.keys(parsed.days).length,
        });
      } catch {
        onToast('Could not parse JSON file.', 'warning');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmImport = () => {
    if (!pendingImport || importConfirmText.trim() !== 'IMPORT') return;
    const res = importProgress(pendingImport.rawJson);
    setPendingImport(null);
    setImportConfirmText('');
    setBackupTick((t) => t + 1);
    if (res.ok) {
      onToast('Backup imported! Previous data saved for 24 hours.', 'success');
    } else {
      onToast(res.error ?? 'Import failed.', 'warning');
    }
  };

  const handleRestorePrevious = () => {
    const ok = restorePreImportBackup();
    setBackupTick((t) => t + 1);
    if (ok) {
      onToast('Previous data restored from pre-import snapshot!', 'success');
    } else {
      onToast('Pre-import snapshot is no longer available.', 'warning');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
          Settings & Data Safety
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          All progress lives locally in your browser’s localStorage (<code className="font-mono text-xs">dsa90_v1</code>). Export regularly to keep a safe backup.
        </p>
      </div>

      {/* Appearance & Layout */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-emerald-500" />
          <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Appearance & Density
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2">Theme</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  state.settings.theme === 'dark'
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                <Moon className="h-4 w-4" /> Dark
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  state.settings.theme === 'light'
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-600'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                <Sun className="h-4 w-4" /> Light
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2">Card Density</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ density: 'comfortable' })}
                className={`py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  state.settings.density === 'comfortable'
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                Comfortable
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ density: 'compact' })}
                className={`py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  state.settings.density === 'compact'
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Plan Start Date */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-sky-500" />
          <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Schedule Start Date
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Default is Saturday, 28 Nov 2026. If you shift this date, all 90 day dates recalculate automatically.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={state.settings.startDate}
            onChange={(e) => {
              if (e.target.value) updateSettings({ startDate: e.target.value });
            }}
            aria-label="Plan start date"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-sm font-mono-num focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          {state.settings.startDate !== DEFAULT_START_DATE && (
            <button
              type="button"
              onClick={() => updateSettings({ startDate: DEFAULT_START_DATE })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            >
              Revert to 28 Nov 2026
            </button>
          )}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
        <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
          Export & Import Backup
        </h2>

        <p className="text-xs text-slate-500">
          Last export:{' '}
          <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-300">
            {state.meta.lastExportAt
              ? new Date(state.meta.lastExportAt).toLocaleString()
              : 'Never exported yet'}
          </span>
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            <Download className="h-4 w-4" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-colors"
          >
            <Upload className="h-4 w-4" />
            Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {preImportBackup && (
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <History className="h-3.5 w-3.5 text-sky-400" />
              Pre-import snapshot available ({preImportBackup.solvedCount} solved, saved{' '}
              {new Date(preImportBackup.savedAt).toLocaleTimeString()})
            </span>
            <button
              type="button"
              onClick={handleRestorePrevious}
              className="font-semibold text-sky-500 hover:text-sky-400 underline"
            >
              Restore previous data
            </button>
          </div>
        )}
      </section>

      {/* Protected Import Confirmation Modal */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-white dark:bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-amber-500">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <h3 id="import-dialog-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
                Confirm Backup Import
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Importing this file will replace your current progress. A snapshot of your current data will be saved automatically for 24 hours.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3">
                <p className="text-slate-500">Currently solved</p>
                <p className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {pendingImport.currentSolved}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                <p className="text-slate-500">Imported file</p>
                <p className="font-mono-num text-lg font-bold text-emerald-500 mt-0.5">
                  {pendingImport.importedSolved} solved
                </p>
                <p className="text-[11px] text-slate-500">
                  {pendingImport.importedTasksCount} tasks, {pendingImport.importedDaysCount} days
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="import-confirm-input"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Type <code className="font-mono text-amber-500">IMPORT</code> to confirm
              </label>
              <input
                id="import-confirm-input"
                type="text"
                value={importConfirmText}
                onChange={(e) => setImportConfirmText(e.target.value)}
                placeholder="IMPORT"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-mono-num focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setPendingImport(null);
                  setImportConfirmText('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importConfirmText.trim() !== 'IMPORT'}
                onClick={confirmImport}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Overwrite & Import
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Developer Options: Simulate Today */}
      <details className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5">
        <summary className="cursor-pointer flex items-center gap-2 font-bold text-sm text-slate-700 dark:text-slate-300 select-none">
          <Terminal className="h-4 w-4 text-slate-400" />
          Developer Options (Simulate Today Date)
        </summary>

        <div className="mt-4 space-y-3">
          <p className="text-xs text-slate-500">
            Override the detected local date to preview Before-Start, Review Days, Weekly Checks, Buffer Days, or Completed state.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={state.settings.simulatedToday ?? ''}
              onChange={(e) =>
                updateSettings({ simulatedToday: e.target.value || null })
              }
              aria-label="Simulate today date"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-mono-num"
            />
            {state.settings.simulatedToday && (
              <button
                type="button"
                onClick={() => updateSettings({ simulatedToday: null })}
                className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
              >
                Exit Simulation
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Before Start (27 Nov)', date: '2026-11-27' },
              { label: 'Day 1 (28 Nov)', date: '2026-11-28' },
              { label: 'Day 5 Review (2 Dec)', date: '2026-12-02' },
              { label: 'Day 7 Weekly Check (4 Dec)', date: '2026-12-04' },
              { label: 'Day 81 Buffer (16 Feb)', date: '2027-02-16' },
              { label: 'After End (26 Feb)', date: '2027-02-26' },
            ].map((preset) => (
              <button
                key={preset.date}
                type="button"
                onClick={() => updateSettings({ simulatedToday: preset.date })}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                  state.settings.simulatedToday === preset.date
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
};
