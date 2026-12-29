import { describe, it, expect, vi } from 'vitest';
import { backupFileName } from '../../src/utils/backupFileName';

describe('backupFileName', () => {
  it('uses the local date, not the UTC date', () => {
    // 00:30 local: east of UTC this instant is still the previous day in ISO form,
    // which is what the old `toISOString()` implementation used.
    const now = new Date(2026, 7, 3, 0, 30);
    vi.spyOn(now, 'toISOString').mockReturnValue('2026-08-02T22:30:00.000Z');
    expect(backupFileName(now)).toBe('finly-backup-2026-08-03.json');
  });

  it('keeps the local date late at night', () => {
    expect(backupFileName(new Date(2026, 11, 31, 23, 59))).toBe('finly-backup-2026-12-31.json');
  });

  it('defaults to now and keeps the file name shape', () => {
    expect(backupFileName()).toBe(backupFileName(new Date()));
    expect(backupFileName()).toMatch(/^finly-backup-\d{4}-\d{2}-\d{2}\.json$/);
  });
});
