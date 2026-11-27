import { create } from 'zustand';
import { DEFAULT_START_DATE, getTodayISO } from '../lib/dates';
import { evaluateUnlockedMilestones, getPatternStats, isTaskSolved } from '../lib/stats';
import { AppSettings, DayProgress, ProgressState, TaskProgress } from '../types';
import { ALL_PLANNED_PROBLEMS, PLAN_DAY_MAP } from '../data/plan';

export const STORAGE_KEY = 'dsa90_v1';
export const PRE_IMPORT_BACKUP_KEY = 'dsa90_v1_backup';
const BACKUP_TTL_MS = 24 * 60 * 60 * 1000;

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  density: 'comfortable',
  startDate: DEFAULT_START_DATE,
  simulatedToday: null,
};

export function createInitialProgressState(): ProgressState {
  return {
    version: 1,
    tasks: {},
    days: {},
    settings: { ...DEFAULT_SETTINGS },
    meta: {
      lastExportAt: null,
      unlockedMilestones: [],
    },
  };
}

function loadFromStorage(): ProgressState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialProgressState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgressState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return createInitialProgressState();
    }
    return {
      version: 1,
      tasks: parsed.tasks && typeof parsed.tasks === 'object' ? parsed.tasks : {},
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {},
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      },
      meta: {
        lastExportAt: parsed.meta?.lastExportAt ?? null,
        unlockedMilestones: Array.isArray(parsed.meta?.unlockedMilestones)
          ? parsed.meta.unlockedMilestones
          : [],
      },
    };
  } catch {
    return createInitialProgressState();
  }
}

function saveToStorage(state: ProgressState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private browsing storage errors
  }
}

export function createDefaultTaskProgress(): TaskProgress {
  return {
    status: 'not_started',
    minutes: 0,
    triggerNote: '',
    notes: '',
    revisit: false,
    warmupGuess: '',
  };
}

export function createDefaultDayProgress(): DayProgress {
  return {
    routineChecks: [false, false, false, false, false],
    triggerLearned: '',
    completed: false,
  };
}

export interface CompleteDayResult {
  newMilestones: string[];
  completedPattern: string | null;
}

export interface PreImportBackup {
  savedAt: string;
  state: ProgressState;
}

export function countSolvedProblemsInState(state: ProgressState): number {
  let count = 0;
  for (const t of ALL_PLANNED_PROBLEMS) {
    if (isTaskSolved(state.tasks[t.id]?.status)) count++;
  }
  return count;
}

export function getPreImportBackupInfo(): { savedAt: string; solvedCount: number } | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(PRE_IMPORT_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PreImportBackup>;
    if (!parsed?.savedAt || !parsed?.state || parsed.state.version !== 1) return null;
    const ageMs = Date.now() - new Date(parsed.savedAt).getTime();
    if (Number.isNaN(ageMs) || ageMs > BACKUP_TTL_MS || ageMs < 0) return null;
    return {
      savedAt: parsed.savedAt,
      solvedCount: countSolvedProblemsInState(parsed.state),
    };
  } catch {
    return null;
  }
}

function savePreImportBackup(state: ProgressState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload: PreImportBackup = {
      savedAt: new Date().toISOString(),
      state,
    };
    window.localStorage.setItem(PRE_IMPORT_BACKUP_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

interface ProgressStore extends ProgressState {
  updateTask: (taskId: string, patch: Partial<TaskProgress>) => string[];
  toggleTaskRevisit: (taskId: string) => void;
  markRedoResolved: (taskId: string, resolved: boolean) => void;
  toggleRoutineCheck: (dayNumber: number, stepIndex: number) => void;
  updateDayLog: (dayNumber: number, patch: Partial<DayProgress>) => void;
  completeDay: (dayNumber: number) => CompleteDayResult;
  reopenDay: (dayNumber: number) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  exportProgress: () => string;
  importProgress: (rawJson: string) => { ok: boolean; error?: string };
  restorePreImportBackup: () => boolean;
}

function extractSnapshot(s: ProgressStore): ProgressState {
  return {
    version: s.version,
    tasks: s.tasks,
    days: s.days,
    settings: s.settings,
    meta: s.meta,
  };
}

export const useProgressStore = create<ProgressStore>((set, get) => {
  const initial = loadFromStorage();

  return {
    ...initial,

    updateTask: (taskId, patch) => {
      let newlyUnlocked: string[] = [];
      set((state) => {
        const prev = state.tasks[taskId] ?? createDefaultTaskProgress();
        const nextTask: TaskProgress = {
          ...prev,
          ...patch,
          completedAt:
            patch.status && patch.status !== 'not_started'
              ? prev.completedAt ?? new Date().toISOString()
              : patch.status === 'not_started'
                ? undefined
                : prev.completedAt,
        };
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          tasks: {
            ...state.tasks,
            [taskId]: nextTask,
          },
        };
        const todayISO = getTodayISO(nextState.settings.simulatedToday);
        const evaluated = evaluateUnlockedMilestones(nextState, todayISO);
        newlyUnlocked = evaluated.filter(
          (id) => !state.meta.unlockedMilestones.includes(id)
        );
        const finalState: ProgressState = {
          ...nextState,
          meta: {
            ...nextState.meta,
            unlockedMilestones: evaluated,
          },
        };
        saveToStorage(finalState);
        return finalState;
      });
      return newlyUnlocked;
    },

    toggleTaskRevisit: (taskId) => {
      set((state) => {
        const prev = state.tasks[taskId] ?? createDefaultTaskProgress();
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          tasks: {
            ...state.tasks,
            [taskId]: {
              ...prev,
              revisit: !prev.revisit,
            },
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
    },

    markRedoResolved: (taskId, resolved) => {
      set((state) => {
        const prev = state.tasks[taskId] ?? createDefaultTaskProgress();
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          tasks: {
            ...state.tasks,
            [taskId]: {
              ...prev,
              redoResolved: resolved,
            },
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
    },

    toggleRoutineCheck: (dayNumber, stepIndex) => {
      set((state) => {
        const prevDay = state.days[dayNumber] ?? createDefaultDayProgress();
        const checks = [...(prevDay.routineChecks ?? [false, false, false, false, false])];
        checks[stepIndex] = !checks[stepIndex];
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          days: {
            ...state.days,
            [dayNumber]: {
              ...prevDay,
              routineChecks: checks,
            },
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
    },

    updateDayLog: (dayNumber, patch) => {
      set((state) => {
        const prevDay = state.days[dayNumber] ?? createDefaultDayProgress();
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          days: {
            ...state.days,
            [dayNumber]: {
              ...prevDay,
              ...patch,
            },
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
    },

    completeDay: (dayNumber) => {
      let newMilestones: string[] = [];
      let completedPattern: string | null = null;

      set((state) => {
        const prevSnap = extractSnapshot(state);
        const prevPatternsComplete = new Set(
          getPatternStats(prevSnap)
            .filter((p) => p.isComplete)
            .map((p) => p.name)
        );

        const prevDay = state.days[dayNumber] ?? createDefaultDayProgress();
        const nextState: ProgressState = {
          ...prevSnap,
          days: {
            ...state.days,
            [dayNumber]: {
              ...prevDay,
              completed: true,
              completedAt: new Date().toISOString(),
            },
          },
        };

        const todayISO = getTodayISO(nextState.settings.simulatedToday);
        const evaluated = evaluateUnlockedMilestones(nextState, todayISO);
        newMilestones = evaluated.filter(
          (id) => !state.meta.unlockedMilestones.includes(id)
        );

        const dayMeta = PLAN_DAY_MAP[dayNumber];
        if (dayMeta) {
          const nowPatterns = getPatternStats(nextState);
          const match = nowPatterns.find(
            (p) => p.name === dayMeta.pattern && p.isComplete && !prevPatternsComplete.has(p.name)
          );
          if (match) completedPattern = match.name;
        }

        const finalState: ProgressState = {
          ...nextState,
          meta: {
            ...nextState.meta,
            unlockedMilestones: evaluated,
          },
        };
        saveToStorage(finalState);
        return finalState;
      });

      return { newMilestones, completedPattern };
    },

    reopenDay: (dayNumber) => {
      set((state) => {
        const prevDay = state.days[dayNumber] ?? createDefaultDayProgress();
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          days: {
            ...state.days,
            [dayNumber]: {
              ...prevDay,
              completed: false,
            },
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
    },

    updateSettings: (patch) => {
      set((state) => {
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          settings: {
            ...state.settings,
            ...patch,
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
    },

    exportProgress: () => {
      const nowISO = new Date().toISOString();
      set((state) => {
        const nextState: ProgressState = {
          ...extractSnapshot(state),
          meta: {
            ...state.meta,
            lastExportAt: nowISO,
          },
        };
        saveToStorage(nextState);
        return nextState;
      });
      return JSON.stringify(extractSnapshot(get()), null, 2);
    },

    importProgress: (rawJson) => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<ProgressState>;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, error: 'Invalid JSON object.' };
        }
        if (parsed.version !== 1) {
          return { ok: false, error: 'Unsupported backup version (expected version 1).' };
        }
        if (!parsed.tasks || typeof parsed.tasks !== 'object') {
          return { ok: false, error: 'Missing tasks map in backup.' };
        }
        if (!parsed.days || typeof parsed.days !== 'object') {
          return { ok: false, error: 'Missing days map in backup.' };
        }

        const nextState: ProgressState = {
          version: 1,
          tasks: parsed.tasks,
          days: parsed.days,
          settings: {
            ...DEFAULT_SETTINGS,
            ...(parsed.settings ?? {}),
          },
          meta: {
            lastExportAt: parsed.meta?.lastExportAt ?? null,
            unlockedMilestones: Array.isArray(parsed.meta?.unlockedMilestones)
              ? parsed.meta.unlockedMilestones
              : [],
          },
        };
        savePreImportBackup(extractSnapshot(get()));
        saveToStorage(nextState);
        set(nextState);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to parse JSON.',
        };
      }
    },

    restorePreImportBackup: () => {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return false;
        const raw = window.localStorage.getItem(PRE_IMPORT_BACKUP_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw) as Partial<PreImportBackup>;
        if (!parsed?.savedAt || !parsed?.state || parsed.state.version !== 1) return false;
        const ageMs = Date.now() - new Date(parsed.savedAt).getTime();
        if (Number.isNaN(ageMs) || ageMs > BACKUP_TTL_MS || ageMs < 0) return false;

        saveToStorage(parsed.state);
        set(parsed.state);
        window.localStorage.removeItem(PRE_IMPORT_BACKUP_KEY);
        return true;
      } catch {
        return false;
      }
    },
  };
});
