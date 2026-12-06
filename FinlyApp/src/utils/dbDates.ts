/**
 * `transactions.date` is stored as text and compared lexicographically, so a
 * legacy date-only value (`YYYY-MM-DD`) sorts *before* the same day at
 * `00:00:00` and would be excluded from a period starting that day.
 *
 * These helpers normalize the comparison boundaries without rewriting data:
 * the start keeps the date part, and a date-only end expands to the last second
 * of that day. A full timestamp (the normal format) is left untouched.
 */

export function dbDayStart(value: string): string {
  return value.slice(0, 10);
}

export function dbDayEnd(value: string): string {
  return value.length === 10 ? `${value} 23:59:59` : value;
}
