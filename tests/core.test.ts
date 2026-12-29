import { describe, expect, it } from 'vitest';
import { addDays, diffDays, getLastNDays } from '../src/core/dates';
import { StoreStateSchema, type Habit } from '../src/core/schema';
import { createSeedState } from '../src/core/seed';
import {
  buildHeatmap,
  computeHabitStreak,
  computeRhythmSummary,
  toggleHabitDate,
} from '../src/core/streaks';
import {
  computeProgressPercent,
  computeRemainingMs,
  createIdleTimer,
  formatCountdown,
  pauseTimer,
  resetTimer,
  setTimerDuration,
  startTimer,
} from '../src/core/timer';

describe('dates', () => {
  it('handles month and year boundaries locally without UTC drift', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-12-25', '2026-12-29')).toBe(4);
    expect(getLastNDays('2026-12-29', 3)).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
    ]);
  });
});

describe('timer state machine', () => {
  it('runs accurately against wall-clock timestamps and handles pause/resume/reset', () => {
    const idle = createIdleTimer(25, 'Write copy');
    expect(idle.remainingMs).toBe(25 * 60_000);
    expect(formatCountdown(idle.remainingMs)).toBe('25:00');

    const started = startTimer(idle, 1_000);
    expect(started.status).toBe('running');
    expect(computeRemainingMs(started, 1_000 + 600_000)).toBe(15 * 60_000);
    expect(computeProgressPercent(started, 1_000 + 600_000)).toBeCloseTo(40, 2);

    const paused = pauseTimer(started, 1_000 + 600_000);
    expect(paused.status).toBe('paused');
    expect(paused.remainingMs).toBe(15 * 60_000);
    expect(computeRemainingMs(paused, 1_000 + 999_999)).toBe(15 * 60_000);

    const resumed = startTimer(paused, 2_000_000);
    expect(computeRemainingMs(resumed, 2_000_000 + 900_000)).toBe(0);

    const reset = resetTimer(resumed);
    expect(reset.status).toBe('idle');
    expect(reset.remainingMs).toBe(25 * 60_000);

    const custom = setTimerDuration(idle, 45);
    expect(custom.plannedMinutes).toBe(45);
    expect(setTimerDuration(idle, 999).plannedMinutes).toBe(180);
    expect(setTimerDuration(idle, 0).plannedMinutes).toBe(1);
  });
});

describe('streaks & heatmap', () => {
  it('keeps active streak alive before today is checked off', () => {
    const habit: Habit = {
      id: 'h1',
      title: 'Walk',
      period: 'morning',
      createdAt: '2026-12-01',
      archived: false,
      completedDates: ['2026-12-26', '2026-12-27', '2026-12-28'],
    };
    const stats = computeHabitStreak(habit, '2026-12-29');
    expect(stats.completedToday).toBe(false);
    expect(stats.current).toBe(3);
    expect(stats.longest).toBe(3);

    const toggled = toggleHabitDate(habit, '2026-12-29');
    const updated = computeHabitStreak(toggled, '2026-12-29');
    expect(updated.completedToday).toBe(true);
    expect(updated.current).toBe(4);
    expect(updated.longest).toBe(4);
  });

  it('builds 84-day heatmap and computes 7-day rhythm summary', () => {
    const seed = createSeedState('2026-12-29');
    const map = buildHeatmap(seed.habits, seed.sessions, '2026-12-29', 84);
    expect(map).toHaveLength(84);
    expect(map[83]?.dayKey).toBe('2026-12-29');
    expect(map[83]?.focusMinutes).toBe(70);

    const summary = computeRhythmSummary(seed.habits, seed.sessions, '2026-12-29');
    expect(summary.todayFocusMinutes).toBe(70);
    expect(summary.dailyFocusBars).toHaveLength(7);
    expect(summary.weeklyHabitRate).toBeGreaterThan(0);
    expect(summary.weeklyHabitRate).toBeLessThanOrEqual(100);
  });
});

describe('schema validation', () => {
  it('validates seed state and rejects corrupt payloads', () => {
    const seed = createSeedState('2026-12-29');
    expect(StoreStateSchema.safeParse(seed).success).toBe(true);
    expect(StoreStateSchema.safeParse({ version: 2 }).success).toBe(false);
    expect(StoreStateSchema.safeParse({ version: 1, habits: 'bad' }).success).toBe(false);
  });
});
