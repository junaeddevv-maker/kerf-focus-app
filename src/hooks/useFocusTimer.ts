import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActiveTimer } from '../core/schema';
import {
  computeProgressPercent,
  computeRemainingMs,
  createIdleTimer,
  pauseTimer,
  resetTimer,
  setTimerDuration,
  startTimer,
} from '../core/timer';
import { playSessionChime, playWoodTick, triggerHaptic } from '../utils/audio';

interface UseFocusTimerOptions {
  initialTimer: ActiveTimer | undefined;
  defaultDurationMinutes: number;
  soundEnabled: boolean;
  onPersistTimer: (timer: ActiveTimer) => void;
  onSessionComplete: (label: string, minutes: number) => void;
}

export function useFocusTimer({
  initialTimer,
  defaultDurationMinutes,
  soundEnabled,
  onPersistTimer,
  onSessionComplete,
}: UseFocusTimerOptions) {
  const [timer, setTimer] = useState<ActiveTimer>(() => {
    if (!initialTimer) return createIdleTimer(defaultDurationMinutes);
    // Recover cleanly if a running timer finished while the app was closed.
    if (initialTimer.status === 'running' && initialTimer.endsAtMs !== null) {
      const remaining = computeRemainingMs(initialTimer, Date.now());
      if (remaining <= 0) {
        return createIdleTimer(initialTimer.plannedMinutes, initialTimer.label);
      }
      return { ...initialTimer, remainingMs: remaining };
    }
    return initialTimer;
  });

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const completedRef = useRef(false);

  const commit = useCallback(
    (next: ActiveTimer) => {
      setTimer(next);
      onPersistTimer(next);
    },
    [onPersistTimer],
  );

  // Sync ticking via rAF while running; stops cleanly when paused/idle/hidden.
  useEffect(() => {
    if (timer.status !== 'running') return;
    completedRef.current = false;

    let rafId = 0;
    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      const remaining = computeRemainingMs(timer, current);
      if (remaining <= 0 && !completedRef.current) {
        completedRef.current = true;
        const doneState: ActiveTimer = {
          ...timer,
          status: 'completed',
          remainingMs: 0,
          endsAtMs: null,
        };
        commit(doneState);
        playSessionChime(soundEnabled);
        triggerHaptic(24);
        onSessionComplete(timer.label, timer.plannedMinutes);
        return;
      }
      if (document.visibilityState === 'visible') {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        cancelAnimationFrame(rafId);
        tick();
      }
    };

    const bgInterval = window.setInterval(() => {
      const current = Date.now();
      if (computeRemainingMs(timer, current) <= 0 && !completedRef.current) {
        tick();
      }
    }, 1_000);

    rafId = window.requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(bgInterval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [timer, soundEnabled, commit, onSessionComplete]);

  // Keep document title subtle & informative during an active session.
  useEffect(() => {
    if (timer.status === 'running') {
      const rem = computeRemainingMs(timer, nowMs);
      const totalSec = Math.ceil(rem / 1000);
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      document.title = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} · Kerf`;
    } else if (timer.status === 'completed') {
      document.title = 'Session complete · Kerf';
    } else {
      document.title = 'Kerf — Daily Focus & Habit Instrument';
    }
  }, [timer, nowMs]);

  const startOrResume = useCallback(() => {
    const current = Date.now();
    setNowMs(current);
    commit(startTimer(timer, current));
    playWoodTick(soundEnabled);
    triggerHaptic(10);
  }, [timer, soundEnabled, commit]);

  const pause = useCallback(() => {
    const current = Date.now();
    setNowMs(current);
    commit(pauseTimer(timer, current));
    playWoodTick(soundEnabled);
    triggerHaptic(8);
  }, [timer, soundEnabled, commit]);

  const reset = useCallback(() => {
    const current = Date.now();
    setNowMs(current);
    commit(resetTimer(timer));
    triggerHaptic(8);
  }, [timer, commit]);

  const setDuration = useCallback(
    (minutes: number) => {
      const current = Date.now();
      setNowMs(current);
      commit(setTimerDuration(timer, minutes));
    },
    [timer, commit],
  );

  const setLabel = useCallback(
    (label: string) => {
      commit({ ...timer, label: label.slice(0, 50) });
    },
    [timer, commit],
  );

  const finishEarly = useCallback(() => {
    const current = Date.now();
    const totalMs = timer.plannedMinutes * 60_000;
    const elapsedMs = Math.max(0, totalMs - computeRemainingMs(timer, current));
    const loggedMinutes = Math.max(1, Math.round(elapsedMs / 60_000));
    commit(createIdleTimer(timer.plannedMinutes, timer.label));
    playSessionChime(soundEnabled);
    triggerHaptic(18);
    onSessionComplete(timer.label, loggedMinutes);
  }, [timer, soundEnabled, commit, onSessionComplete]);

  return {
    timer,
    remainingMs: computeRemainingMs(timer, nowMs),
    progressPercent: computeProgressPercent(timer, nowMs),
    startOrResume,
    pause,
    reset,
    setDuration,
    setLabel,
    finishEarly,
  };
}
