import { describe, expect, it } from 'vitest';
import {
  dateOnlyToTimestamp,
  datePart,
  dbDayEnd,
  dbDayStart,
  dbTimestamp,
  formatDateForDB,
  parseDbDate,
} from '../../src/utils/dbDates';

describe('dbDayStart', () => {
  it('keeps only the date part of a full timestamp', () => {
    expect(dbDayStart('2026-10-05 14:30:00')).toBe('2026-10-05');
  });

  it('leaves a date-only value unchanged', () => {
    expect(dbDayStart('2026-10-05')).toBe('2026-10-05');
  });
});

describe('dbDayEnd', () => {
  it('keeps a full timestamp unchanged', () => {
    expect(dbDayEnd('2026-10-31 23:59:59')).toBe('2026-10-31 23:59:59');
    expect(dbDayEnd('2026-10-31 00:00:00')).toBe('2026-10-31 00:00:00');
  });

  it('expands a date-only value to the last second of the day', () => {
    expect(dbDayEnd('2026-10-31')).toBe('2026-10-31 23:59:59');
  });
});

describe('dateOnlyToTimestamp', () => {
  it('expands a date-only value to midnight', () => {
    expect(dateOnlyToTimestamp('2026-10-31')).toBe('2026-10-31 00:00:00');
  });

  it('leaves a full timestamp unchanged', () => {
    expect(dateOnlyToTimestamp('2026-10-31 14:30:00')).toBe('2026-10-31 14:30:00');
    expect(dateOnlyToTimestamp('2026-10-31 23:59:59')).toBe('2026-10-31 23:59:59');
  });
});

describe('DB date conversion', () => {
  it('formats a Date as a DB timestamp', () => {
    expect(formatDateForDB(new Date(2026, 7, 3, 9, 5, 7))).toBe('2026-08-03 09:05:07');
  });

  it('parses a DB timestamp with time', () => {
    const parsed = parseDbDate('2026-08-03 09:05:07');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(7);
    expect(parsed.getDate()).toBe(3);
    expect(parsed.getHours()).toBe(9);
    expect(parsed.getMinutes()).toBe(5);
  });

  it('parses a DB timestamp with milliseconds', () => {
    const parsed = parseDbDate('2026-08-03 09:05:07.123');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(7);
    expect(parsed.getDate()).toBe(3);
    expect(parsed.getHours()).toBe(9);
    expect(parsed.getMinutes()).toBe(5);
    expect(parsed.getSeconds()).toBe(7);
    expect(parsed.getMilliseconds()).toBe(123);
  });

  it('parses a DB date without time as local midnight', () => {
    const parsed = parseDbDate('2026-08-03');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(7);
    expect(parsed.getDate()).toBe(3);
    expect(parsed.getHours()).toBe(0);
  });

  it('produces the current timestamp in DB format', () => {
    expect(dbTimestamp()).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });
});

describe('datePart', () => {
  it('takes the date out of a DB timestamp', () => {
    expect(datePart('2026-06-15 10:00:00')).toBe('2026-06-15');
  });

  it('takes the date out of an ISO string', () => {
    expect(datePart('2026-06-15T10:00:00.000Z')).toBe('2026-06-15');
  });

  it('leaves an already date-only value untouched', () => {
    expect(datePart('2026-06-15')).toBe('2026-06-15');
  });
});
