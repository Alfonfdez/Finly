import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t, getDisplayCategoryName } from '../../i18n';
import IconBadge from '../IconBadge';
import { BADGE_SIZES } from '../componentStyles';
import SelectionCheckbox from '../SelectionCheckbox';
import DateIcon from '../DateIcon';
import { ariaPressed, ariaStateFrom } from '../../utils/accessibility';
import { BADGE_SHAPES } from '../../constants/types';
import { formatDateLong, formatDayShort } from '../../utils/dateFormat';
import { parseDbDate } from '../../utils/dbDates';
import { fromDateOnly } from '../../utils/dateMath';
import { recurrenceSummary } from '../../utils/recurrenceSummary';
import type { Category, RecurringRule } from '../../database/types';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { ICON_SIZES } from '../../constants/icons';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { ALPHA_BADGE } from '../../constants/alpha';

interface Props {
  rule: RecurringRule;
  category?: Category;
  count: number;
  isEnded: boolean;
  onPress: () => void;
  selectMode?: boolean;
  selected?: boolean;
}

export default function RecurringRowInfo({
  rule, category, count, isEnded, onPress, selectMode, selected,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const created = parseDbDate(rule.created_at);
  const createdText = formatDayShort(created, labels.months_short);

  return (
    <TouchableOpacity
      style={styles.left}
      onPress={onPress}
      accessibilityRole={selectMode ? 'checkbox' : 'button'}
      accessibilityLabel={rule.name}
      accessibilityState={selectMode ? { checked: !!selected } : undefined}
      {...(selectMode ? ariaStateFrom({ checked: !!selected }) : ariaPressed(selected))}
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
          size={BADGE_SIZES.row}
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
            style={[styles.dateText, { color: isEnded ? c.textSecondary : c.text, fontSize: fs(FONT_SIZES.tiny) }]}
            numberOfLines={1}
          >
            {isEnded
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
  );
}

const styles = StyleSheet.create({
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
});
