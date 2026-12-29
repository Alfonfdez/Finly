import { t, tFor } from '../i18n';
import { FIRST_DAYS, PERIODS, type FirstDay, type Period } from '../constants/types';
import { LANGUAGES, type Language } from './language';
import { weekEnd, weekStart } from './dateMath';

export function formatDayShort(date: Date, shortMonths: string[]): string {
  return `${date.getDate()} ${shortMonths[date.getMonth()]} ${date.getFullYear()}`;
}

export function getMonthName(month: number): string {
  return t().months[month - 1] ?? '';
}

export function getMonthNameFor(month: number, language: Language): string {
  return tFor(language).months[month - 1] ?? '';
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

export function formatDateTimeShort(date: Date, shortMonths: string[]): string {
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const day = date.getDate();
  const month = shortMonths[date.getMonth()];
  const year = date.getFullYear();
  return `${h}:${min} - ${day} ${month.toLowerCase()} ${year}`;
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
