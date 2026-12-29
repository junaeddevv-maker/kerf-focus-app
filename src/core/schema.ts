import { z } from 'zod';

export const DAY_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const HabitPeriodSchema = z.enum(['morning', 'anytime', 'evening']);
export type HabitPeriod = z.infer<typeof HabitPeriodSchema>;

export const ThemePreferenceSchema = z.enum(['system', 'light', 'dark']);
export type ThemePreference = z.infer<typeof ThemePreferenceSchema>;

export const HabitSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().trim().min(1).max(60),
  note: z.string().trim().max(90).optional(),
  period: HabitPeriodSchema,
  createdAt: z.string().regex(DAY_KEY_REGEX),
  archived: z.boolean().default(false),
  completedDates: z.array(z.string().regex(DAY_KEY_REGEX)),
});
export type Habit = z.infer<typeof HabitSchema>;

export const FocusSessionSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().trim().min(1).max(50),
  durationMinutes: z.number().int().min(1).max(180),
  completedAt: z.string().datetime(),
  dayKey: z.string().regex(DAY_KEY_REGEX),
});
export type FocusSession = z.infer<typeof FocusSessionSchema>;

export const SettingsSchema = z.object({
  theme: ThemePreferenceSchema.default('system'),
  defaultDurationMinutes: z.number().int().min(5).max(120).default(25),
  presetMinutes: z
    .array(z.number().int().min(1).max(180))
    .min(2)
    .max(6)
    .default([15, 25, 45, 60]),
  soundEnabled: z.boolean().default(false),
  dailyFocusGoalMinutes: z.number().int().min(15).max(480).default(90),
});
export type AppSettings = z.infer<typeof SettingsSchema>;

export const ActiveTimerSchema = z.object({
  status: z.enum(['idle', 'running', 'paused', 'completed']),
  label: z.string().trim().min(1).max(50),
  plannedMinutes: z.number().int().min(1).max(180),
  remainingMs: z.number().min(0),
  endsAtMs: z.number().nullable(),
});
export type ActiveTimer = z.infer<typeof ActiveTimerSchema>;

export const StoreStateSchema = z.object({
  version: z.literal(1),
  isSeededDemo: z.boolean().default(false),
  habits: z.array(HabitSchema),
  sessions: z.array(FocusSessionSchema),
  settings: SettingsSchema,
  timer: ActiveTimerSchema.optional(),
});
export type StoreState = z.infer<typeof StoreStateSchema>;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  defaultDurationMinutes: 25,
  presetMinutes: [15, 25, 45, 60],
  soundEnabled: false,
  dailyFocusGoalMinutes: 90,
};

export function createEmptyState(todayKey: string): StoreState {
  void todayKey;
  return {
    version: 1,
    isSeededDemo: false,
    habits: [],
    sessions: [],
    settings: { ...DEFAULT_SETTINGS },
    timer: {
      status: 'idle',
      label: 'Deep work',
      plannedMinutes: DEFAULT_SETTINGS.defaultDurationMinutes,
      remainingMs: DEFAULT_SETTINGS.defaultDurationMinutes * 60_000,
      endsAtMs: null,
    },
  };
}

export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}
