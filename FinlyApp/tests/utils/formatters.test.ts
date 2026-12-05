import { describe, it, expect, vi } from 'vitest';
import {
  HIDDEN_BALANCE,
  backupFileName,
  datePart,
  formatDateRangeLines,
  formatCurrency,
  formatSignedCurrency,
  formatAmount,
  formatPercentage,
  fitFontSize,
  formatDayShort,
  getMonthName,
  startOfDay,
  endOfDay,
  weekStart,
  dayOffset,
  resolvePeriodRange,
  getDaysInMonth,
  isSameDay,
  formatDateLong,
  formatDateForDB,
  parseDbDate,
  dbTimestamp,
  isDateWithinBounds,
  scaleFontSize,
  formatWeekRange,
  formatWeekRangeLines,
  formatPeriodText,
} from '../../src/utils/formatters';
import {
  PERIODS,
  TEXT_SIZES,
  DECIMAL_SEPARATORS,
  FIRST_DAYS,
} from '../../src/constants/types';
import { LANGUAGES } from '../../src/utils/language';
import { setLanguage } from '../../src/i18n';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

describe('formatCurrency', () => {
  it('formats with comma decimal separator and dot thousands (default)', () => {
    expect(formatCurrency(1000)).toBe('1.000,00 €');
    expect(formatCurrency(0)).toBe('0,00 €');
  });

  it('formats with dot decimal separator and comma thousands', () => {
    expect(formatCurrency(1234.5, '$', DECIMAL_SEPARATORS.dot)).toBe('1,234.50 $');
  });

  it('handles negatives with a minus sign', () => {
    expect(formatCurrency(-50)).toBe('-50,00 €');
  });

  it('rounds to 2 decimals avoiding floating point artifacts', () => {
    expect(formatCurrency(999.999)).toBe('1.000,00 €');
    expect(formatCurrency(1234567.891)).toBe('1.234.567,89 €');
  });
});

describe('formatSignedCurrency', () => {
  it('prepends + for non-negative amounts', () => {
    expect(formatSignedCurrency(100)).toBe('+100,00 €');
    expect(formatSignedCurrency(0)).toBe('+0,00 €');
  });

  it('keeps the minus sign for negative amounts', () => {
    expect(formatSignedCurrency(-5)).toBe('-5,00 €');
  });
});

describe('formatAmount', () => {
  it('formats using the currency and separator from the config', () => {
    const config = { currency: '$', decimalSeparator: DECIMAL_SEPARATORS.dot };
    expect(formatAmount(1234.5, config)).toBe('1,234.50 $');
  });

  it('uses the config decimal separator for grouping and decimals', () => {
    const config = { currency: '€', decimalSeparator: DECIMAL_SEPARATORS.comma };
    expect(formatAmount(1234567.891, config)).toBe('1.234.567,89 €');
  });

  it('keeps the minus sign for negative amounts', () => {
    const config = { currency: '€', decimalSeparator: DECIMAL_SEPARATORS.comma };
    expect(formatAmount(-50, config)).toBe('-50,00 €');
  });
});

describe('formatPercentage', () => {
  it('uses the configured decimal separator', () => {
    expect(formatPercentage(12.5, DECIMAL_SEPARATORS.comma)).toBe('12,5');
    expect(formatPercentage(12.5, DECIMAL_SEPARATORS.dot)).toBe('12.5');
  });
});

describe('fitFontSize', () => {
  it('keeps the base size when the text fits', () => {
    expect(fitFontSize('1.234,56 €', 18, 119)).toBe(18);
    expect(fitFontSize('0,00 €', 18, 119)).toBe(18);
  });

  it('shrinks long texts proportionally to fit the width', () => {
    // "1.234.567,89 €" is 14 chars; at 18px it overflows a 119px box
    const size = fitFontSize('1.234.567,89 €', 18, 119);
    expect(size).toBeLessThan(18);
    expect(size * 14 * 0.6).toBeLessThanOrEqual(119 * 0.95);
  });

  it('shrinks more for longer texts', () => {
    const millions = fitFontSize('1.234.567,89 €', 18, 119);
    const billions = fitFontSize('1.234.567.890,12 €', 18, 119);
    expect(billions).toBeLessThan(millions);
  });

  it('never goes below the minimum size', () => {
    expect(fitFontSize('1.234.567.890.123,45 €', 18, 119)).toBe(10);
    expect(fitFontSize('1.234.567.890.123,45 €', 18, 119, { minSize: 8 })).toBe(8);
  });

  it('respects a custom factor and safety margin', () => {
    expect(fitFontSize('abcdefgh', 18, 108, { factor: 0.9, safety: 1 })).toBeLessThan(18);
  });
});

describe('date helpers', () => {
  it('exposes the hidden balance marker', () => {
    expect(HIDDEN_BALANCE).toBe('•••••');
  });

  it('formats the day period compactly', () => {
    expect(formatDayShort(new Date(2026, 9, 22), ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']))
      .toBe('22 Oct 2026');
  });

  it('returns the localized month name for a month index', () => {
    expect(getMonthName(8)).toBe('August');
  });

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

  it('formats Sunday-first week ranges', () => {
    expect(formatWeekRange(new Date(2026, 0, 5), shortMonths, FIRST_DAYS.sunday)).toBe('4 Jan – 10 Jan');
    expect(formatPeriodText(PERIODS.week, new Date(2026, 0, 5), months, FIRST_DAYS.sunday)).toBe('4 January 2026 – 10 January 2026');
  });

  it('shows both years when a week crosses a year boundary', () => {
    const week = new Date(2025, 11, 29);
    expect(formatWeekRange(week, months, FIRST_DAYS.monday))
      .toBe('29 December 2025 – 4 January 2026');
    expect(formatPeriodText(PERIODS.week, week, months, FIRST_DAYS.monday))
      .toBe('29 December 2025 – 4 January 2026');
    expect(formatPeriodText(PERIODS.week, new Date(2026, 0, 1), months, FIRST_DAYS.monday))
      .toBe('29 December 2025 – 4 January 2026');
  });

  it('splits a week into full start/end lines with both years', () => {
    expect(formatWeekRangeLines(new Date(2026, 6, 27), months, FIRST_DAYS.monday))
      .toEqual({ start: '27 July 2026', end: '2 August 2026' });
    expect(formatWeekRangeLines(new Date(2025, 11, 29), months, FIRST_DAYS.monday))
      .toEqual({ start: '29 December 2025', end: '4 January 2026' });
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

  it('formats a long date in English', () => {
    expect(formatDateLong(new Date(2026, 7, 3), LANGUAGES.en)).toBe('August 3, 2026');
  });

  it('formats a long date per non-English language', () => {
    const date = new Date(2026, 7, 3);
    try {
      setLanguage('es');
      expect(formatDateLong(date, LANGUAGES.es)).toBe('3 de agosto de 2026');
      setLanguage('ca');
      expect(formatDateLong(date, LANGUAGES.ca)).toBe('3 d\'agost de 2026');
      setLanguage('ca');
      expect(formatDateLong(new Date(2026, 2, 3), LANGUAGES.ca)).toBe('3 de març de 2026');
      setLanguage('pt');
      expect(formatDateLong(date, LANGUAGES.pt)).toBe('3 de agosto de 2026');
      setLanguage('fr');
      expect(formatDateLong(date, LANGUAGES.fr)).toBe('3 août 2026');
      setLanguage('it');
      expect(formatDateLong(date, LANGUAGES.it)).toBe('3 agosto 2026');
      setLanguage('de');
      expect(formatDateLong(date, LANGUAGES.de)).toBe('3. August 2026');
      setLanguage('gl');
      expect(formatDateLong(date, LANGUAGES.gl)).toBe('3 de agosto de 2026');
      setLanguage('eu');
      expect(formatDateLong(date, LANGUAGES.eu)).toBe('2026ko abuztuak 3');
    } finally {
      setLanguage('en');
    }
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

describe('font scaling', () => {
  it('applies the configured text size factor', () => {
    expect(scaleFontSize(16, TEXT_SIZES.small)).toBe(14);
    expect(scaleFontSize(16, TEXT_SIZES.medium)).toBe(16);
    expect(scaleFontSize(16, TEXT_SIZES.large)).toBe(18);
  });
});

describe('period text', () => {
  it('formats a week range across a shared short-month name', () => {
    // 2026-01-05 is a Monday; the week runs 5 Jan - 11 Jan
    expect(formatWeekRange(new Date(2026, 0, 5), shortMonths)).toBe('5 Jan – 11 Jan');
  });

  it('formats day, month and year period labels', () => {
    const date = new Date(2026, 7, 3);
    expect(formatPeriodText(PERIODS.day, date, months)).toBe('3 August 2026');
    expect(formatPeriodText(PERIODS.month, date, months)).toBe('August 2026');
    expect(formatPeriodText(PERIODS.year, date, months)).toBe('2026');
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

describe('formatDateRangeLines', () => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const formatStart = (day: number, month: string, year?: number) =>
    `From ${day} ${month}${year ? ` ${year}` : ''}`;
  const formatEnd = (day: number, month: string, year: number) =>
    `to ${day} ${month} ${year}`;

  it('splits the range into start and end lines with the end year', () => {
    expect(formatDateRangeLines(
      new Date(2026, 0, 1),
      new Date(2026, 9, 17),
      months,
      formatStart,
      formatEnd,
    )).toEqual({ start: 'From 1 January', end: 'to 17 October 2026' });
  });

  it('keeps the start year only when the range crosses a year boundary', () => {
    expect(formatDateRangeLines(
      new Date(2025, 11, 20),
      new Date(2026, 0, 5),
      months,
      formatStart,
      formatEnd,
    )).toEqual({ start: 'From 20 December 2025', end: 'to 5 January 2026' });
  });

  it('works within the same month', () => {
    expect(formatDateRangeLines(
      new Date(2026, 4, 3),
      new Date(2026, 4, 9),
      months,
      formatStart,
      formatEnd,
    )).toEqual({ start: 'From 3 May', end: 'to 9 May 2026' });
  });
});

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
