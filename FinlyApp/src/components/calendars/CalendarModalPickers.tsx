import type { Period } from './types';
import { PERIODS } from '../../constants/types';
import DayPicker from './DayPicker';
import WeekPicker from './WeekPicker';
import MonthGrid from './MonthGrid';
import YearGrid from './YearGrid';
import PeriodPicker from './PeriodPicker';

const PICKER_KEY = {
  open: 'open',
  closed: 'closed',
} as const;

interface Props {
  visible: boolean;
  period: Period;
  tempDate: Date;
  tempRangeStart: Date;
  tempRangeEnd: Date;
  minDate?: Date | null;
  maxDate?: Date | null;
  onSelect: (date: Date) => void;
  onRangeChange: (start: Date, end: Date) => void;
  onSelectingEndChange: (selecting: boolean) => void;
}

export default function CalendarModalPickers({
  visible, period, tempDate, tempRangeStart, tempRangeEnd,
  minDate, maxDate, onSelect, onRangeChange, onSelectingEndChange,
}: Props) {
  const pickerKey = visible ? PICKER_KEY.open : PICKER_KEY.closed;

  return (
    <>
      {period === PERIODS.day && (
        <DayPicker key={pickerKey} date={tempDate} onSelect={onSelect} minDate={minDate} maxDate={maxDate} />
      )}
      {period === PERIODS.week && (
        <WeekPicker key={pickerKey} date={tempDate} onSelect={onSelect} minDate={minDate} maxDate={maxDate} />
      )}
      {period === PERIODS.month && (
        <MonthGrid key={pickerKey} date={tempDate} onSelect={onSelect} minDate={minDate} maxDate={maxDate} />
      )}
      {period === PERIODS.year && (
        <YearGrid key={pickerKey} date={tempDate} onSelect={onSelect} minDate={minDate} maxDate={maxDate} />
      )}
      {period === PERIODS.custom && (
        <PeriodPicker
          key={pickerKey}
          tempStart={tempRangeStart}
          tempEnd={tempRangeEnd}
          onTempRangeChange={onRangeChange}
          onSelectingEndChange={onSelectingEndChange}
        />
      )}
    </>
  );
}
