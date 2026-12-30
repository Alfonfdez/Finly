import type { ComponentProps } from 'react';
import AccountModal from '../AccountModal';
import CalendarModal from '../CalendarModal';
import CalculatorModal from '../CalculatorModal';

interface Props {
  modalAccountVisible: boolean;
  selectableAccounts: ComponentProps<typeof AccountModal>['accounts'];
  accountId: number | undefined;
  onSelectAccount: (id: number) => void;
  onCloseAccount: () => void;
  modalCalendarVisible: boolean;
  day: Date;
  ruleMode?: boolean;
  onSelectDay: (date: Date) => void;
  onCloseCalendar: () => void;
  modalRepeatEndVisible: boolean;
  repeatEnd: Date | null;
  repeatMinDate: Date;
  onSelectRepeatEnd: (date: Date) => void;
  onCloseRepeatEnd: () => void;
  calculatorVisible: boolean;
  onCalculatorAccept: (result: string) => void;
  onCalculatorCancel: () => void;
}

export default function TransactionFormModals({
  modalAccountVisible,
  selectableAccounts,
  accountId,
  onSelectAccount,
  onCloseAccount,
  modalCalendarVisible,
  day,
  ruleMode,
  onSelectDay,
  onCloseCalendar,
  modalRepeatEndVisible,
  repeatEnd,
  repeatMinDate,
  onSelectRepeatEnd,
  onCloseRepeatEnd,
  calculatorVisible,
  onCalculatorAccept,
  onCalculatorCancel,
}: Props) {
  return (
    <>
      <AccountModal
        visible={modalAccountVisible}
        accounts={selectableAccounts}
        selectedId={accountId}
        onSelect={onSelectAccount}
        onClose={onCloseAccount}
      />

      <CalendarModal
        visible={modalCalendarVisible}
        period="day"
        date={day}
        maxDate={ruleMode ? null : undefined}
        onSelectDate={onSelectDay}
        onClose={onCloseCalendar}
      />

      <CalendarModal
        visible={modalRepeatEndVisible}
        period="day"
        date={repeatEnd ?? repeatMinDate}
        minDate={repeatMinDate}
        maxDate={null}
        onSelectDate={onSelectRepeatEnd}
        onClose={onCloseRepeatEnd}
      />

      <CalculatorModal
        visible={calculatorVisible}
        onAccept={onCalculatorAccept}
        onCancel={onCalculatorCancel}
      />
    </>
  );
}
