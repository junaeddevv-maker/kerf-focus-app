import { formatCountdown } from '../core/timer';
import type { ActiveTimer } from '../core/schema';

interface FocusRingProps {
  status: ActiveTimer['status'];
  remainingMs: number;
  progressPercent: number;
  plannedMinutes: number;
}

const TICKS = Array.from({ length: 60 }, (_, i) => i);

/**
 * Tactile ceramic focus dial.
 * Uses a semantic visually-hidden <progress> element for screen readers and a
 * crisp universal CSS conic-gradient + radial-gradient mask ring for zero
 * replaced-element painting quirks across Chrome, Safari, Firefox, and Android WebView.
 */
export function FocusRing({
  status,
  remainingMs,
  progressPercent,
  plannedMinutes,
}: FocusRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progressPercent * 100) / 100));
  const formattedTime = formatCountdown(remainingMs);
  const isComplete = status === 'completed';
  const isRunning = status === 'running';
  const angleDeg = (clamped / 100) * 360;

  const statusText =
    status === 'running'
      ? 'Focusing'
      : status === 'paused'
        ? 'Paused'
        : status === 'completed'
          ? 'Cut complete'
          : 'Ready';

  return (
    <div className="dial-stage" data-running={isRunning ? 'true' : 'false'}>
      <progress
        className="sr-only"
        value={clamped}
        max={100}
        aria-label="Focus session progress"
        aria-valuetext={`${statusText}, ${formattedTime} remaining of ${plannedMinutes} minutes`}
      />

      <div className="dial-halo" aria-hidden="true" />

      <svg className="dial-ticks" viewBox="0 0 264 264" aria-hidden="true">
        {TICKS.map((tick) => {
          const isMajor = tick % 5 === 0;
          const angle = (tick * 6 * Math.PI) / 180;
          const rOuter = 130;
          const rInner = isMajor ? 121 : 125;
          const x1 = 132 + rInner * Math.sin(angle);
          const y1 = 132 - rInner * Math.cos(angle);
          const x2 = 132 + rOuter * Math.sin(angle);
          const y2 = 132 - rOuter * Math.cos(angle);
          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth={isMajor ? 1.5 : 0.9}
              strokeOpacity={isMajor ? 0.34 : 0.14}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <div
        className="progress-ring-visual"
        data-complete={isComplete ? 'true' : 'false'}
        style={{ '--ring-pct': `${clamped}%` } as React.CSSProperties}
        aria-hidden="true"
      />

      {clamped > 0 && clamped < 100 ? (
        <div
          className="dial-knob-orbit"
          style={{ transform: `rotate(${angleDeg}deg)` }}
          aria-hidden="true"
        >
          <span className="dial-knob-dot" />
        </div>
      ) : null}

      <div className="dial-center" aria-hidden="true">
        <span
          className="dial-status"
          data-active={isRunning ? 'true' : 'false'}
          data-complete={isComplete ? 'true' : 'false'}
        >
          {statusText}
        </span>
        <span className="dial-time">{formattedTime}</span>
        <span className="dial-meta">{plannedMinutes} min cut</span>
      </div>
    </div>
  );
}
