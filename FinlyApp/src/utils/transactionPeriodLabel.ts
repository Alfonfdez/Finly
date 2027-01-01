import { PERIODS, type Period } from '../constants/types';
import type { Language } from '../constants/languages';
import { tFor } from '../i18n';
import { formatDateLong, getMonthNameFor } from './dateFormat';
import { parseDbDate } from './dbDates';

export interface TransactionPeriodLabelParams {
  period?: Period;
  startDate?: string;
  endDate?: string;
  language: Language;
}

/** The period line shown in the category drill-down header. */
export function formatTransactionPeriodLabel({
  period = PERIODS.day,
  startDate,
  endDate,
  language,
}: TransactionPeriodLabelParams): string | null {
  const start = startDate ? parseDbDate(startDate) : null;
  if (!start) return null;

  const labels = tFor(language);
  const typeLabel = (() => {
    switch (period) {
      case PERIODS.week: return labels.period_week;
      case PERIODS.month: return labels.period_month;
      case PERIODS.year: return labels.period_year;
      case PERIODS.custom: return labels.period_period;
      case PERIODS.day:
      default: return labels.period_day;
    }
  })();

  if (period === PERIODS.year) {
    return `${typeLabel} · ${start.getFullYear()}`;
  }
  if (period === PERIODS.month) {
    return `${typeLabel} · ${getMonthNameFor(start.getMonth() + 1, language)} ${start.getFullYear()}`;
  }
  if (period === PERIODS.custom || period === PERIODS.week) {
    const end = endDate ? parseDbDate(endDate) : null;
    if (end) {
      return `${typeLabel} · ${formatDateLong(start, language)} – ${formatDateLong(end, language)}`;
    }
  }
  return `${typeLabel} · ${formatDateLong(start, language)}`;
}
