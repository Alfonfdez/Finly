import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useToday } from '../hooks/useToday';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { t } from '../i18n';
import { isSameDay } from '../utils/formatters';
import { withAlpha } from '../utils/color';
import { ariaPressed } from '../utils/accessibility';
import FormSectionHeader from './form/FormSectionHeader';
import { CARD_BORDER_RADIUS, HIT_SLOP, BORDER_WIDTH } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_SOFT } from '../constants/alpha';

interface Props {
  selectedDate: Date;
  onSelect: (date: Date) => void;
  onOpenCalendar: () => void;
  title?: string;
}

export default function DaySelector({ selectedDate, onSelect, onOpenCalendar, title }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const today = useToday();
  const { yesterday, dayBeforeYesterday } = useMemo(() => {
    const y = new Date(today);
    y.setDate(today.getDate() - 1);
    const d = new Date(today);
    d.setDate(today.getDate() - 2);
    return { yesterday: y, dayBeforeYesterday: d };
  }, [today]);

  const isToday = isSameDay(selectedDate, today);
  const isYesterday = isSameDay(selectedDate, yesterday);
  const isOtherSelected = !isToday && !isYesterday;

  const formatShortDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = labels.months_short[date.getMonth()];
    return `${day} ${month}`;
  };

  const formatLongDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = labels.months_short[date.getMonth()];
    const year = date.getFullYear();
    const isCurrentYear = year === today.getFullYear();
    return isCurrentYear ? `${day} ${month}` : `${day} ${month} ${year}`;
  };

  const thirdDate = isOtherSelected ? selectedDate : dayBeforeYesterday;
  const isThirdSelected = isOtherSelected;

  const renderOption = (date: Date, label: string, isSelected: boolean, isDynamic = false) => (
    <TouchableOpacity
      style={[
        styles.option,
        { backgroundColor: isSelected ? withAlpha(c.primary, ALPHA_SOFT) : c.surface },
        isSelected && { borderWidth: BORDER_WIDTH.thick, borderColor: c.primary },
      ]}
      onPress={() => onSelect(date)}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      {...ariaPressed(isSelected)}
    >
      <Text style={[styles.date, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>
        {isDynamic ? formatLongDate(date) : formatShortDate(date)}
      </Text>
      <Text style={[styles.label, { color: isSelected ? c.primary : c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FormSectionHeader
        title={title ?? labels.add_date}
        icon={ICONS.calendar}
        right={
          <TouchableOpacity
            style={styles.calendarButton}
            onPress={onOpenCalendar}
            accessibilityRole="button"
            accessibilityLabel={labels.cal_select_day}
            hitSlop={HIT_SLOP}
          >
            <Ionicons name={ICONS.calendar} size={ICON_SIZES.control} color={c.primary} accessible={false} />
          </TouchableOpacity>
        }
      />
      <View style={styles.grid}>
        {renderOption(today, labels.add_today, isToday)}
        {renderOption(yesterday, labels.add_yesterday, isYesterday)}
        {renderOption(
          thirdDate,
          isThirdSelected ? labels.add_selected : labels.add_day_before,
          isThirdSelected,
          true,
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  calendarButton: {
    padding: SPACING.xs,
  },
  grid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: CARD_BORDER_RADIUS,
  },
  date: {
    fontWeight: FONT_WEIGHTS.bold,
    marginBottom: SPACING.xxs,
    textAlign: 'center',
  },
  label: {
    fontWeight: FONT_WEIGHTS.medium,
    textAlign: 'center',
  },
});
