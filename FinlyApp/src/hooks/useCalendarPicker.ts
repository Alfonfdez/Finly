import { useCallback } from 'react';
import { formatDayShort, formatDateRangeLines, formatWeekRange } from '../utils/dateFormat';
import { canGoForward, canJumpToCurrent, shiftPeriod } from '../utils/periodNavigation';
import { PERIODS, type Period } from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useToday } from './useToday';
import { t } from '../i18n';

interface Options {
  period: Period;
  date: Date;
  onDateChange: (date: Date) => void;
  rangeStart?: Date;
  rangeEnd?: Date;
}

export function useCalendarPicker({ period, date, onDateChange, rangeStart, rangeEnd }: Options) {
  const { config } = useConfig();
  const labels = t();
  const months = labels.months;
  const shortMonths = labels.months_short;
  // Read fresh on every render so "the current period" flips correctly after midnight.
  const today = useToday();
  const showNavigation = period !== PERIODS.custom;

  const rangeLines = period === PERIODS.custom
    ? formatDateRangeLines(
      rangeStart ?? new Date(today.getFullYear(), 0, 1),
      rangeEnd ?? today,
      months,
      labels.cal_range_start,
      labels.cal_range_end,
    )
    : null;

  const dateText = (() => {
    switch (period) {
      case PERIODS.day: return formatDayShort(date, shortMonths);
      case PERIODS.week: return formatWeekRange(date, shortMonths, config.firstDayOfWeek);
      case PERIODS.month: return `${months[date.getMonth()]} ${date.getFullYear()}`;
      case PERIODS.year: return date.getFullYear().toString();
      case PERIODS.custom: return '';
    }
  })();

  const showNext = showNavigation && canGoForward(period, date, today, config.firstDayOfWeek);
  const showJump = showNavigation && canJumpToCurrent(period, date, today, config.firstDayOfWeek);

  const goBack = useCallback(() => onDateChange(shiftPeriod(period, date, -1)), [onDateChange, period, date]);
  const goForward = useCallback(() => onDateChange(shiftPeriod(period, date, 1)), [onDateChange, period, date]);
  const goToCurrent = useCallback(() => onDateChange(new Date()), [onDateChange]);

  return {
    labels,
    showNavigation,
    rangeLines,
    dateText,
    showNext,
    showJump,
    goBack,
    goForward,
    goToCurrent,
  };
}
