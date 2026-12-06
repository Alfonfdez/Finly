import { describe, expect, it } from 'vitest';
import { dateOnlyToTimestamp, dbDayEnd, dbDayStart } from '../../src/utils/dbDates';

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
