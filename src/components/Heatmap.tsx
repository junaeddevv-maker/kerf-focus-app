import { useMemo, useState } from 'react';
import { formatHeatmapLabel } from '../core/dates';
import type { HeatmapDay } from '../core/streaks';

interface HeatmapProps {
  days: HeatmapDay[];
  todayKey: string;
}

export function Heatmap({ days, todayKey }: HeatmapProps) {
  const [selectedKey, setSelectedKey] = useState<string>(todayKey);

  // Organize 84 days into 12 vertical columns of 7 days each.
  const columns = useMemo(() => {
    const cols: HeatmapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const selectedDay =
    days.find((d) => d.dayKey === selectedKey) ?? days[days.length - 1] ?? null;

  return (
    <div className="card">
      <div className="heatmap-header">
        <p className="eyebrow">12-week consistency</p>
        <span className="brand-date">Tap any tile</span>
      </div>

      <div className="heatmap-grid" role="grid" aria-label="12-week consistency heatmap">
        {columns.map((col, colIdx) => (
          <div key={colIdx} className="heatmap-col" role="row">
            {col.map((cell) => (
              <button
                key={cell.dayKey}
                type="button"
                className="heatmap-cell"
                data-level={cell.level}
                data-selected={cell.dayKey === selectedKey ? 'true' : 'false'}
                data-today={cell.dayKey === todayKey ? 'true' : 'false'}
                aria-label={`${formatHeatmapLabel(cell.dayKey)}: ${cell.habitsDone} of ${cell.habitsTotal} habits, ${cell.focusMinutes} focus minutes`}
                onClick={() => setSelectedKey(cell.dayKey)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="heatmap-legend" aria-hidden="true">
        <span>Quieter</span>
        <div className="legend-swatches">
          <span className="legend-swatch" style={{ backgroundColor: 'var(--heat-0)' }} />
          <span className="legend-swatch" style={{ backgroundColor: 'var(--heat-1)' }} />
          <span className="legend-swatch" style={{ backgroundColor: 'var(--heat-2)' }} />
          <span className="legend-swatch" style={{ backgroundColor: 'var(--heat-3)' }} />
          <span className="legend-swatch" style={{ backgroundColor: 'var(--heat-4)' }} />
        </div>
        <span>Deep cut</span>
      </div>

      {selectedDay ? (
        <div className="heatmap-detail" aria-live="polite">
          <strong>{formatHeatmapLabel(selectedDay.dayKey)}</strong>
          <span>
            {selectedDay.habitsDone}/{selectedDay.habitsTotal} habits · {selectedDay.focusMinutes} min
          </span>
        </div>
      ) : null}
    </div>
  );
}
