/**
 * Timezone-safe local calendar day utilities (never uses toISOString() which shifts UTC dates).
 */

export function toDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDayKey(dayKey: string): Date {
  const parts = dayKey.split('-');
  const year = Number(parts[0] ?? 2026);
  const month = Number(parts[1] ?? 1) - 1;
  const day = Number(parts[2] ?? 1);
  // Use local noon to avoid DST midnight jump bugs.
  return new Date(year, month, day, 12, 0, 0, 0);
}

export function addDays(dayKey: string, deltaDays: number): string {
  const d = parseDayKey(dayKey);
  d.setDate(d.getDate() + deltaDays);
  return toDayKey(d);
}

export function getLastNDays(todayKey: string, count: number): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    keys.push(addDays(todayKey, -i));
  }
  return keys;
}

export function formatShortWeekday(dayKey: string): string {
  const d = parseDayKey(dayKey);
  return d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);
}

export function formatEditorialDate(dayKey: string): string {
  const d = parseDayKey(dayKey);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatHeatmapLabel(dayKey: string): string {
  const d = parseDayKey(dayKey);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeOfDay(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function diffDays(startKey: string, endKey: string): number {
  const a = parseDayKey(startKey).getTime();
  const b = parseDayKey(endKey).getTime();
  return Math.round((b - a) / 86_400_000);
}
