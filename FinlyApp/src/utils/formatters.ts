import { t, tFor } from '../i18n';
import { roundTo2 } from './calculator';
import { PERIODS, TEXT_SIZES, DECIMAL_SEPARATORS, FIRST_DAYS, type DecimalSeparator, type FirstDay, type Period, type TextSize } from '../constants/types';
import { DAYS_PER_WEEK } from '../constants/calendar';
import { LANGUAGES, type Language } from './language';
import { DEFAULT_CURRENCY, getCurrencySymbol } from '../constants/currencies';
import { BACKUP_FILE_EXTENSION, BACKUP_FILE_PREFIX } from '../constants/backup';
import type { Config } from '../database/types';

export const HIDDEN_BALANCE = '•••••';

export const AMOUNT_SIGNS = {
  positive: '+',
  negative: '-',
} as const;

export function formatCurrency(amount: number, currency = DEFAULT_CURRENCY, separator: DecimalSeparator = DECIMAL_SEPARATORS.comma): string {
  const sign = amount < 0 ? AMOUNT_SIGNS.negative : '';
  const abs = roundTo2(Math.abs(amount));
  const integer = Math.floor(abs);
  const dec = Math.round((abs - integer) * 100);

  const thousandsSep = separator === ',' ? '.' : ',';
  const decSep = separator;

  const integerStr = integer.toString();
  const integerFmt = integerStr.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSep);
  const decStr = String(dec).padStart(2, '0');

  return `${sign}${integerFmt}${decSep}${decStr} ${getCurrencySymbol(currency)}`;
}

export function formatAmount(amount: number, config: Pick<Config, 'currency' | 'decimalSeparator'>): string {
  return formatCurrency(amount, config.currency, config.decimalSeparator);
}

export function formatSignedCurrency(amount: number, currency = DEFAULT_CURRENCY, separator: DecimalSeparator = DECIMAL_SEPARATORS.comma): string {
  const sign = amount >= 0 ? AMOUNT_SIGNS.positive : '';
  return `${sign}${formatCurrency(amount, currency, separator)}`;
}

interface FitFontSizeOptions {
  factor?: number;
  safety?: number;
  minSize?: number;
}

export function fitFontSize(
  text: string,
  baseSize: number,
  maxWidth: number,
  { factor = 0.6, safety = 0.95, minSize = 10 }: FitFontSizeOptions = {},
): number {
  const available = maxWidth * safety;
  const estimated = text.length * baseSize * factor;
  if (estimated <= available) return baseSize;
  return Math.max(minSize, Math.floor(available / (text.length * factor)));
}

export function formatDayShort(date: Date, shortMonths: string[]): string {
  return `${date.getDate()} ${shortMonths[date.getMonth()]} ${date.getFullYear()}`;
}

export function getMonthName(month: number): string {
  return t().months[month - 1] ?? '';
}

export function getMonthNameFor(month: number, language: Language): string {
  return tFor(language).months[month - 1] ?? '';
}

/** Percentage text using the configured decimal separator. */
export function formatPercentage(value: number, separator: DecimalSeparator = DECIMAL_SEPARATORS.comma): string {
  const text = value.toFixed(1);
  return separator === DECIMAL_SEPARATORS.dot ? text : text.replace('.', DECIMAL_SEPARATORS.comma);
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function weekStart(date: Date, firstDay: FirstDay = FIRST_DAYS.monday): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day < firstDay ? DAYS_PER_WEEK : 0) + day - firstDay;
  d.setDate(d.getDate() - diff);
  return startOfDay(d);
}

function weekEnd(date: Date, firstDay: FirstDay = FIRST_DAYS.monday): Date {
  const start = weekStart(date, firstDay);
  const end = new Date(start);
  end.setDate(end.getDate() + DAYS_PER_WEEK - 1);
  return endOfDay(end);
}

export function dayOffset(dayDate: Date, firstDay: FirstDay): number {
  const weekDay = dayDate.getDay();
  if (firstDay === FIRST_DAYS.monday) {
    return weekDay === 0 ? DAYS_PER_WEEK - 1 : weekDay - 1;
  }
  return weekDay;
}

function getPeriodRange(period: Period, date: Date, firstDay: FirstDay = FIRST_DAYS.monday): { start: Date; end: Date } {
  switch (period) {
    case PERIODS.day: {
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const end = endOfDay(start);
      return { start, end };
    }
    case PERIODS.week: {
      const start = weekStart(date, firstDay);
      const end = weekEnd(date, firstDay);
      return { start, end };
    }
    case PERIODS.month: {
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = endOfDay(new Date(date.getFullYear(), date.getMonth() + 1, 0));
      return { start, end };
    }
    case PERIODS.year: {
      const start = new Date(date.getFullYear(), 0, 1);
      const end = endOfDay(new Date(date.getFullYear(), 11, 31));
      return { start, end };
    }
    default: {
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = endOfDay(new Date(date));
      return { start, end };
    }
  }
}

export function resolvePeriodRange(
  period: Period,
  date: Date,
  custom: { start: Date; end: Date },
  firstDay: FirstDay = FIRST_DAYS.monday,
): { start: Date; end: Date } {
  return period === PERIODS.custom ? custom : getPeriodRange(period, date, firstDay);
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

export function formatDateLong(date: Date, language: Language): string {
  const day = date.getDate();
  const year = date.getFullYear();
  const monthName = getMonthNameFor(date.getMonth() + 1, language);

  if (language === LANGUAGES.en) {
    return `${monthName} ${day}, ${year}`;
  }
  if (language === LANGUAGES.fr || language === LANGUAGES.it) {
    return `${day} ${monthName.toLowerCase()} ${year}`;
  }
  if (language === LANGUAGES.de) {
    return `${day}. ${monthName} ${year}`;
  }
  if (language === LANGUAGES.ca) {
    const m = monthName.toLowerCase();
    const elided = /^[aeiouàèéíìòóúù]/.test(m) ? `d'${m}` : `de ${m}`;
    return `${day} ${elided} de ${year}`;
  }
  if (language === LANGUAGES.eu) {
    const m = monthName.toLowerCase();
    const monthPlural = m.endsWith('a') ? `${m}k` : m;
    return `${year}ko ${monthPlural} ${day}`;
  }
  return `${day} de ${monthName.toLowerCase()} de ${year}`;
}

export function formatDateForDB(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

/** The date part (`YYYY-MM-DD`) of a DB timestamp or an ISO string. */
export function datePart(timestamp: string): string {
  return timestamp.slice(0, 10);
}

export function formatDateTimeShort(date: Date, shortMonths: string[]): string {
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const day = date.getDate();
  const month = shortMonths[date.getMonth()];
  const year = date.getFullYear();
  return `${h}:${min} - ${day} ${month.toLowerCase()} ${year}`;
}

export function parseDbDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}:\d{2}(\.\d{3})?)?$/.test(value)) return new Date(0);
  const [datePart, timePart] = value.split(' ');
  const [year, month, day] = datePart.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return new Date(0);
  if (timePart) {
    // `created_at` has seconds, `updated_at` adds milliseconds (see DB_NOW).
    const [hours, minutes, secondsPart = '0'] = timePart.split(':');
    const [seconds, millis = '0'] = secondsPart.split('.');
    return new Date(
      year, month - 1, day,
      Number(hours), Number(minutes), Number(seconds), Number(millis),
    );
  }
  return new Date(year, month - 1, day);
}

export function dbTimestamp(): string {
  return formatDateForDB(new Date());
}

/** Whether a day is selectable within an inclusive [minDate, maxDate] window. Null/undefined bounds are open. */
export function isDateWithinBounds(date: Date, minDate?: Date | null, maxDate?: Date | null): boolean {
  const day = startOfDay(date).getTime();
  if (minDate && day < startOfDay(minDate).getTime()) return false;
  if (maxDate && day > endOfDay(maxDate).getTime()) return false;
  return true;
}

const FACTORS: Record<TextSize, number> = {
  [TEXT_SIZES.small]: 0.85,
  [TEXT_SIZES.medium]: 1.0,
  [TEXT_SIZES.large]: 1.15,
};

export function scaleFontSize(size: number, textSize: TextSize): number {
  return Math.round(size * FACTORS[textSize]);
}

export function formatWeekRange(date: Date, shortMonths: string[], firstDay: FirstDay = FIRST_DAYS.monday): string {
  const start = weekStart(date, firstDay);
  const end = weekEnd(date, firstDay);
  const startDay = start.getDate();
  const startMonth = shortMonths[start.getMonth()];
  const endDay = end.getDate();
  const endMonth = shortMonths[end.getMonth()];
  const startYear = start.getFullYear();
  const endYear = end.getFullYear();
  const showYears = startYear !== endYear;
  return `${startDay} ${startMonth}${showYears ? ` ${startYear}` : ''} – ${endDay} ${endMonth}${showYears ? ` ${endYear}` : ''}`;
}

export function formatWeekRangeLines(date: Date, months: string[], firstDay: FirstDay = FIRST_DAYS.monday): DateRangeLines {
  const start = weekStart(date, firstDay);
  const end = weekEnd(date, firstDay);
  return {
    start: `${start.getDate()} ${months[start.getMonth()]} ${start.getFullYear()}`,
    end: `${end.getDate()} ${months[end.getMonth()]} ${end.getFullYear()}`,
  };
}

export function formatPeriodText(
  period: Period,
  date: Date,
  months: string[],
  firstDay: FirstDay = FIRST_DAYS.monday,
): string {
  const m = months[date.getMonth()];
  switch (period) {
    case PERIODS.day: return `${date.getDate()} ${m} ${date.getFullYear()}`;
    case PERIODS.week: {
      const lines = formatWeekRangeLines(date, months, firstDay);
      return `${lines.start} – ${lines.end}`;
    }
    case PERIODS.month: return `${m} ${date.getFullYear()}`;
    case PERIODS.year: return date.getFullYear().toString();
    default: return '';
  }
}

export interface DateRangeLines {
  start: string;
  end: string;
}

/**
 * The custom period range split into two lines: the start date and the end date.
 * Full month names keep the range clear; the start year is only included when
 * the range crosses a year boundary.
 */
export function formatDateRangeLines(
  start: Date,
  end: Date,
  months: string[],
  formatStart: (day: number, month: string, year?: number) => string,
  formatEnd: (day: number, month: string, year: number) => string,
): DateRangeLines {
  const startYear = start.getFullYear();
  const endYear = end.getFullYear();
  return {
    start: formatStart(
      start.getDate(),
      months[start.getMonth()],
      startYear === endYear ? undefined : startYear,
    ),
    end: formatEnd(end.getDate(), months[end.getMonth()], endYear),
  };
}

export function escapeLikePattern(term: string): string {
  return term.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

export function backupFileName(now: Date = new Date()): string {
  // Local date: `toISOString()` is UTC and would name an early-morning export with
  // the previous day (and a late-night one with the next day west of UTC).
  const stamp = datePart(formatDateForDB(now));
  return `${BACKUP_FILE_PREFIX}${stamp}${BACKUP_FILE_EXTENSION}`;
}
