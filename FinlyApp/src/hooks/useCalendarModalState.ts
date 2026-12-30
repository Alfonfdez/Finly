import { useState, useCallback } from 'react';
import { formatDateRangeLines, formatPeriodText, formatWeekRangeLines } from '../utils/dateFormat';
import { PERIODS, type Period } from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useResetOnOpen } from './useResetOnOpen';
import { t } from '../i18n';

interface Options {
  visible: boolean;
  period: Period;
  date: Date;
  rangeStart?: Date;
  rangeEnd?: Date;
  minRangeStart: Date;
  onSelectDate: (date: Date) => void;
  onSelectRange?: (start: Date, end: Date) => void;
  onClose: () => void;
}

export function useCalendarModalState({
  visible, period, date, rangeStart, rangeEnd, minRangeStart,
  onSelectDate, onSelectRange, onClose,
}: Options) {
  const [tempDate, setTempDate] = useState(date);
  const [tempRangeStart, setTempRangeStart] = useState(rangeStart ?? minRangeStart);
  const [tempRangeEnd, setTempRangeEnd] = useState(rangeEnd ?? new Date());
  const [customSelectingEnd, setCustomSelectingEnd] = useState(false);
  const { config } = useConfig();
  const labels = t();

  const infoLines: [string, string] = (() => {
    switch (period) {
      case PERIODS.week: {
        const lines = formatWeekRangeLines(tempDate, labels.months, config.firstDayOfWeek);
        return [lines.start, lines.end];
      }
      case PERIODS.custom: {
        const lines = formatDateRangeLines(
          tempRangeStart,
          tempRangeEnd,
          labels.months,
          labels.cal_range_start,
          labels.cal_range_end,
        );
        return [lines.start, customSelectingEnd ? '' : lines.end];
      }
      case PERIODS.day:
      case PERIODS.month:
      case PERIODS.year:
        return [formatPeriodText(period, tempDate, labels.months, config.firstDayOfWeek), ''];
    }
  })();

  const resetOnOpen = useCallback(() => {
    setTempDate(date);
    setTempRangeStart(rangeStart ?? minRangeStart);
    setTempRangeEnd(rangeEnd ?? new Date());
    setCustomSelectingEnd(false);
  }, [date, rangeStart, rangeEnd, minRangeStart]);
  useResetOnOpen(visible, resetOnOpen);

  const handleSelect = useCallback((d: Date) => {
    setTempDate(d);
  }, []);

  const handleRangeChange = useCallback((start: Date, end: Date) => {
    setTempRangeStart(start);
    setTempRangeEnd(end);
  }, []);

  const okDisabled = period === PERIODS.custom && customSelectingEnd;

  const handleOk = useCallback(() => {
    if (okDisabled) return;
    if (period === PERIODS.custom) {
      onSelectRange?.(tempRangeStart, tempRangeEnd);
    } else {
      onSelectDate(tempDate);
    }
    setCustomSelectingEnd(false);
    onClose();
  }, [okDisabled, period, tempDate, tempRangeStart, tempRangeEnd, onSelectDate, onSelectRange, onClose]);

  const handleCancel = useCallback(() => {
    setTempDate(date);
    setTempRangeStart(rangeStart ?? minRangeStart);
    setTempRangeEnd(rangeEnd ?? new Date());
    setCustomSelectingEnd(false);
    onClose();
  }, [date, rangeStart, rangeEnd, minRangeStart, onClose]);

  return {
    tempDate,
    tempRangeStart,
    tempRangeEnd,
    customSelectingEnd,
    setCustomSelectingEnd,
    labels,
    infoLines,
    okDisabled,
    handleSelect,
    handleRangeChange,
    handleOk,
    handleCancel,
  };
}
