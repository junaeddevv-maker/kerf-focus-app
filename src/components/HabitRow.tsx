import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Habit } from '../core/schema';
import type { HabitStreakStats } from '../core/streaks';
import { useSwipe } from '../hooks/useSwipe';
import { CheckIcon, EditIcon } from './Icons';

interface HabitRowProps {
  habit: Habit;
  stats: HabitStreakStats;
  staggerIndex: number;
  onToggle: (habitId: string) => boolean;
  onEdit: (habit: Habit) => void;
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

export function HabitRow({
  habit,
  stats,
  staggerIndex,
  onToggle,
  onEdit,
}: HabitRowProps) {
  const [bursting, setBursting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerToggle = () => {
    const becameDone = onToggle(habit.id);
    if (becameDone) {
      setBursting(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setBursting(false), 480);
    } else {
      setBursting(false);
    }
  };

  const { offsetX, isDragging, pointerHandlers } = useSwipe(
    () => triggerToggle(),
    () => onEdit(habit),
    68,
  );

  const revealStyle: CSSProperties = {
    animationDelay: `${Math.min(staggerIndex * 45, 220)}ms`,
  };

  return (
    <div className="habit-swipe-frame habit-row-reveal" style={revealStyle}>
      <div className="habit-swipe-bg" aria-hidden="true">
        <span className="swipe-label-done">
          {stats.completedToday ? 'Undo' : 'Mark done'}
        </span>
        <span className="swipe-label-edit">Edit</span>
      </div>

      <div
        className="habit-row"
        data-done={stats.completedToday ? 'true' : 'false'}
        data-dragging={isDragging ? 'true' : 'false'}
        style={{ transform: `translate3d(${offsetX}px, 0, 0)` }}
        {...pointerHandlers}
      >
        <button
          type="button"
          className="habit-check-btn"
          data-burst={bursting ? 'true' : 'false'}
          aria-pressed={stats.completedToday}
          aria-label={
            stats.completedToday
              ? `Mark "${habit.title}" incomplete`
              : `Mark "${habit.title}" complete`
          }
          onClick={triggerToggle}
        >
          <span className="kerf-burst" aria-hidden="true">
            {BURST_ANGLES.map((angle) => (
              <span
                key={angle}
                style={{ '--angle': `${angle}deg` } as CSSProperties}
              />
            ))}
          </span>
          <span className="habit-check-circle">
            {stats.completedToday ? <CheckIcon size={14} /> : null}
          </span>
        </button>

        <button
          type="button"
          className="habit-body"
          onClick={triggerToggle}
          aria-label={`Toggle ${habit.title}`}
        >
          <p className="habit-title">{habit.title}</p>
          {habit.note ? <p className="habit-note">{habit.note}</p> : null}
        </button>

        <span
          className="habit-streak"
          data-hot={stats.current >= 3 ? 'true' : 'false'}
          data-bump={bursting ? 'true' : 'false'}
          aria-label={`${stats.current} day streak`}
        >
          {stats.current}d
        </span>

        <button
          type="button"
          className="habit-edit-btn"
          aria-label={`Edit "${habit.title}"`}
          onClick={() => onEdit(habit)}
        >
          <EditIcon size={15} />
        </button>
      </div>
    </div>
  );
}
