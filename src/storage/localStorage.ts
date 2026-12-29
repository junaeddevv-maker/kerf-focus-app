import { createSeedState } from '../core/seed';
import { StoreStateSchema, type StoreState } from '../core/schema';
import type { LoadResult, StorageAdapter } from './adapter';

export const STORAGE_KEY = 'kerf.store.v1';
export const THEME_META_KEY = 'kerf.color-scheme';

export const localStorageAdapter: StorageAdapter = {
  load(todayKey: string): LoadResult {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedState(todayKey);
        return { state: seeded, recoveredFromError: false, errorMessage: null };
      }
      const parsed: unknown = JSON.parse(raw);
      const result = StoreStateSchema.safeParse(parsed);
      if (!result.success) {
        return {
          state: createSeedState(todayKey),
          recoveredFromError: true,
          errorMessage: 'Saved data format was invalid. Started cleanly with defaults.',
        };
      }
      return { state: result.data, recoveredFromError: false, errorMessage: null };
    } catch {
      return {
        state: createSeedState(todayKey),
        recoveredFromError: true,
        errorMessage: 'Local storage is unavailable or corrupted. Changes stay in memory.',
      };
    }
  },

  save(state: StoreState): { ok: boolean; error: string | null } {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.settings.theme === 'system') {
        window.localStorage.removeItem(THEME_META_KEY);
      } else {
        window.localStorage.setItem(THEME_META_KEY, state.settings.theme);
      }
      return { ok: true, error: null };
    } catch {
      return { ok: false, error: 'Could not save to device storage (quota or privacy mode).' };
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted modes.
    }
  },
};

export function exportStateAsJson(state: StoreState): string {
  return JSON.stringify(state, null, 2);
}

export function importStateFromJson(
  rawJson: string,
): { ok: true; state: StoreState } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const result = StoreStateSchema.safeParse(parsed);
    if (!result.success) {
      return { ok: false, error: 'This file does not match a valid Kerf v1 backup.' };
    }
    return { ok: true, state: { ...result.data, isSeededDemo: false } };
  } catch {
    return { ok: false, error: 'Invalid JSON file. Choose a Kerf backup JSON export.' };
  }
}
