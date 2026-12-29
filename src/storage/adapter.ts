import type { StoreState } from '../core/schema';

export interface LoadResult {
  state: StoreState;
  recoveredFromError: boolean;
  errorMessage: string | null;
}

/**
 * Platform-agnostic persistence interface so Expo / React Native or SQLite
 * can replace localStorage without changing domain logic or UI state hooks.
 */
export interface StorageAdapter {
  load(todayKey: string): LoadResult;
  save(state: StoreState): { ok: boolean; error: string | null };
  clear(): void;
}
