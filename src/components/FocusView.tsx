import { formatTimeOfDay } from '../core/dates';
import type { ActiveTimer, FocusSession } from '../core/schema';
import { FocusRing } from './FocusRing';
import { PauseIcon, PlayIcon, ResetIcon } from './Icons';

interface FocusViewProps {
  timer: ActiveTimer;
  remainingMs: number;
  progressPercent: number;
  presets: number[];
  todaySessions: FocusSession[];
  todayGoalMinutes: number;
  onStartOrResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onFinishEarly: () => void;
  onSetDuration: (minutes: number) => void;
  onSetLabel: (label: string) => void;
}

export function FocusView({
  timer,
  remainingMs,
  progressPercent,
  presets,
  todaySessions,
  todayGoalMinutes,
  onStartOrResume,
  onPause,
  onReset,
  onFinishEarly,
  onSetDuration,
  onSetLabel,
}: FocusViewProps) {
  const isRunning = timer.status === 'running';
  const isPaused = timer.status === 'paused';
  const isCompleted = timer.status === 'completed';
  const isIdle = timer.status === 'idle';
  const todayMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <section
      id="panel-focus"
      role="tabpanel"
      aria-labelledby="tab-focus"
      className="view-stage"
    >
      <div className="section-heading">
        <div>
          <h2 className="section-title">Deep Focus</h2>
          <p className="section-subtitle">
            {todayMinutes} of {todayGoalMinutes} min logged today
          </p>
        </div>
      </div>

      <div className="card focus-hero">
        <div className="task-tag-row">
          <label htmlFor="focus-label-input" className="sr-only">
            Session intention
          </label>
          <input
            id="focus-label-input"
            type="text"
            className="task-tag-input"
            value={timer.label}
            maxLength={50}
            placeholder="What are you cutting into?"
            onChange={(e) => onSetLabel(e.target.value)}
          />
        </div>

        <FocusRing
          status={timer.status}
          remainingMs={remainingMs}
          progressPercent={progressPercent}
          plannedMinutes={timer.plannedMinutes}
        />

        <div className="preset-strip" data-dimmed={isRunning ? 'true' : 'false'}>
          {presets.slice(0, 4).map((min) => (
            <button
              key={min}
              type="button"
              className="preset-pill"
              aria-pressed={timer.plannedMinutes === min}
              onClick={() => onSetDuration(min)}
            >
              {min}m
            </button>
          ))}
        </div>

        <div className="duration-slider-wrap" data-hidden={isRunning ? 'true' : 'false'}>
          <button
            type="button"
            className="duration-step-btn"
            aria-label="Decrease duration by 5 minutes"
            onClick={() => onSetDuration(Math.max(5, timer.plannedMinutes - 5))}
          >
            −
          </button>
          <label htmlFor="duration-slider" className="sr-only">
            Custom focus duration in minutes
          </label>
          <input
            id="duration-slider"
            type="range"
            className="duration-slider"
            min={5}
            max={120}
            step={5}
            value={Math.min(120, Math.max(5, timer.plannedMinutes))}
            onChange={(e) => onSetDuration(Number(e.target.value))}
          />
          <button
            type="button"
            className="duration-step-btn"
            aria-label="Increase duration by 5 minutes"
            onClick={() => onSetDuration(Math.min(120, timer.plannedMinutes + 5))}
          >
            +
          </button>
        </div>

        <div className="timer-controls">
          {isRunning ? (
            <button type="button" className="btn-primary" onClick={onPause}>
              <PauseIcon />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              data-variant={isCompleted ? 'pine' : undefined}
              onClick={onStartOrResume}
            >
              <PlayIcon />
              <span>{isPaused ? 'Resume' : isCompleted ? 'Start again' : 'Begin focus'}</span>
            </button>
          )}

          {isPaused ? (
            <button type="button" className="btn-secondary" onClick={onFinishEarly}>
              Log
            </button>
          ) : null}

          <button
            type="button"
            className="btn-secondary"
            disabled={isIdle}
            aria-label="Reset timer"
            onClick={onReset}
          >
            <ResetIcon />
          </button>
        </div>
      </div>

      <div className="card-quiet">
        <div className="section-heading">
          <p className="eyebrow">Today&apos;s cuts</p>
          <span className="brand-date">{todaySessions.length} session{todaySessions.length === 1 ? '' : 's'}</span>
        </div>

        {todaySessions.length === 0 ? (
          <div className="empty-state">
            <p>No sessions logged yet today. Start a calm 25-minute cut whenever you are ready.</p>
          </div>
        ) : (
          <ul className="session-list">
            {todaySessions.map((session) => (
              <li key={session.id} className="session-item">
                <div>
                  <p className="session-title">{session.label}</p>
                  <p className="session-time">{formatTimeOfDay(session.completedAt)}</p>
                </div>
                <span className="session-badge">{session.durationMinutes} min</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
