import type { ActiveTimer } from './schema';

export function createIdleTimer(plannedMinutes: number, label = 'Deep work'): ActiveTimer {
  const clamped = clampDuration(plannedMinutes);
  return {
    status: 'idle',
    label: label.trim() || 'Deep work',
    plannedMinutes: clamped,
    remainingMs: clamped * 60_000,
    endsAtMs: null,
  };
}

export function clampDuration(minutes: number): number {
  if (!Number.isFinite(minutes)) return 25;
  return Math.max(1, Math.min(180, Math.round(minutes)));
}

export function startTimer(timer: ActiveTimer, nowMs: number): ActiveTimer {
  const baseMs =
    timer.status === 'idle' || timer.status === 'completed'
      ? timer.plannedMinutes * 60_000
      : Math.max(1_000, timer.remainingMs);

  return {
    ...timer,
    status: 'running',
    remainingMs: baseMs,
    endsAtMs: nowMs + baseMs,
  };
}

export function pauseTimer(timer: ActiveTimer, nowMs: number): ActiveTimer {
  if (timer.status !== 'running') return timer;
  const remainingMs = computeRemainingMs(timer, nowMs);
  return {
    ...timer,
    status: 'paused',
    remainingMs,
    endsAtMs: null,
  };
}

export function resetTimer(timer: ActiveTimer): ActiveTimer {
  return {
    ...timer,
    status: 'idle',
    remainingMs: timer.plannedMinutes * 60_000,
    endsAtMs: null,
  };
}

export function setTimerDuration(timer: ActiveTimer, minutes: number): ActiveTimer {
  const clamped = clampDuration(minutes);
  return {
    ...timer,
    status: 'idle',
    plannedMinutes: clamped,
    remainingMs: clamped * 60_000,
    endsAtMs: null,
  };
}

export function computeRemainingMs(timer: ActiveTimer, nowMs: number): number {
  if (timer.status === 'running' && timer.endsAtMs !== null) {
    return Math.max(0, timer.endsAtMs - nowMs);
  }
  return Math.max(0, timer.remainingMs);
}

export function computeProgressPercent(timer: ActiveTimer, nowMs: number): number {
  const totalMs = Math.max(1, timer.plannedMinutes * 60_000);
  if (timer.status === 'completed') return 100;
  const remaining = computeRemainingMs(timer, nowMs);
  const pct = ((totalMs - remaining) / totalMs) * 100;
  return Math.max(0, Math.min(100, pct));
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
