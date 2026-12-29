import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { AppSettings, StoreState, ThemePreference } from '../core/schema';
import { exportStateAsJson, importStateFromJson } from '../storage/localStorage';
import { playWoodTick } from '../utils/audio';
import { CloseIcon } from './Icons';

interface SettingsSheetProps {
  open: boolean;
  state: StoreState;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportState: (next: StoreState) => void;
  onClearData: () => void;
  onLoadDemo: () => void;
  onNotify: (message: string) => void;
}

const THEMES: Array<{ id: ThemePreference; label: string }> = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export function SettingsSheet({
  open,
  state,
  onClose,
  onUpdateSettings,
  onImportState,
  onClearData,
  onLoadDemo,
  onNotify,
}: SettingsSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setConfirmClear(false);
      setImportError(null);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleExport = () => {
    const json = exportStateAsJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kerf-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup exported as JSON.');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importStateFromJson(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      onImportState(result.state);
      setImportError(null);
      onNotify('Backup restored successfully.');
      onClose();
    } catch {
      setImportError('Could not read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="settings-sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="sheet-handle" aria-hidden="true" />
      <div className="sheet-header">
        <h3 id="settings-sheet-title" className="sheet-title">
          Settings
        </h3>
        <button type="button" className="icon-btn" aria-label="Close settings" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="form-stack">
        <div className="field">
          <span className="field-label">Appearance</span>
          <div className="segmented" role="group" aria-label="Color theme">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                aria-pressed={state.settings.theme === theme.id}
                onClick={() => onUpdateSettings({ theme: theme.id })}
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <p className="streak-row-title">Tactile audio cues</p>
            <p className="streak-row-meta">Subtle synthesized tick and chime</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.settings.soundEnabled}
            aria-label="Toggle tactile audio cues"
            className="toggle-switch"
            onClick={() => {
              const next = !state.settings.soundEnabled;
              onUpdateSettings({ soundEnabled: next });
              if (next) playWoodTick(true);
            }}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="field">
          <label htmlFor="daily-goal-input" className="field-label">
            Daily focus goal (minutes)
          </label>
          <input
            id="daily-goal-input"
            type="number"
            inputMode="numeric"
            className="field-input"
            min={15}
            max={480}
            step={15}
            value={state.settings.dailyFocusGoalMinutes}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n) && n >= 15 && n <= 480) {
                onUpdateSettings({ dailyFocusGoalMinutes: Math.round(n) });
              }
            }}
          />
        </div>

        <div className="field">
          <span className="field-label">Local data &amp; backup</span>
          <div className="settings-actions">
            <button type="button" className="btn-secondary" onClick={handleExport}>
              Export JSON
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => fileRef.current?.click()}
            >
              Import JSON
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={handleImportFile}
          />
          {importError ? (
            <p className="field-error" role="alert">
              {importError}
            </p>
          ) : null}
        </div>

        <div className="settings-actions">
          {!state.isSeededDemo ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onLoadDemo();
                onNotify('Loaded sample history.');
                onClose();
              }}
            >
              Load sample data
            </button>
          ) : null}

          {confirmClear ? (
            <button
              type="button"
              className="btn-primary"
              style={{ gridColumn: state.isSeededDemo ? '1 / -1' : undefined }}
              onClick={() => {
                onClearData();
                setConfirmClear(false);
                onNotify('All data cleared. Fresh start.');
                onClose();
              }}
            >
              Confirm clear all
            </button>
          ) : (
            <button
              type="button"
              className="btn-danger"
              style={{ gridColumn: state.isSeededDemo ? '1 / -1' : undefined }}
              onClick={() => setConfirmClear(true)}
            >
              Clear all &amp; start fresh
            </button>
          )}
        </div>

        <p className="streak-row-meta" style={{ textAlign: 'center', marginTop: 4 }}>
          Kerf v1.0 · 100% local &amp; offline · No account, no trackers.
        </p>
      </div>
    </dialog>
  );
}
