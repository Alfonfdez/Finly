import { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDayShort, formatDateRangeLines, formatWeekRange } from '../utils/formatters';
import { canGoForward, canJumpToCurrent, shiftPeriod } from '../utils/periodNavigation';
import CalendarModal from './CalendarModal';
import type { Period } from './calendars/types';
import { PERIODS } from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useToday } from '../hooks/useToday';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import DateIcon from './DateIcon';
import { BUTTON_BORDER_RADIUS, MIN_TOUCH_TARGET, TOUCH_TARGET_STYLE, HIT_SLOP } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

/** Both side slots share this width, so the date stays centred and the arrows never shift it. */
const ARROW_SLOT = 76;
/** The jump and next arrows split the right slot, so both stay inside it. */
const ARROW_BOX = ARROW_SLOT / 2;
/**
 * Web ignores `hitSlop` (react-native-web dropped it), so each arrow's own box
 * must reach the 44dp target. The negative margin keeps the 38dp layout width:
 * only the touch area grows, so the slot and the centred date stay put.
 */
const ARROW_TOUCH = MIN_TOUCH_TARGET;
const ARROW_TOUCH_INSET = (ARROW_TOUCH - ARROW_BOX) / 2;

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
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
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

  return (
    <>
      <View style={styles.row}>
        {showNavigation && (
          <View style={styles.slot}>
            <TouchableOpacity
              onPress={goBack}
              hitSlop={HIT_SLOP}
              style={TOUCH_TARGET_STYLE}
              accessibilityRole="button"
              accessibilityLabel={labels.a11y_previous_period}
            >
              <Ionicons name={ICONS.chevronBack} size={ICON_SIZES.header} color={c.primary} />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.center}>
          <TouchableOpacity
            style={[styles.button, period === PERIODS.custom && styles.buttonCustom, { backgroundColor: c.surface }]}
            onPress={onOpen}
            accessibilityRole="button"
            accessibilityLabel={rangeLines ? `${rangeLines.start}, ${rangeLines.end}` : dateText}
          >
            <DateIcon kind="calendar" size={ICON_SIZES.inline} color={c.primary} />
            {rangeLines ? (
              <View style={styles.rangeText}>
                <Text style={[styles.text, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>{rangeLines.start}</Text>
                <Text style={[styles.text, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>{rangeLines.end}</Text>
              </View>
            ) : (
              <Text style={[styles.text, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>{dateText}</Text>
            )}
          </TouchableOpacity>
        </View>

        {showNavigation && (
          <View style={[styles.slot, styles.slotRight]}>
            {showJump && (
              <TouchableOpacity
                onPress={goToCurrent}
                style={[styles.jumpButton, styles.arrowBox]}
                accessibilityRole="button"
                accessibilityLabel={labels.a11y_go_to_current_period}
              >
                <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.header} color={c.primary} />
                <Ionicons
                  name={ICONS.chevronForwardOutline}
                  size={ICON_SIZES.header}
                  color={c.primary}
                  style={styles.jumpOverlap}
                />
              </TouchableOpacity>
            )}
            {showNext && (
              <TouchableOpacity
                onPress={goForward}
                style={styles.arrowBox}
                accessibilityRole="button"
                accessibilityLabel={labels.a11y_next_period}
              >
                <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.header} color={c.primary} />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginVertical: SPACING.xs,
  },
  slot: {
    width: ARROW_SLOT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  slotRight: {
    justifyContent: 'flex-end',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  buttonCustom: {
    maxWidth: '100%',
  },
  text: { fontWeight: FONT_WEIGHTS.semibold, textAlign: 'center', flexShrink: 1 },
  rangeText: { flexShrink: 1, minWidth: 0 },
  jumpButton: { flexDirection: 'row', alignItems: 'center' },
  arrowBox: {
    width: ARROW_TOUCH,
    minHeight: MIN_TOUCH_TARGET,
    marginHorizontal: -ARROW_TOUCH_INSET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpOverlap: { marginLeft: -12 },
});
