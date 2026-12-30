import { describe, it, expect } from 'vitest';
import { formatBytes } from '../../src/utils/formatBytes';
import { DECIMAL_SEPARATORS } from '../../src/constants/types';

describe('formatBytes', () => {
  it('formats bytes and kilobytes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('2 KB');
  });

  it('formats megabytes with one decimal below 100 MB and whole MB from 100', () => {
    expect(formatBytes(1024 * 1024)).toBe('1,0 MB');
    expect(formatBytes(1024 * 1024, DECIMAL_SEPARATORS.dot)).toBe('1.0 MB');
    expect(formatBytes(99.4 * 1024 * 1024)).toBe('99,4 MB');
    expect(formatBytes(100 * 1024 * 1024)).toBe('100 MB');
    expect(formatBytes(250 * 1024 * 1024)).toBe('250 MB');
  });

  it('formats gigabytes and handles invalid or negative values', () => {
    expect(formatBytes(2.5 * 1024 * 1024 * 1024, DECIMAL_SEPARATORS.dot)).toBe('2.5 GB');
    expect(formatBytes(-50)).toBe('0 B');
    expect(formatBytes(Number.NaN)).toBe('0 B');
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBe('0 B');
  });
});
