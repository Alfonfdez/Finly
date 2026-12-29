import { memo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Transaction, Category } from '../database/types';
import { formatAmount, AMOUNT_SIGNS } from '../utils/currencyFormat';
import { getMonthName } from '../utils/dateFormat';
import { parseDbDate } from '../utils/dbDates';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { getDisplayCategoryName } from '../i18n';
import { BADGE_SHAPES, TRANSACTION_TYPES } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import ListItemRow from './ListItemRow';
import AmountText, { fitsRowSlot } from './AmountText';
import SelectionCheckbox from './SelectionCheckbox';
import DateIcon from './DateIcon';
import TagChip from './TagChip';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_BADGE } from '../constants/alpha';

interface TransactionRowProps {
  tx: Transaction;
  category?: Category;
  tags?: { tag_id: number; name: string }[];
  recurringName?: string;
  onPress?: (transactionId: number) => void;
  selectMode?: boolean;
  selected?: boolean;
  /** Amount sorting renders a flat list, so the row carries its own date. */
  showDate?: boolean;
}

export const TransactionRow = memo(function TransactionRow({ tx, category, tags, recurringName, onPress, selectMode, selected, showDate }: TransactionRowProps) {
  const { config, activeColors: c } = useConfig();
  const fs = useFontSize();

  const handlePress = useCallback(() => onPress?.(tx.id), [onPress, tx.id]);

  const checkbox = selectMode ? <SelectionCheckbox selected={!!selected} /> : undefined;

  const hasRecurring = tx.recurring_rule_id != null;
  const hasTags = !!tags && tags.length > 0;
  const signedAmount = `${tx.type === TRANSACTION_TYPES.income ? AMOUNT_SIGNS.positive : AMOUNT_SIGNS.negative}${formatAmount(tx.amount, config)}`;
  // A value wider than the right slot gets its own line, right-aligned under
  // the category: the platform would otherwise break the number in half.
  const wideAmount = !fitsRowSlot(signedAmount, fs(FONT_SIZES.label));
  // One readable sentence: badge/chevron glyphs stay out and the parts are separated.
  const accessibilityLabel = [
    category ? getDisplayCategoryName(category) : '',
    showDate ? formatDateHeader(tx.date) : '',
    tx.description ?? '',
    ...(tags?.map(tag => tag.name) ?? []),
    hasRecurring ? recurringName ?? '' : '',
    signedAmount,
  ].filter(Boolean).join(', ');

  return (
    <ListItemRow
      title={category ? getDisplayCategoryName(category) : ''}
      subtitle={tx.description ?? undefined}
      subtitleLines={2}
      meta={showDate ? (
        <View style={styles.dateMeta}>
          <DateIcon kind="calendar" size={ICON_SIZES.mark} />
          <Text style={[styles.rowDate, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
            {formatDateHeader(tx.date)}
          </Text>
        </View>
      ) : undefined}
      icon={category?.icon}
      color={category?.color}
      shape={BADGE_SHAPES.circle}
      badgeSize={36}
      badgeIconSize={ICON_SIZES.action}
      badgeAlpha={ALPHA_BADGE}
      accessibilityState={selectMode ? { selected } : undefined}
      accessibilityLabel={accessibilityLabel}
      leading={checkbox}
      middle={(hasRecurring || hasTags || wideAmount) ? (
        <>
          {hasTags && (
            <View style={styles.tagsRow}>
              {tags?.map((tag) => (
                <TagChip key={tag.tag_id} label={tag.name} />
              ))}
            </View>
          )}
          {hasRecurring && (
            <View style={styles.recurringBadge}>
              <Ionicons name={ICONS.repeat} size={ICON_SIZES.inline} color={c.primary} />
              {recurringName ? (
                <Text style={[styles.recurringName, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]} numberOfLines={1}>
                  {recurringName}
                </Text>
              ) : null}
            </View>
          )}
          {wideAmount && (
            <AmountText
              text={signedAmount}
              size={fs(FONT_SIZES.label)}
              color={tx.type === TRANSACTION_TYPES.income ? c.green : c.red}
              style={styles.amountOwnLine}
              lines={1}
            />
          )}
        </>
      ) : undefined}
      right={wideAmount ? undefined : (
        <AmountText
          text={signedAmount}
          size={fs(FONT_SIZES.label)}
          color={tx.type === TRANSACTION_TYPES.income ? c.green : c.red}
          style={styles.amount}
        />
      )}
      divider
      activeOpacity={0.6}
      onPress={handlePress}
    />
  );
});

export const TransactionDateHeader = memo(function TransactionDateHeader({ date }: { date: string }) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.dateHeaderRow}>
      <DateIcon kind="calendar" size={ICON_SIZES.small} />
      <Text style={[styles.dateHeader, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
        {formatDateHeader(date)}
      </Text>
    </View>
  );
});

function formatDateHeader(dateStr: string): string {
  const d = parseDbDate(dateStr);
  const day = d.getDate();
  const month = getMonthName(d.getMonth() + 1);
  const year = d.getFullYear();
  const currentYear = new Date().getFullYear();
  if (year === currentYear) {
    return `${day} ${month}`;
  }
  return `${day} ${month} ${year}`;
}

const styles = StyleSheet.create({
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  dateHeader: {
    fontWeight: FONT_WEIGHTS.semibold,
    flexShrink: 1,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
    maxWidth: '100%',
  },
  dateMeta: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.xxs },
  rowDate: { fontWeight: FONT_WEIGHTS.semibold },
  recurringName: {
    fontWeight: FONT_WEIGHTS.medium,
    flexShrink: 1,
  },
  amount: { fontWeight: FONT_WEIGHTS.bold },
  amountOwnLine: { fontWeight: FONT_WEIGHTS.bold, alignSelf: 'flex-end', marginTop: SPACING.xs },
});
