import { describe, it, expect } from 'vitest';
import {
  formatDateRangeLines,
  formatDayShort,
  getMonthName,
  formatDateLong,
  formatWeekRange,
  formatWeekRangeLines,
  formatPeriodText,
} from '../../src/utils/dateFormat';
import { PERIODS, FIRST_DAYS } from '../../src/constants/types';
import { LANGUAGES } from '../../src/utils/language';
import { setLanguage } from '../../src/i18n';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

describe('localized date formatting', () => {
  it('formats the day period compactly', () => {
    expect(formatDayShort(new Date(2026, 9, 22), shortMonths))
      .toBe('22 Oct 2026');
  });

  it('returns the localized month name for a month index', () => {
    expect(getMonthName(8)).toBe('August');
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

describe('formatDateRangeLines', () => {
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
