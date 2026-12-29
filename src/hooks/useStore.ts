import { useCallback, useEffect, useState } from 'react';
import { toDayKey } from '../core/dates';
import {
  createEmptyState,
  createId,
  type ActiveTimer,
  type AppSettings,
  type FocusSession,
  type Habit,
  type HabitPeriod,
  type StoreState,
  type ThemePreference,
} from '../core/schema';
import { createSeedState } from '../core/seed';
import { toggleHabitDate } from '../core/streaks';
import { localStorageAdapter, STORAGE_KEY, THEME_META_KEY } from '../storage/localStorage';

function applyThemeMeta(theme: ThemePreference): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) return;
  meta.setAttribute('content', theme === 'system' ? 'light dark' : theme);
}

export interface HabitDraft {
  title: string;
  note?: string;
  period: HabitPeriod;
}

export function useStore() {
  const [todayKey, setTodayKey] = useState<string>(() => toDayKey(new Date()));
  const [loadInfo] = useState(() => localStorageAdapter.load(toDayKey(new Date())));
  const [state, setState] = useState<StoreState>(loadInfo.state);
  const [storageWarning, setStorageWarning] = useState<string | null>(loadInfo.errorMessage);

  // Sync calendar date automatically if app stays open past midnight.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        setTodayKey(toDayKey(new Date()));
      }
    };
    const interval = window.setInterval(() => {
      const next = toDayKey(new Date());
      setTodayKey((prev) => (prev === next ? prev : next));
    }, 60_000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Keep <meta name="color-scheme"> synchronized with settings.theme.
  useEffect(() => {
    applyThemeMeta(state.settings.theme);
  }, [state.settings.theme]);

  // Persist atomically whenever state updates.
  useEffect(() => {
    const result = localStorageAdapter.save(state);
    if (!result.ok && result.error) {
      setStorageWarning(result.error);
    }
  }, [state]);

  // Multi-tab sync via storage event.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === THEME_META_KEY) {
        const reloaded = localStorageAdapter.load(toDayKey(new Date()));
        if (!reloaded.recoveredFromError) {
          setState(reloaded.state);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleHabit = useCallback(
    (habitId: string, dayKey = todayKey): boolean => {
      let becameDone = false;
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => {
          if (h.id !== habitId) return h;
          const updated = toggleHabitDate(h, dayKey);
          becameDone = updated.completedDates.includes(dayKey);
          return updated;
        }),
      }));
      return becameDone;
    },
    [todayKey],
  );

  const addHabit = useCallback(
    (draft: HabitDraft) => {
      const newHabit: Habit = {
        id: createId('h'),
        title: draft.title.trim(),
        note: draft.note?.trim() || undefined,
        period: draft.period,
        createdAt: todayKey,
        archived: false,
        completedDates: [],
      };
      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, newHabit],
      }));
      return newHabit;
    },
    [todayKey],
  );

  const updateHabit = useCallback((habitId: string, draft: HabitDraft) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId
          ? { ...h, title: draft.title.trim(), note: draft.note?.trim() || undefined, period: draft.period }
          : h,
      ),
    }));
  }, []);

  const deleteHabit = useCallback((habitId: string): Habit | null => {
    let removed: Habit | null = null;
    setState((prev) => {
      removed = prev.habits.find((h) => h.id === habitId) ?? null;
      return {
        ...prev,
        habits: prev.habits.filter((h) => h.id !== habitId),
      };
    });
    return removed;
  }, []);

  const restoreHabit = useCallback((habit: Habit) => {
    setState((prev) => {
      if (prev.habits.some((h) => h.id === habit.id)) return prev;
      return { ...prev, habits: [...prev.habits, habit] };
    });
  }, []);

  const recordSession = useCallback(
    (label: string, durationMinutes: number) => {
      const session: FocusSession = {
        id: createId('s'),
        label: label.trim() || 'Deep work',
        durationMinutes: Math.max(1, Math.min(180, Math.round(durationMinutes))),
        completedAt: new Date().toISOString(),
        dayKey: todayKey,
      };
      setState((prev) => ({
        ...prev,
        sessions: [session, ...prev.sessions],
      }));
      return session;
    },
    [todayKey],
  );

  const updateTimerState = useCallback((timer: ActiveTimer) => {
    setState((prev) => ({ ...prev, timer }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const clearDemoAndStartFresh = useCallback(() => {
    const empty = createEmptyState(todayKey);
    setState((prev) => ({
      ...empty,
      settings: prev.settings,
    }));
    setStorageWarning(null);
  }, [todayKey]);

  const loadSampleData = useCallback(() => {
    const seeded = createSeedState(todayKey);
    setState((prev) => ({
      ...seeded,
      settings: prev.settings,
    }));
    setStorageWarning(null);
  }, [todayKey]);

  const replaceState = useCallback((next: StoreState) => {
    setState(next);
    setStorageWarning(null);
  }, []);

  return {
    state,
    todayKey,
    storageWarning,
    dismissWarning: () => setStorageWarning(null),
    toggleHabit,
    addHabit,
    updateHabit,
    deleteHabit,
    restoreHabit,
    recordSession,
    updateTimerState,
    updateSettings,
    clearDemoAndStartFresh,
    loadSampleData,
    replaceState,
  };
}
