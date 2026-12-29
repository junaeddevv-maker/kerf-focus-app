import { useMemo } from 'react';
import { formatShortWeekday } from '../core/dates';
import type { FocusSession, Habit } from '../core/schema';
import {
  buildHeatmap,
  computeHabitStreak,
  computeRhythmSummary,
} from '../core/streaks';
import { Heatmap } from './Heatmap';

interface RhythmViewProps {
  habits: Habit[];
  sessions: FocusSession[];
  todayKey: string;
}

export function RhythmView({ habits, sessions, todayKey }: RhythmViewProps) {
  const heatmapDays = useMemo(
    () => buildHeatmap(habits, sessions, todayKey, 84),
    [habits, sessions, todayKey],
  );
  const summary = useMemo(
    () => computeRhythmSummary(habits, sessions, todayKey),
    [habits, sessions, todayKey],
  );

  const activeHabits = habits.filter((h) => !h.archived);
  const maxBarMinutes = Math.max(
    30,
    ...summary.dailyFocusBars.map((b) => b.minutes),
  );

  const weekHours = (summary.weekFocusMinutes / 60).toFixed(1);

  return (
    <section
      id="panel-rhythm"
      role="tabpanel"
      aria-labelledby="tab-rhythm"
      className="view-stage"
    >
      <div className="section-heading">
        <div>
          <h2 className="section-title">Weekly Rhythm</h2>
          <p className="section-subtitle">
            Steady marks matter more than perfect streaks.
          </p>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi-tile">
          <span className="kpi-value">{weekHours}h</span>
          <span className="kpi-label">7-day focus</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-value">{summary.weeklyHabitRate}%</span>
          <span className="kpi-label">Consistency</span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-value">{summary.bestActiveStreak}d</span>
          <span className="kpi-label">Top streak</span>
        </div>
      </div>

      <Heatmap days={heatmapDays} todayKey={todayKey} />

      <div className="card">
        <div className="section-heading">
          <p className="eyebrow">Focus minutes · last 7 days</p>
          <span className="brand-date">
            {summary.totalSessionsThisWeek} session
            {summary.totalSessionsThisWeek === 1 ? '' : 's'}
          </span>
        </div>

        <div className="bar-chart" role="img" aria-label="Focus minutes over the last 7 days">
          {summary.dailyFocusBars.map((bar) => {
            const isToday = bar.dayKey === todayKey;
            const scale = bar.minutes > 0 ? Math.max(0.08, bar.minutes / maxBarMinutes) : 0;
            return (
              <div key={bar.dayKey} className="bar-col">
                <span className="bar-min">{bar.minutes > 0 ? bar.minutes : ''}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    data-today={isToday ? 'true' : 'false'}
                    style={{ transform: `scaleY(${scale})` }}
                  />
                </div>
                <span className="bar-day" data-today={isToday ? 'true' : 'false'}>
                  {formatShortWeekday(bar.dayKey)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card-quiet">
        <p className="eyebrow">Habit streaks</p>
        {activeHabits.length === 0 ? (
          <div className="empty-state">
            <p>Add a habit in the Habits tab to start tracking streaks here.</p>
          </div>
        ) : (
          <div style={{ marginTop: 8 }}>
            {activeHabits.map((habit) => {
              const s = computeHabitStreak(habit, todayKey);
              return (
                <div key={habit.id} className="streak-row">
                  <div>
                    <p className="streak-row-title">{habit.title}</p>
                    <p className="streak-row-meta">
                      Best {s.longest}d · {Math.round(s.last7Rate * 100)}% last 7d
                    </p>
                  </div>
                  <div className="streak-row-num">
                    <strong>{s.current}d</strong>
                    <span>active</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
