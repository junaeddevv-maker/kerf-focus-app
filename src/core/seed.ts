import { addDays, parseDayKey } from './dates';
import { DEFAULT_SETTINGS, type FocusSession, type Habit, type StoreState } from './schema';

/**
 * Generates authentic, understated sample history for first-run preview.
 * Users can clear everything in 1 tap from Settings.
 */
export function createSeedState(todayKey: string): StoreState {
  const days = (offsets: number[]): string[] =>
    offsets
      .map((offset) => addDays(todayKey, -offset))
      .sort();

  const habits: Habit[] = [
    {
      id: 'h_morning_walk',
      title: '20-min daylight walk',
      note: 'Before checking any feed',
      period: 'morning',
      createdAt: addDays(todayKey, -24),
      archived: false,
      completedDates: days([0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 14, 16, 17]),
    },
    {
      id: 'h_deep_cut',
      title: 'One uninterrupted focus block',
      note: 'Phone face down, 25+ min',
      period: 'morning',
      createdAt: addDays(todayKey, -24),
      archived: false,
      completedDates: days([0, 1, 2, 3, 5, 6, 7, 8, 9, 11, 13, 14, 15]),
    },
    {
      id: 'h_read_pages',
      title: 'Read 15 pages',
      note: 'Print book or clean PDF',
      period: 'anytime',
      createdAt: addDays(todayKey, -21),
      archived: false,
      completedDates: days([1, 2, 3, 4, 6, 7, 9, 10, 11, 13, 15, 16, 18, 19]),
    },
    {
      id: 'h_hydrate',
      title: '2L water refill',
      note: 'Keep bottle within reach',
      period: 'anytime',
      createdAt: addDays(todayKey, -20),
      archived: false,
      completedDates: days([0, 1, 2, 4, 5, 6, 7, 8, 10, 12, 14, 15, 17]),
    },
    {
      id: 'h_night_cutoff',
      title: 'Screens down 30 min pre-sleep',
      note: 'Protect tomorrow morning',
      period: 'evening',
      createdAt: addDays(todayKey, -18),
      archived: false,
      completedDates: days([1, 2, 4, 5, 7, 9, 11, 14]),
    },
  ];

  const makeSession = (
    id: string,
    daysAgo: number,
    hour: number,
    minute: number,
    label: string,
    durationMinutes: number,
  ): FocusSession => {
    const dayKey = addDays(todayKey, -daysAgo);
    const d = parseDayKey(dayKey);
    d.setHours(hour, minute, 0, 0);
    return {
      id,
      label,
      durationMinutes,
      completedAt: d.toISOString(),
      dayKey,
    };
  };

  const sessions: FocusSession[] = [
    makeSession('s_01', 0, 9, 40, 'Client outreach copy', 25),
    makeSession('s_02', 0, 11, 15, 'UI polish sprint', 45),
    makeSession('s_03', 1, 10, 5, 'Deep work', 45),
    makeSession('s_04', 1, 15, 20, 'Reading notes', 25),
    makeSession('s_05', 2, 9, 50, 'Deep work', 60),
    makeSession('s_06', 3, 14, 10, 'Skill practice', 25),
    makeSession('s_07', 4, 10, 30, 'Portfolio demo', 45),
    makeSession('s_08', 4, 16, 15, 'Planning review', 15),
    makeSession('s_09', 5, 11, 0, 'Deep work', 25),
    makeSession('s_10', 6, 9, 25, 'Writing draft', 45),
    makeSession('s_11', 8, 10, 10, 'Deep work', 45),
    makeSession('s_12', 10, 15, 45, 'Study block', 25),
    makeSession('s_13', 12, 11, 20, 'Deep work', 60),
    makeSession('s_14', 15, 9, 55, 'Skill practice', 25),
  ];

  return {
    version: 1,
    isSeededDemo: true,
    habits,
    sessions,
    settings: { ...DEFAULT_SETTINGS },
    timer: {
      status: 'idle',
      label: 'Deep work',
      plannedMinutes: 25,
      remainingMs: 25 * 60_000,
      endsAtMs: null,
    },
  };
}
