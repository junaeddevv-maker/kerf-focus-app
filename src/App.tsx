import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav, type TabId } from './components/BottomNav';
import { FocusView } from './components/FocusView';
import { HabitSheet } from './components/HabitSheet';
import { HabitsView } from './components/HabitsView';
import { PlusIcon, SettingsIcon } from './components/Icons';
import { RhythmView } from './components/RhythmView';
import { SettingsSheet } from './components/SettingsSheet';
import { formatEditorialDate } from './core/dates';
import type { Habit } from './core/schema';
import { useFocusTimer } from './hooks/useFocusTimer';
import { useStore, type HabitDraft } from './hooks/useStore';
import { playWoodTick, triggerHaptic } from './utils/audio';

const TAB_ORDER: TabId[] = ['focus', 'habits', 'rhythm'];

interface ToastState {
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export function App() {
  const {
    state,
    todayKey,
    storageWarning,
    dismissWarning,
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
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabId>('focus');
  const [enterDirection, setEnterDirection] = useState<number>(1);
  const [habitSheetOpen, setHabitSheetOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, undo?: { label: string; action: () => void }) => {
      setToast({
        message,
        undoLabel: undo?.label,
        onUndo: undo?.action,
      });
      if (toastTimeoutRef.current !== null) window.clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = window.setTimeout(() => setToast(null), 4000);
    },
    [],
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (toastTimeoutRef.current !== null) window.clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const handleSessionComplete = useCallback(
    (label: string, minutes: number) => {
      recordSession(label, minutes);
      showToast(`Logged ${minutes} min — "${label || 'Deep work'}".`);
    },
    [recordSession, showToast],
  );

  const focusTimer = useFocusTimer({
    initialTimer: state.timer,
    defaultDurationMinutes: state.settings.defaultDurationMinutes,
    soundEnabled: state.settings.soundEnabled,
    onPersistTimer: updateTimerState,
    onSessionComplete: handleSessionComplete,
  });

  const handleTabSelect = (next: TabId) => {
    if (next === activeTab) return;
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(next);
    setEnterDirection(nextIdx > prevIdx ? 1 : -1);
    setActiveTab(next);
    triggerHaptic(6);
  };

  const handleToggleHabit = useCallback(
    (habitId: string): boolean => {
      const becameDone = toggleHabit(habitId);
      if (becameDone) {
        playWoodTick(state.settings.soundEnabled);
        triggerHaptic(12);
      }
      return becameDone;
    },
    [toggleHabit, state.settings.soundEnabled],
  );

  const handleSaveHabit = (draft: HabitDraft, habitId?: string) => {
    if (habitId) {
      updateHabit(habitId, draft);
      showToast(`Updated "${draft.title}".`);
    } else {
      addHabit(draft);
      showToast(`Added "${draft.title}".`);
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    const removed = deleteHabit(habitId);
    if (removed) {
      showToast(`Removed "${removed.title}".`, {
        label: 'Undo',
        action: () => {
          restoreHabit(removed);
          setToast(null);
        },
      });
    }
  };

  const todaySessions = useMemo(
    () => state.sessions.filter((s) => s.dayKey === todayKey),
    [state.sessions, todayKey],
  );

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-group">
          <h1 className="brand-wordmark">
            kerf<span className="dot">.</span>
          </h1>
          <span className="brand-date">{formatEditorialDate(todayKey)}</span>
        </div>

        <div className="top-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Add new habit"
            onClick={() => {
              setEditingHabit(null);
              setHabitSheetOpen(true);
            }}
          >
            <PlusIcon size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Open settings"
            onClick={() => setSettingsOpen(true)}
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      {!isOnline ? (
        <div className="offline-banner" role="status">
          <span className="offline-dot" aria-hidden="true" />
          <span>Offline mode — everything saves locally on your device.</span>
        </div>
      ) : null}

      {storageWarning ? (
        <div className="demo-chip" role="alert">
          <span>{storageWarning}</span>
          <button type="button" className="demo-chip-action" onClick={dismissWarning}>
            Dismiss
          </button>
        </div>
      ) : null}

      {state.isSeededDemo ? (
        <div className="demo-chip" role="status">
          <span>Sample history loaded for preview.</span>
          <button
            type="button"
            className="demo-chip-action"
            onClick={() => {
              clearDemoAndStartFresh();
              showToast('Cleared sample data. Clean slate.');
            }}
          >
            Start fresh
          </button>
        </div>
      ) : null}

      <main
        key={activeTab}
        style={{ '--enter-x': `${enterDirection * 14}px` } as React.CSSProperties}
      >
        {activeTab === 'focus' && (
          <FocusView
            timer={focusTimer.timer}
            remainingMs={focusTimer.remainingMs}
            progressPercent={focusTimer.progressPercent}
            presets={state.settings.presetMinutes}
            todaySessions={todaySessions}
            todayGoalMinutes={state.settings.dailyFocusGoalMinutes}
            onStartOrResume={focusTimer.startOrResume}
            onPause={focusTimer.pause}
            onReset={focusTimer.reset}
            onFinishEarly={focusTimer.finishEarly}
            onSetDuration={focusTimer.setDuration}
            onSetLabel={focusTimer.setLabel}
          />
        )}

        {activeTab === 'habits' && (
          <HabitsView
            habits={state.habits}
            todayKey={todayKey}
            onToggle={handleToggleHabit}
            onOpenNew={() => {
              setEditingHabit(null);
              setHabitSheetOpen(true);
            }}
            onEdit={(habit) => {
              setEditingHabit(habit);
              setHabitSheetOpen(true);
            }}
          />
        )}

        {activeTab === 'rhythm' && (
          <RhythmView
            habits={state.habits}
            sessions={state.sessions}
            todayKey={todayKey}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelect={handleTabSelect} />

      <HabitSheet
        open={habitSheetOpen}
        editingHabit={editingHabit}
        onClose={() => setHabitSheetOpen(false)}
        onSave={handleSaveHabit}
        onDelete={handleDeleteHabit}
      />

      <SettingsSheet
        open={settingsOpen}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onImportState={replaceState}
        onClearData={clearDemoAndStartFresh}
        onLoadDemo={loadSampleData}
        onNotify={(msg) => showToast(msg)}
      />

      {toast ? (
        <div className="toast-wrap">
          <div className="toast" role="status" aria-live="polite">
            <span>{toast.message}</span>
            {toast.undoLabel && toast.onUndo ? (
              <button type="button" className="toast-action" onClick={toast.onUndo}>
                {toast.undoLabel}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
