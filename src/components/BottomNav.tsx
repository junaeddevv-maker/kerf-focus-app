import { ChecklistIcon, RhythmIcon, TimerIcon } from './Icons';

export type TabId = 'focus' | 'habits' | 'rhythm';

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'focus', label: 'Focus' },
  { id: 'habits', label: 'Habits' },
  { id: 'rhythm', label: 'Rhythm' },
];

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  const index = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab),
  );

  return (
    <div className="bottom-nav-wrap">
      <nav className="bottom-nav" role="tablist" aria-label="Primary navigation">
        <div
          className="nav-indicator"
          style={{ transform: `translate3d(${index * 100}%, 0, 0)` }}
          aria-hidden="true"
        />
        {TABS.map((tab) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              className="nav-tab"
              onClick={() => onSelect(tab.id)}
            >
              {tab.id === 'focus' && <TimerIcon size={20} />}
              {tab.id === 'habits' && <ChecklistIcon size={20} />}
              {tab.id === 'rhythm' && <RhythmIcon size={20} />}
              <span>{tab.label}</span>
              <span className="nav-dot" aria-hidden="true" />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
