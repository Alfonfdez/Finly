import { useCallback, memo } from 'react';
import { View, StyleSheet } from 'react-native';
import type { Category } from '../database/types';
import { useConfig } from '../context/ConfigContext';
import { t, getDisplayCategoryName } from '../i18n';
import { BADGE_SHAPES } from '../constants/types';
import { ICONS } from '../constants/icons';
import { BADGE_KINDS, badgeShapeFor } from '../utils/badgeShape';
import CategoryTile from './CategoryTile';
import FormSectionHeader from './form/FormSectionHeader';
import { SPACING } from '../constants/spacing';

interface Props {
  categories: Category[];
  selectedCategory: number | null;
  selectedIds?: ReadonlySet<number>;
  /** Optional per-category usage count shown on the tile (Categories screen). */
  counts?: ReadonlyMap<number, number>;
  onSelect: (id: number) => void;
  onAddMore: () => void;
  showAddMore?: boolean;
  addMoreLabel?: string;
  hideTitle?: boolean;
}

function CategoryGridInner({ categories, selectedCategory, onSelect, onAddMore, showAddMore = true, addMoreLabel, hideTitle = false, selectedIds, counts }: Props) {
  const { activeColors: c, config } = useConfig();
  const labels = t();

  const renderCategory = useCallback((cat: Category) => {
    const categoryName = getDisplayCategoryName(cat);
    const multiSelected = selectedIds?.has(cat.id) ?? false;
    const count = counts?.get(cat.id);

    return (
      <CategoryTile
        key={cat.id}
        icon={cat.icon}
        color={cat.color}
        shape={badgeShapeFor(config, BADGE_KINDS.category)}
        label={categoryName}
        selected={selectedIds ? multiSelected : cat.id === selectedCategory}
        selectMode={!!selectedIds}
        count={count}
        onPress={() => onSelect(cat.id)}
        accessibilityLabel={`${labels.a11y_category} ${categoryName}${count ? `, ${count}` : ''}`}
      />
    );
  }, [config, selectedCategory, onSelect, labels, selectedIds, counts]);

  const label = addMoreLabel ?? labels.add_more;

  const renderAddMore = useCallback(() => (
    <CategoryTile
      icon={ICONS.add}
      color={c.textSecondary}
      shape={BADGE_SHAPES.rounded}
      label={label}
      dashed
      onPress={onAddMore}
      accessibilityLabel={label}
    />
  ), [c.textSecondary, label, onAddMore]);

  return (
    <View style={[styles.container, hideTitle && styles.containerWithBottom]}>
      {!hideTitle && <FormSectionHeader title={labels.add_categories} icon={ICONS.grid} />}
      <View style={styles.grid}>
        {categories.map((cat) => renderCategory(cat))}
        {showAddMore && renderAddMore()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  containerWithBottom: {
    marginBottom: SPACING.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
});

const CategoryGrid = memo(CategoryGridInner);
export default CategoryGrid;
