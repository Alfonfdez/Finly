/**
 * `transactions.date` is stored as text and compared lexicographically, so a
 * legacy date-only value (`YYYY-MM-DD`) sorts *before* the same day at
 * `00:00:00` and would be excluded from a period starting that day.
 *
 * These helpers normalize the comparison boundaries without rewriting data:
 * the start keeps the date part, and a date-only end expands to the last second
 * of that day. A full timestamp (the normal format) is left untouched.
 */

/** The date part (`YYYY-MM-DD`) of a DB timestamp or a date-only value. */
export function datePart(value: string): string {
  return value.slice(0, 10);
}

/** Start of a day for a DB text comparison; a full timestamp keeps its date part. */
export function dbDayStart(value: string): string {
  return datePart(value);
}

export function dbDayEnd(value: string): string {
  return value.length === 10 ? `${value} 23:59:59` : value;
}

/** A date-only value as a full DB timestamp; a full timestamp is unchanged. */
export function dateOnlyToTimestamp(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value} 00:00:00` : value;
}

export function formatDateForDB(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

export function parseDbDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}:\d{2}(\.\d{3})?)?$/.test(value)) return new Date(0);
  const [dateSegment, timePart] = value.split(' ');
  const [year, month, day] = dateSegment.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return new Date(0);
  if (timePart) {
    // `created_at` has seconds, `updated_at` adds milliseconds (see DB_NOW).
    const [hours, minutes, secondsPart = '0'] = timePart.split(':');
    const [seconds, millis = '0'] = secondsPart.split('.');
    return new Date(
      year, month - 1, day,
      Number(hours), Number(minutes), Number(seconds), Number(millis),
    );
  }
  return new Date(year, month - 1, day);
}

export function dbTimestamp(): string {
  return formatDateForDB(new Date());
}
