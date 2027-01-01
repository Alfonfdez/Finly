import CalendarModal from './CalendarModal';
import { useCalendarPicker } from '../hooks/useCalendarPicker';
import CalendarPickerArrows from './calendars/CalendarPickerArrows';
import CalendarPickerButton from './calendars/CalendarPickerButton';
import type { Period } from './calendars/types';

interface Props {
  period: Period;
  date: Date;
  onDateChange: (date: Date) => void;
  onRangeChange?: (start: Date, end: Date) => void;
  rangeStart?: Date;
  rangeEnd?: Date;
  visible?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export default function CalendarPicker({
  period, date, onDateChange, onRangeChange,
  rangeStart, rangeEnd, visible = false, onOpen, onClose,
}: Props) {
  const {
    labels, showNavigation, rangeLines, dateText, showNext, showJump,
    goBack, goForward, goToCurrent,
  } = useCalendarPicker({ period, date, onDateChange, rangeStart, rangeEnd });

  return (
    <>
      <CalendarPickerArrows
        showNavigation={showNavigation}
        showJump={showJump}
        showNext={showNext}
        labels={labels}
        goBack={goBack}
        goForward={goForward}
        goToCurrent={goToCurrent}
      >
        <CalendarPickerButton
          period={period}
          dateText={dateText}
          rangeLines={rangeLines}
          onOpen={onOpen}
        />
      </CalendarPickerArrows>

      <CalendarModal
        visible={visible}
        period={period}
        date={date}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        onSelectDate={onDateChange}
        onSelectRange={onRangeChange}
        onClose={() => onClose?.()}
      />
    </>
  );
}
