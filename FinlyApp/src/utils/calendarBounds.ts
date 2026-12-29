/**
 * Shared calendar date-bound convention.
 *
 * - the minimum is always 01 January 1900 (`minDate` omitted or null).
 * - `undefined` for the maximum keeps the historical default (no future: max = end of today).
 * - `null` for the maximum means unbounded in the future.
 * - a `Date` is an inclusive clamp.
 *
 * Centralizes the rule used by every calendar picker, so it only lives in one place.
 */
import { CALENDAR_MIN_DATE } from '../constants/calendar';

export interface ResolvedDateBounds {
  min: Date | null;
  max: Date | null;
}

export function resolveDateBounds(
  minDate?: Date | null,
  maxDate?: Date | null,
  today: Date = new Date(),
): ResolvedDateBounds {
  return {
    min: minDate ?? CALENDAR_MIN_DATE,
    max: maxDate === undefined ? today : maxDate,
  };
}
