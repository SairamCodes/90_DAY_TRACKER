import { beforeEach, describe, expect, it } from 'vitest';
import {
  PRE_IMPORT_BACKUP_KEY,
  STORAGE_KEY,
  countSolvedProblemsInState,
  createInitialProgressState,
  getPreImportBackupInfo,
  useProgressStore,
} from '../useProgressStore';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });
  return store;
}

describe('importProgress & pre-import backup', () => {
  beforeEach(() => {
    installMockLocalStorage();
    useProgressStore.setState(createInitialProgressState());
  });

  it('rejects invalid JSON or wrong schema version', () => {
    const res1 = useProgressStore.getState().importProgress('not-json');
    expect(res1.ok).toBe(false);

    const res2 = useProgressStore.getState().importProgress(JSON.stringify({ version: 2 }));
    expect(res2.ok).toBe(false);
  });

  it('saves a 24h pre-import snapshot and allows restoring previous data', () => {
    // Current progress: 1 solved problem (d1-0)
    useProgressStore.getState().updateTask('d1-0', { status: 'solved_alone', minutes: 12 });
    expect(countSolvedProblemsInState(useProgressStore.getState())).toBe(1);

    // Import a different backup with 2 solved problems (d2-0, d2-1)
    const incoming = createInitialProgressState();
    incoming.tasks['d2-0'] = {
      status: 'solved_alone',
      minutes: 10,
      triggerNote: '',
      notes: '',
      revisit: false,
      warmupGuess: '',
    };
    incoming.tasks['d2-1'] = {
      status: 'solved_with_hint',
      minutes: 25,
      triggerNote: '',
      notes: '',
      revisit: false,
      warmupGuess: '',
    };

    const res = useProgressStore.getState().importProgress(JSON.stringify(incoming));
    expect(res.ok).toBe(true);
    expect(countSolvedProblemsInState(useProgressStore.getState())).toBe(2);

    // Pre-import backup should exist with 1 solved problem
    const backupInfo = getPreImportBackupInfo();
    expect(backupInfo).not.toBeNull();
    expect(backupInfo?.solvedCount).toBe(1);
    expect(window.localStorage.getItem(PRE_IMPORT_BACKUP_KEY)).toBeTruthy();

    // Restore previous data
    const restored = useProgressStore.getState().restorePreImportBackup();
    expect(restored).toBe(true);
    expect(countSolvedProblemsInState(useProgressStore.getState())).toBe(1);
    expect(useProgressStore.getState().tasks['d1-0']?.status).toBe('solved_alone');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });
});
