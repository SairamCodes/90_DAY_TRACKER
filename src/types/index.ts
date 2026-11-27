export type TaskType = 'problem' | 'redo' | 'buffer';

export type TaskStatus =
  | 'not_started'
  | 'solved_alone'
  | 'solved_with_hint'
  | 'read_solution'
  | 'failed';

export interface PlanTask {
  id: string;
  name: string;
  slug?: string;
  isPremium?: boolean;
  type: TaskType;
  day: number;
  pattern: string;
  /** For buffer revision tasks, which pattern this revision targets */
  suggestedPattern?: string;
}

export interface PlanDay {
  day: number;
  dateLabel: string;
  pattern: string;
  isReview: boolean;
  isBuffer: boolean;
  tasks: PlanTask[];
  /** Suggested patterns to revise on buffer days (Days 81-90) */
  bufferPatterns?: string[];
}

export interface PatternMeta {
  name: string;
  shortName: string;
  hexColor: string;
  whyItMatters: string;
  triggers: string[];
  hardestProblem: string;
}

export interface TaskProgress {
  status: TaskStatus;
  minutes: number;
  triggerNote: string;
  notes: string;
  revisit: boolean;
  warmupGuess: string;
  completedAt?: string;
  redoResolved?: boolean;
}

export interface DayProgress {
  routineChecks: boolean[];
  minutesOverride?: number;
  plannedOverride?: number;
  solvedOverride?: number;
  hintOverride?: number;
  triggerLearned: string;
  completed: boolean;
  completedAt?: string;
  redoCheckedIds?: string[];
}

export interface AppSettings {
  theme: 'dark' | 'light';
  density: 'comfortable' | 'compact';
  startDate: string; // YYYY-MM-DD
  simulatedToday: string | null; // YYYY-MM-DD or null
}

export interface ProgressState {
  version: 1;
  tasks: Record<string, TaskProgress>;
  days: Record<number, DayProgress>;
  settings: AppSettings;
  meta: {
    lastExportAt: string | null;
    unlockedMilestones: string[];
  };
}

export interface MilestoneDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}
