import { View, Text, ScrollView, StyleSheet } from 'react-native';
import type { Period } from './calendars/types';
import { FOOTER_LAYOUTS, PERIODS } from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useCalendarModalState } from '../hooks/useCalendarModalState';
import { ICONS } from '../constants/icons';
import type { Language } from '../i18n/en';
import type { StringKeyOf } from '../constants/types';
import CalendarModalPickers from './calendars/CalendarModalPickers';
import { MIN_DATE } from './calendars/calendarStyles';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalTitle from './ModalTitle';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface Props {
  visible: boolean;
  period: Period;
  date: Date;
  rangeStart?: Date;
  rangeEnd?: Date;
  minDate?: Date | null;
  maxDate?: Date | null;
  onSelectDate: (date: Date) => void;
  onSelectRange?: (start: Date, end: Date) => void;
  onClose: () => void;
}

const TITLE_KEYS: Record<Period, StringKeyOf<Language>> = {
  [PERIODS.day]: 'cal_select_day',
  [PERIODS.week]: 'cal_select_week',
  [PERIODS.month]: 'cal_select_month',
  [PERIODS.year]: 'cal_select_year',
  [PERIODS.custom]: 'cal_select_period',
};

export default function CalendarModal({
  visible, period, date, rangeStart, rangeEnd,
  minDate, maxDate,
  onSelectDate, onSelectRange, onClose,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const {
    tempDate, tempRangeStart, tempRangeEnd, setCustomSelectingEnd,
    labels, infoLines, okDisabled,
    handleSelect, handleRangeChange, handleOk, handleCancel,
  } = useCalendarModalState({
    visible, period, date, rangeStart, rangeEnd, minRangeStart: MIN_DATE, onSelectDate, onSelectRange, onClose,
  });

  return (
    <ModalShell
      visible={visible}
      onClose={handleCancel}
      maxWidth={380}
      padding={16}
      overlayPadding={12}
      maxHeight={'94%'}
      backgroundColor={c.background}
      shadow
    >
      <View style={styles.header}>
        <ModalTitle title={labels[TITLE_KEYS[period]]} icon={ICONS.calendar} align="left" style={styles.title} />
        <View style={styles.info}>
          <Text style={[styles.infoLine, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]} numberOfLines={1}>
            {infoLines[0]}
          </Text>
          <Text style={[styles.infoLine, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]} numberOfLines={1}>
            {infoLines[1] || ' '}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <CalendarModalPickers
          visible={visible}
          period={period}
          tempDate={tempDate}
          tempRangeStart={tempRangeStart}
          tempRangeEnd={tempRangeEnd}
          minDate={minDate}
          maxDate={maxDate}
          onSelect={handleSelect}
          onRangeChange={handleRangeChange}
          onSelectingEndChange={setCustomSelectingEnd}
        />
      </ScrollView>

      <ModalFooter
        layout={FOOTER_LAYOUTS.compact}
        cancelLabel={labels.cancel}
        confirmLabel={labels.cal_ok}
        onCancel={handleCancel}
        onConfirm={handleOk}
        confirmDisabled={okDisabled}
        borderTop
        verticalPadding={SPACING.md}
        textSize={FONT_SIZES.body}
        containerStyle={styles.buttons}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: SPACING.sm, alignItems: 'flex-start' },
  info: { width: '100%' },
  body: { flexShrink: 1 },
  bodyContent: { flexGrow: 1 },
  title: { marginBottom: SPACING.xxs },
  infoLine: { textAlign: 'left' },
  buttons: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
  },
});
