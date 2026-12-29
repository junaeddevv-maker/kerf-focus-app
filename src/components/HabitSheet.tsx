import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Habit, HabitPeriod } from '../core/schema';
import type { HabitDraft } from '../hooks/useStore';
import { CloseIcon } from './Icons';

interface HabitSheetProps {
  open: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSave: (draft: HabitDraft, habitId?: string) => void;
  onDelete: (habitId: string) => void;
}

const PERIOD_OPTIONS: Array<{ id: HabitPeriod; label: string }> = [
  { id: 'morning', label: 'Morning' },
  { id: 'anytime', label: 'Anytime' },
  { id: 'evening', label: 'Evening' },
];

export function HabitSheet({
  open,
  editingHabit,
  onClose,
  onSave,
  onDelete,
}: HabitSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [period, setPeriod] = useState<HabitPeriod>('morning');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setTitle(editingHabit?.title ?? '');
      setNote(editingHabit?.note ?? '');
      setPeriod(editingHabit?.period ?? 'morning');
      setError(null);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, editingHabit]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Give this habit a short, clear name.');
      return;
    }
    if (trimmed.length > 60) {
      setError('Keep the habit title under 60 characters.');
      return;
    }
    onSave({ title: trimmed, note: note.trim() || undefined, period }, editingHabit?.id);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="habit-sheet-title"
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
        <h3 id="habit-sheet-title" className="sheet-title">
          {editingHabit ? 'Edit habit' : 'New habit'}
        </h3>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="habit-title-input" className="field-label">
            Habit name
          </label>
          <input
            id="habit-title-input"
            type="text"
            className="field-input"
            placeholder="e.g. Read 15 pages"
            maxLength={60}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            autoFocus
          />
          {error ? (
            <p className="field-error" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="habit-note-input" className="field-label">
            Short cue (optional)
          </label>
          <input
            id="habit-note-input"
            type="text"
            className="field-input"
            placeholder="e.g. Right after morning coffee"
            maxLength={90}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div className="field">
          <span className="field-label">Time of day</span>
          <div className="segmented" role="group" aria-label="Time of day">
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={period === option.id}
                onClick={() => setPeriod(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary" data-variant="pine">
          {editingHabit ? 'Save changes' : 'Add habit'}
        </button>

        {editingHabit ? (
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              onDelete(editingHabit.id);
              onClose();
            }}
          >
            Delete habit
          </button>
        ) : null}
      </form>
    </dialog>
  );
}
