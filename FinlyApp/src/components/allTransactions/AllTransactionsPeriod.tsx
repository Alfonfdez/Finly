import PeriodTabs from '../PeriodTabs';
import CalendarPicker from '../CalendarPicker';
import type { Period } from '../../constants/types';

interface Props {
  activePeriod: Period;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onPeriodChange: (period: Period) => void;
  onRangeChange: (start: Date, end: Date) => void;
  rangeStart: Date;
  rangeEnd: Date;
  calendarVisible: boolean;
  onOpenCalendar: () => void;
  onCloseCalendar: () => void;
}

export default function AllTransactionsPeriod({
  activePeriod,
  selectedDate,
  onDateChange,
  onPeriodChange,
  onRangeChange,
  rangeStart,
  rangeEnd,
  calendarVisible,
  onOpenCalendar,
  onCloseCalendar,
}: Props) {
  return (
    <>
      <PeriodTabs active={activePeriod} onChange={onPeriodChange} />
      <CalendarPicker
        period={activePeriod}
        date={selectedDate}
        onDateChange={onDateChange}
        onRangeChange={onRangeChange}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        visible={calendarVisible}
        onOpen={onOpenCalendar}
        onClose={onCloseCalendar}
      />
    </>
  );
}
