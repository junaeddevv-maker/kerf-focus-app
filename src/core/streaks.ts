import { addDays, diffDays, getLastNDays } from './dates';
import type { FocusSession, Habit } from './schema';

export interface HabitStreakStats {
  current: number;
  longest: number;
  last7Rate: number; // 0..1
  completedToday: boolean;
}

/**
 * Computes forgiving streaks: if today isn't checked off yet, yesterday's active chain still counts.
 */
export function computeHabitStreak(habit: Habit, todayKey: string): HabitStreakStats {
  const set = new Set(habit.completedDates);
  const completedToday = set.has(todayKey);

  // Current streak
  let current = 0;
  let cursor = completedToday ? todayKey : addDays(todayKey, -1);
  while (set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest streak
  const sorted = Array.from(set).sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of sorted) {
    if (prev !== null && diffDays(prev, key) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = key;
  }

  // 7-day rolling completion rate
  const last7 = getLastNDays(todayKey, 7);
  let hits = 0;
  for (const key of last7) {
    if (set.has(key)) hits += 1;
  }

  return {
    current,
    longest,
    last7Rate: last7.length > 0 ? hits / last7.length : 0,
    completedToday,
  };
}

export interface HeatmapDay {
  dayKey: string;
  habitsDone: number;
  habitsTotal: number;
  focusMinutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/**
 * Builds an N-day consistency heatmap combining completed habits and deep-work minutes.
 */
export function buildHeatmap(
  habits: Habit[],
  sessions: FocusSession[],
  todayKey: string,
  daysCount = 84,
): HeatmapDay[] {
  const activeHabits = habits.filter((h) => !h.archived);
  const habitSets = activeHabits.map((h) => new Set(h.completedDates));

  const focusByDay = new Map<string, number>();
  for (const s of sessions) {
    focusByDay.set(s.dayKey, (focusByDay.get(s.dayKey) ?? 0) + s.durationMinutes);
  }

  const keys = getLastNDays(todayKey, daysCount);
  return keys.map((dayKey) => {
    let habitsDone = 0;
    for (const set of habitSets) {
      if (set.has(dayKey)) habitsDone += 1;
    }
    const habitsTotal = activeHabits.length;
    const focusMinutes = focusByDay.get(dayKey) ?? 0;

    // Weighted consistency score (0..1) so focus-only days also earn credit.
    const habitRatio = habitsTotal > 0 ? habitsDone / habitsTotal : 0;
    const focusRatio = Math.min(1, focusMinutes / 60);
    const score = habitsTotal > 0 ? habitRatio * 0.65 + focusRatio * 0.35 : focusRatio;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (habitsDone === 0 && focusMinutes === 0) level = 0;
    else if (score < 0.3) level = 1;
    else if (score < 0.58) level = 2;
    else if (score < 0.85) level = 3;
    else level = 4;

    return { dayKey, habitsDone, habitsTotal, focusMinutes, level };
  });
}

export interface RhythmSummary {
  weekFocusMinutes: number;
  todayFocusMinutes: number;
  totalSessionsThisWeek: number;
  weeklyHabitRate: number; // 0..100 integer
  bestActiveStreak: number;
  dailyFocusBars: Array<{ dayKey: string; minutes: number }>;
}

export function computeRhythmSummary(
  habits: Habit[],
  sessions: FocusSession[],
  todayKey: string,
): RhythmSummary {
  const activeHabits = habits.filter((h) => !h.archived);
  const last7 = getLastNDays(todayKey, 7);
  const last7Set = new Set(last7);

  const byDay = new Map<string, number>();
  let totalSessionsThisWeek = 0;
  for (const s of sessions) {
    if (last7Set.has(s.dayKey)) {
      byDay.set(s.dayKey, (byDay.get(s.dayKey) ?? 0) + s.durationMinutes);
      totalSessionsThisWeek += 1;
    }
  }

  let weekFocusMinutes = 0;
  const dailyFocusBars = last7.map((dayKey) => {
    const minutes = byDay.get(dayKey) ?? 0;
    weekFocusMinutes += minutes;
    return { dayKey, minutes };
  });

  const todayFocusMinutes = byDay.get(todayKey) ?? 0;

  let totalPossible = activeHabits.length * last7.length;
  let totalCompleted = 0;
  let bestActiveStreak = 0;
  for (const habit of activeHabits) {
    const stats = computeHabitStreak(habit, todayKey);
    if (stats.current > bestActiveStreak) bestActiveStreak = stats.current;
    const set = new Set(habit.completedDates);
    for (const dayKey of last7) {
      if (set.has(dayKey)) totalCompleted += 1;
    }
  }

  const weeklyHabitRate =
    totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  return {
    weekFocusMinutes,
    todayFocusMinutes,
    totalSessionsThisWeek,
    weeklyHabitRate,
    bestActiveStreak,
    dailyFocusBars,
  };
}

export function toggleHabitDate(habit: Habit, dayKey: string): Habit {
  const exists = habit.completedDates.includes(dayKey);
  const completedDates = exists
    ? habit.completedDates.filter((d) => d !== dayKey)
    : [...habit.completedDates, dayKey].sort();
  return { ...habit, completedDates };
}
