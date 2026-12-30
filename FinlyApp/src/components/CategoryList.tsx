import { useCallback, memo } from 'react';
import { FlatList } from 'react-native';
import { type CategoryWithTotal } from '../constants/types';
import { LIST_BOTTOM_FAB_PADDING } from '../constants/layout';
import CategoryListRow, { type TagBreakdown } from './categoryList/CategoryListRow';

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
  const keyExtractor = useCallback((item: CategoryWithTotal) => item.id.toString(), []);

  const renderItem = useCallback(({ item }: { item: CategoryWithTotal }) => {
    if (!tagBreakdowns || !expandedCategoryIds || !onToggleExpand) {
      return <CategoryListRow item={item} onPress={onPress} hidden={hidden} />;
    }
    return (
      <CategoryListRow
        item={item}
        onPress={onPress}
        hidden={hidden}
        tags={tagBreakdowns.get(item.id)}
        expanded={expandedCategoryIds.has(item.id)}
        onToggleExpand={() => onToggleExpand(item.id)}
      />
    );
  }, [onPress, hidden, tagBreakdowns, expandedCategoryIds, onToggleExpand]);

  return (
    <FlatList
      data={categories}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      contentContainerStyle={LIST_BOTTOM_FAB_PADDING}
    />
  );
}

const CategoryList = memo(CategoryListInner);
export default CategoryList;
