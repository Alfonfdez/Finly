import { memo } from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t, getDisplayCategoryName } from '../i18n';
import IconBadge from './IconBadge';
import SelectionCheckbox from './SelectionCheckbox';
import DateIcon from './DateIcon';
import AmountText from './AmountText';
import { DISABLED_CONTROL_OPACITY, switchColors, BORDER_WIDTH } from './componentStyles';
import { ariaPressed, ariaStateFrom } from '../utils/accessibility';
import { BADGE_SHAPES, RECURRING_STATUSES, TRANSACTION_TYPES } from '../constants/types';
import { formatAmount } from '../utils/currencyFormat';
import { formatDateLong } from '../utils/dateFormat';
import { parseDbDate } from '../utils/dbDates';
import { fromDateOnly } from '../utils/dateMath';
import { recurringStatus } from '../utils/recurrence';
import { recurrenceSummary } from '../utils/recurrenceSummary';
import type { Category, RecurringRule } from '../database/types';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_BADGE } from '../constants/alpha';

interface Props {
  rule: RecurringRule;
  category?: Category;
  count: number;
  /** Today as a date-only string (shared by the list to avoid recomputing per row). */
  today: string;
  onPress: () => void;
  onToggleActive: (value: boolean) => void;
  /** The pause/resume write is in flight: keep the switch from firing again. */
  busy?: boolean;
  selectMode?: boolean;
  selected?: boolean;
}

function RecurringRow({ rule, category, count, today, onPress, onToggleActive, busy = false, selectMode, selected }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const isIncome = rule.type === TRANSACTION_TYPES.income;
  const status = recurringStatus(rule, today);
  const active = status === RECURRING_STATUSES.active;
  const ended = status === RECURRING_STATUSES.ended;
  const created = parseDbDate(rule.created_at);
  const createdText = `${created.getDate()} ${labels.months_short[created.getMonth()]} ${created.getFullYear()}`;

  return (
    <View style={[styles.row, { borderBottomColor: c.border }]}>
      <TouchableOpacity
        style={styles.left}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={rule.name}
        accessibilityState={selectMode ? { selected } : undefined}
        {...ariaPressed(selectMode ? selected : undefined)}
      >
        {selectMode && (
          <View style={styles.checkbox}>
            <SelectionCheckbox selected={!!selected} />
          </View>
        )}
        {category && (
          <IconBadge
            icon={category.icon}
            color={category.color}
            shape={BADGE_SHAPES.circle}
            size={36}
            iconSize={ICON_SIZES.action}
            backgroundAlpha={ALPHA_BADGE}
            style={styles.badge}
          />
        )}
        <View style={styles.info}>
          <Text style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.label) }]} numberOfLines={2}>
            {rule.name}
          </Text>
          <Text
            style={[styles.subtitle, { color: c.primary, fontSize: fs(FONT_SIZES.small) }]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {recurrenceSummary(rule, config.language)}
          </Text>
          <View style={styles.dateRow}>
            <DateIcon kind="calendar" size={ICON_SIZES.mark} />
            <Text
              style={[styles.dateText, { color: ended ? c.textSecondary : c.text, fontSize: fs(FONT_SIZES.tiny) }]}
              numberOfLines={1}
            >
              {ended
                ? labels.recurring_ended
                : labels.recurring_next_due(formatDateLong(fromDateOnly(rule.next_due), config.language))}
            </Text>
          </View>
          <Text style={[styles.meta, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]} numberOfLines={1}>
            {category ? `${getDisplayCategoryName(category)} · ` : ''}
            {labels.recurring_transactions_count(count)}
          </Text>
          <View style={styles.dateRow}>
            <DateIcon kind="time" size={ICON_SIZES.meta} />
            <Text style={[styles.dateText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]} numberOfLines={1}>
              {labels.recurring_created_on(createdText)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
      <View style={styles.right}>
        <AmountText
          text={`${isIncome ? '+' : '-'}${formatAmount(rule.amount, config)}`}
          size={fs(FONT_SIZES.label)}
          color={isIncome ? c.green : c.red}
          style={styles.amount}
        />
        <View style={styles.activeRow}>
          <Text style={[styles.activeLabel, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
            {ended ? labels.recurring_ended : active ? labels.recurring_active : labels.recurring_paused}
          </Text>
          {!selectMode && (
            <Switch
              value={ended ? false : active}
              onValueChange={onToggleActive}
              disabled={ended || busy}
              accessibilityLabel={ended ? labels.recurring_ended : active ? labels.recurring_active : labels.recurring_paused}
              accessibilityState={{ checked: ended ? false : active, disabled: ended || busy }}
              {...ariaStateFrom({ checked: ended ? false : active, disabled: ended || busy })}
              style={ended || busy ? styles.switchDisabled : undefined}
              {...switchColors(c)}
            />
          )}
        </View>
      </View>
    </View>
  );
}

export default memo(RecurringRow);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    marginRight: SPACING.md,
  },
  checkbox: {
    marginRight: SPACING.smMid,
  },
  info: {
    flex: 1,
  },
  title: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  subtitle: {
    marginTop: SPACING.xxs,
    fontWeight: FONT_WEIGHTS.medium,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xxs,
  },
  dateText: {
    flexShrink: 1,
  },
  meta: {
    marginTop: SPACING.xxs,
  },
  right: {
    alignItems: 'flex-end',
    gap: SPACING.xs,
    marginLeft: SPACING.sm,
    flexShrink: 0,
    maxWidth: '48%',
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
  },
  activeLabel: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  switchDisabled: {
    opacity: DISABLED_CONTROL_OPACITY,
  },
  amount: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
