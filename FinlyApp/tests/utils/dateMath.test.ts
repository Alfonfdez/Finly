import { describe, it, expect } from 'vitest';
import {
  startOfDay,
  endOfDay,
  weekStart,
  dayOffset,
  resolvePeriodRange,
  getDaysInMonth,
  isSameDay,
  isDateWithinBounds,
  dayAfter,
  isEndAfterStart,
  fromDateOnly,
  toDateOnly,
  todayDateOnly,
} from '../../src/utils/dateMath';
import { PERIODS, FIRST_DAYS } from '../../src/constants/types';

describe('date helpers', () => {
  it('normalizes to the start and end of a day', () => {
    const date = new Date(2026, 7, 3, 14, 30, 45);
    expect(startOfDay(date).getHours()).toBe(0);
    expect(startOfDay(date).getMinutes()).toBe(0);
    expect(endOfDay(date).getHours()).toBe(23);
    expect(endOfDay(date).getMinutes()).toBe(59);
    expect(endOfDay(date).getSeconds()).toBe(59);
    expect(endOfDay(date).getMilliseconds()).toBe(999);
  });

  it('computes week start with Monday as first day', () => {
    // 2026-01-07 is a Wednesday; its week starts Monday 2026-01-05
    const start = weekStart(new Date(2026, 0, 7));
    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(0);
    expect(start.getDate()).toBe(5);
  });

  it('computes week ranges with Sunday as first day', () => {
    // 2026-01-07 is a Wednesday; its Sunday-first week is 2026-01-04..10
    const start = weekStart(new Date(2026, 0, 7), FIRST_DAYS.sunday);
    expect(start.getDate()).toBe(4);
    const range = resolvePeriodRange(
      PERIODS.week,
      new Date(2026, 0, 7),
      { start: new Date(), end: new Date() },
      FIRST_DAYS.sunday,
    );
    expect(range.start.getDate()).toBe(4);
    expect(range.end.getDate()).toBe(10);
  });

  it('computes the day offset for Monday-first calendars', () => {
    // Monday -> 0, Sunday -> 6
    expect(dayOffset(new Date(2026, 0, 5), FIRST_DAYS.monday)).toBe(0);
    expect(dayOffset(new Date(2026, 0, 4), FIRST_DAYS.monday)).toBe(6);
  });

  it('computes the day offset for Sunday-first calendars', () => {
    // Sunday -> 0, Monday -> 1
    expect(dayOffset(new Date(2026, 0, 4), FIRST_DAYS.sunday)).toBe(0);
    expect(dayOffset(new Date(2026, 0, 5), FIRST_DAYS.sunday)).toBe(1);
  });

  it('resolves the custom period to the provided range', () => {
    const custom = { start: new Date(2026, 0, 1), end: new Date(2026, 0, 31) };
    expect(resolvePeriodRange(PERIODS.custom, new Date(), custom)).toBe(custom);
  });

  it('resolves a day period to a single day range', () => {
    const { start, end } = resolvePeriodRange(PERIODS.day, new Date(2026, 7, 3), { start: new Date(), end: new Date() });
    expect(start.getDate()).toBe(3);
    expect(start.getHours()).toBe(0);
    expect(end.getDate()).toBe(3);
    expect(end.getHours()).toBe(23);
  });

  it('counts days in a month (handles leap years)', () => {
    expect(getDaysInMonth(2026, 2)).toBe(28);
    expect(getDaysInMonth(2024, 2)).toBe(29);
    expect(getDaysInMonth(2026, 8)).toBe(31);
  });

  it('detects whether two dates fall on the same day', () => {
    expect(isSameDay(new Date(2026, 7, 3, 8), new Date(2026, 7, 3, 22))).toBe(true);
    expect(isSameDay(new Date(2026, 7, 3), new Date(2026, 7, 4))).toBe(false);
  });
});

describe('isDateWithinBounds', () => {
  const min = new Date(2026, 9, 6); // Oct 6 2026
  const max = new Date(2026, 9, 20); // Oct 20 2026

  it('is inclusive and ignores time of day', () => {
    expect(isDateWithinBounds(new Date(2026, 9, 6, 23, 59), min, max)).toBe(true);
    expect(isDateWithinBounds(new Date(2026, 9, 20, 0, 1), min, max)).toBe(true);
    expect(isDateWithinBounds(new Date(2026, 9, 13), min, max)).toBe(true);
  });

  it('rejects days outside the window', () => {
    expect(isDateWithinBounds(new Date(2026, 9, 5), min, max)).toBe(false);
    expect(isDateWithinBounds(new Date(2026, 9, 21), min, max)).toBe(false);
  });

  it('treats null/undefined bounds as open', () => {
    expect(isDateWithinBounds(new Date(2099, 0, 1), min, null)).toBe(true);
    expect(isDateWithinBounds(new Date(2026, 9, 21), undefined, undefined)).toBe(true);
    expect(isDateWithinBounds(new Date(2026, 9, 5), min, undefined)).toBe(false);
  });
});

describe('dayAfter', () => {
  it('returns the next calendar day at start of day', () => {
    const d = dayAfter(new Date(2026, 8, 30, 15, 30));
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 9, 1, 0]);
  });
});

describe('recurrence date helpers', () => {
  it('round-trips a local date through date-only strings', () => {
    const date = new Date(2026, 9, 5, 14, 30, 0);
    expect(toDateOnly(date)).toBe('2026-10-05');
    const parsed = fromDateOnly('2026-10-05');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(9);
    expect(parsed.getDate()).toBe(5);
  });

  it('todayDateOnly uses the local calendar day', () => {
    expect(todayDateOnly(new Date(2026, 0, 1, 23, 59, 0))).toBe('2026-01-01');
  });
});

describe('todayDateOnly around DST', () => {
  it('keeps the local calendar day on both sides of midnight', () => {
    expect(todayDateOnly(new Date(2026, 2, 29, 23, 30))).toBe('2026-03-29');
    expect(todayDateOnly(new Date(2026, 2, 30, 0, 30))).toBe('2026-03-30');
    expect(todayDateOnly(new Date(2026, 9, 25, 23, 59))).toBe('2026-10-25');
  });
});

describe('isEndAfterStart', () => {
  it('is true only when the end day is strictly after the start day', () => {
    expect(isEndAfterStart(new Date(2026, 8, 1), new Date(2026, 8, 30))).toBe(true);
    expect(isEndAfterStart(new Date(2026, 8, 1, 23, 59), new Date(2026, 8, 2, 0, 0))).toBe(true);
    expect(isEndAfterStart(new Date(2026, 8, 1), new Date(2026, 8, 1, 23, 59))).toBe(false);
    expect(isEndAfterStart(new Date(2026, 8, 30), new Date(2026, 8, 1))).toBe(false);
  });
});
