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
