import type { Habit, HabitPeriod } from '../core/schema';
import { computeHabitStreak } from '../core/streaks';
import { HabitRow } from './HabitRow';
import { PlusIcon } from './Icons';

interface HabitsViewProps {
  habits: Habit[];
  todayKey: string;
  onToggle: (habitId: string) => boolean;
  onOpenNew: () => void;
  onEdit: (habit: Habit) => void;
}

const PERIODS: Array<{ id: HabitPeriod; label: string }> = [
  { id: 'morning', label: 'Morning' },
  { id: 'anytime', label: 'Anytime' },
  { id: 'evening', label: 'Evening' },
];

export function HabitsView({
  habits,
  todayKey,
  onToggle,
  onOpenNew,
  onEdit,
}: HabitsViewProps) {
  const active = habits.filter((h) => !h.archived);
  const doneCount = active.filter((h) => h.completedDates.includes(todayKey)).length;
  const ratio = active.length > 0 ? doneCount / active.length : 0;

  return (
    <section
      id="panel-habits"
      role="tabpanel"
      aria-labelledby="tab-habits"
      className="view-stage"
    >
      <div className="section-heading">
        <div>
          <h2 className="section-title">Daily Habits</h2>
          <p className="section-subtitle">
            Tap or swipe right to mark done. Swipe left to edit.
          </p>
        </div>
      </div>

      <div className="card progress-summary-card">
        <div className="progress-summary-top">
          <p className="eyebrow">Today&apos;s completion</p>
          <span className="progress-fraction">
            {doneCount} of {active.length}
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={Math.max(1, active.length)}
          aria-label="Daily habits completed"
        >
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
      </div>

      {active.length === 0 ? (
        <div className="card empty-state">
          <p>No habits yet. Start with one small daily promise you can keep even on a tired day.</p>
          <button type="button" className="btn-primary" onClick={onOpenNew}>
            <PlusIcon size={18} />
            <span>Add first habit</span>
          </button>
        </div>
      ) : (
        <>
          {PERIODS.map((period) => {
            const list = active.filter((h) => h.period === period.id);
            if (list.length === 0) return null;
            const periodDone = list.filter((h) => h.completedDates.includes(todayKey)).length;
            return (
              <div key={period.id} className="habit-group">
                <div className="habit-group-header">
                  <p className="eyebrow">{period.label}</p>
                  <span className="brand-date">
                    {periodDone}/{list.length}
                  </span>
                </div>
                <div className="habit-stack">
                  {list.map((habit, idx) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      stats={computeHabitStreak(habit, todayKey)}
                      staggerIndex={idx}
                      onToggle={onToggle}
                      onEdit={onEdit}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          <button type="button" className="add-habit-inline" onClick={onOpenNew}>
            <PlusIcon size={18} />
            <span>Add habit</span>
          </button>
        </>
      )}
    </section>
  );
}
