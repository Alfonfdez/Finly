import { View, Text, StyleSheet } from 'react-native';
import { type CategoryWithTotal } from '../../constants/types';
import { ICON_SIZES } from '../../constants/icons';
import { formatAmount, formatPercentage, HIDDEN_BALANCE } from '../../utils/currencyFormat';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t, getDisplayCategoryName } from '../../i18n';
import ListItemRow from '../ListItemRow';
import AmountText, { fitsRowSlot } from '../AmountText';
import CategoryTagChips from './CategoryTagChips';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { HIT_SLOP, THIN_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';

export interface TagBreakdown {
  tag_id: number;
  name: string;
  total: number;
}

interface Props {
  item: CategoryWithTotal;
  onPress?: (category: CategoryWithTotal) => void;
  hidden: boolean;
  tags?: TagBreakdown[];
  expanded?: boolean;
  onToggleExpand?: () => void;
}

const PROGRESS_BAR_HEIGHT = 4;

export default function CategoryListRow({
  item, onPress, hidden, tags, expanded = false, onToggleExpand,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const displayName = getDisplayCategoryName(item);
  const totalText = hidden ? HIDDEN_BALANCE : formatAmount(item.total, config);
  // A total wider than the right slot gets its own line under the bar: the
  // percentage keeps the slot and the number is never split in half.
  const wideTotal = !fitsRowSlot(totalText, fs(FONT_SIZES.body));

  return (
    <View style={[styles.itemWrapper, { borderBottomColor: c.border }]}>
      <ListItemRow
        title={displayName}
        icon={item.icon}
        color={item.color}
        shape={badgeShapeFor(config, BADGE_KINDS.category)}
        badgeSize={40}
        badgeIconSize={ICON_SIZES.control}
        badgeRadius={12}
        middle={(
          <>
            <View style={[styles.barBackground, { backgroundColor: c.surface }]}>
              <View style={[styles.barFill, { width: `${Math.min(item.percentage, 100)}%`, backgroundColor: item.color }]} />
            </View>
            {wideTotal && (
              <AmountText
                text={totalText}
                size={fs(FONT_SIZES.body)}
                color={hidden ? c.textSecondary : c.text}
                style={styles.totalOwnLine}
                lines={1}
              />
            )}
          </>
        )}
        right={
          <View style={styles.amounts}>
            {!wideTotal && (
              <AmountText
                text={totalText}
                size={fs(FONT_SIZES.body)}
                color={hidden ? c.textSecondary : c.text}
                style={styles.total}
              />
            )}
            <Text style={[styles.percentage, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>{formatPercentage(item.percentage, config.decimalSeparator)}%</Text>
          </View>
        }
        onPress={() => onPress?.(item)}
        accessibilityLabel={`${labels.a11y_category} ${displayName}, ${formatPercentage(item.percentage, config.decimalSeparator)}%`}
        hitSlop={HIT_SLOP}
      />
      {tags && tags.length > 0 && onToggleExpand && (
        <CategoryTagChips tags={tags} expanded={expanded} onToggleExpand={onToggleExpand} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  itemWrapper: {
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  barBackground: { height: PROGRESS_BAR_HEIGHT, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden', marginTop: SPACING.xsMid },
  barFill: { height: '100%', borderRadius: THIN_BORDER_RADIUS },
  amounts: { alignItems: 'flex-end', marginLeft: SPACING.md },
  total: { fontWeight: FONT_WEIGHTS.semibold },
  totalOwnLine: { fontWeight: FONT_WEIGHTS.semibold, alignSelf: 'flex-end', marginTop: SPACING.xs },
  percentage: { marginTop: SPACING.xxs },
});
