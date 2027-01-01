import { describe, it, expect } from 'vitest';
import { formatTransactionPeriodLabel } from '../../src/utils/transactionPeriodLabel';
import { getMonthNameFor } from '../../src/utils/dateFormat';
import { PERIODS } from '../../src/constants/types';

describe('formatTransactionPeriodLabel', () => {
  it('returns null when there is no start date', () => {
    expect(formatTransactionPeriodLabel({ period: PERIODS.month, language: 'en' })).toBeNull();
  });

  it('formats day, month and year periods', () => {
    expect(formatTransactionPeriodLabel({
      period: PERIODS.day,
      startDate: '2026-01-15 00:00:00',
      language: 'en',
    })).toBe('Day · January 15, 2026');
    expect(formatTransactionPeriodLabel({
      period: PERIODS.month,
      startDate: '2026-03-01 00:00:00',
      language: 'en',
    })).toBe('Month · March 2026');
    expect(formatTransactionPeriodLabel({
      period: PERIODS.year,
      startDate: '2026-03-01 00:00:00',
      endDate: '2026-03-31 23:59:59',
      language: 'en',
    })).toBe('Year · 2026');
  });

  it('formats week and custom ranges with both endpoints', () => {
    expect(formatTransactionPeriodLabel({
      period: PERIODS.week,
      startDate: '2026-01-12 00:00:00',
      endDate: '2026-01-18 23:59:59',
      language: 'en',
    })).toBe('Week · January 12, 2026 – January 18, 2026');
    expect(formatTransactionPeriodLabel({
      period: PERIODS.custom,
      startDate: '2026-01-01 00:00:00',
      endDate: '2026-02-15 23:59:59',
      language: 'en',
    })).toBe('Period · January 1, 2026 – February 15, 2026');
  });

  it('defaults to day and falls back to the start date when a range endpoint is missing', () => {
    expect(formatTransactionPeriodLabel({
      startDate: '2026-01-15 00:00:00',
      language: 'en',
    })).toBe('Day · January 15, 2026');
    expect(formatTransactionPeriodLabel({
      period: PERIODS.week,
      startDate: '2026-01-12 00:00:00',
      language: 'en',
    })).toBe('Week · January 12, 2026');
  });

  it('uses the requested language for labels and month names', () => {
    expect(formatTransactionPeriodLabel({
      period: PERIODS.month,
      startDate: '2026-03-01 00:00:00',
      language: 'es',
    })).toBe(`Mes · ${getMonthNameFor(3, 'es')} 2026`);
  });
});
