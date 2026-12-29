import { useCallback, memo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { type CategoryWithTotal, MAX_VISIBLE_TAGS } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import { isUntaggedTag } from '../utils/tagFilter';
import { formatAmount, formatPercentage, HIDDEN_BALANCE } from '../utils/currencyFormat';
import { badgeShapeFor } from '../utils/badgeShape';
import { LIST_BOTTOM_FAB_PADDING } from '../constants/layout';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ariaStateFrom } from '../utils/accessibility';
import { t, getDisplayCategoryName } from '../i18n';
import ListItemRow from './ListItemRow';
import TagChip from './TagChip';
import AmountText, { fitsRowSlot } from './AmountText';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { HIT_SLOP, THIN_BORDER_RADIUS, BORDER_WIDTH } from './componentStyles';

interface TagBreakdown {
  tag_id: number;
  name: string;
  total: number;
}

interface Props {
  categories: CategoryWithTotal[];
  onPress?: (category: CategoryWithTotal) => void;
  tagBreakdowns?: Map<number, TagBreakdown[]>;
  expandedCategoryIds?: Set<number>;
  onToggleExpand?: (id: number) => void;
  /** "Hide balances and totals" is on: show the mask instead of each category total. */
  hidden?: boolean;
}

function CategoryListInner({
  categories, onPress,
  tagBreakdowns, expandedCategoryIds, onToggleExpand,
  hidden = false,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const renderTagChips = useCallback((categoryId: number) => {
    if (!tagBreakdowns || !expandedCategoryIds || !onToggleExpand) return null;
    const tags = tagBreakdowns.get(categoryId);
    if (!tags || tags.length === 0) return null;

    const isExpanded = expandedCategoryIds.has(categoryId);
    const visibleTags = isExpanded ? tags : tags.slice(0, MAX_VISIBLE_TAGS);
    const hasMore = tags.length > MAX_VISIBLE_TAGS;

    return (
      <View style={styles.tagSection}>
        <View style={styles.tagChips}>
          {visibleTags.map((tag) => {
            const untagged = isUntaggedTag(tag.tag_id);
            return (
              <TagChip
                key={tag.tag_id}
                label={untagged ? labels.home_tag_untagged : tag.name}
                variant={untagged ? 'neutral' : 'primary'}
              />
            );
          })}
        </View>
        {hasMore && (
          <TouchableOpacity
            onPress={() => onToggleExpand(categoryId)}
            accessibilityRole="button"
            accessibilityState={{ expanded: isExpanded }}
            {...ariaStateFrom({ expanded: isExpanded })}
          >
            <Text style={[styles.viewAll, { color: c.primary, fontSize: fs(FONT_SIZES.tiny) }]}>
              {isExpanded ? labels.home_tag_show_less : labels.home_tag_view_all(tags.length)}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [tagBreakdowns, expandedCategoryIds, onToggleExpand, c, fs, labels]);

  const keyExtractor = useCallback((item: CategoryWithTotal) => item.id.toString(), []);

  const renderItem = useCallback(({ item }: { item: CategoryWithTotal }) => {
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
          shape={badgeShapeFor(config, 'category')}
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
        {renderTagChips(item.id)}
      </View>
    );
  }, [c, labels, fs, config, onPress, renderTagChips, hidden]);

  return (
    <FlatList
      data={categories}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      contentContainerStyle={LIST_BOTTOM_FAB_PADDING}
    />
  );
}

const PROGRESS_BAR_HEIGHT = 4;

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
  tagSection: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  tagChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xsMid,
  },
  viewAll: {
    marginTop: SPACING.xsMid,
    fontWeight: FONT_WEIGHTS.medium,
  },
});

const CategoryList = memo(CategoryListInner);
export default CategoryList;
