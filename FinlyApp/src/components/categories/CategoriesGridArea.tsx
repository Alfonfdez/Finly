import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import CategoryGrid from '../CategoryGrid';
import ListOrEmpty from '../ListOrEmpty';
import EmptyState, { emptyStateProps } from '../EmptyState';
import { ICONS } from '../../constants/icons';
import { TEST_IDS } from '../../constants/testIds';
import { LIMIT_TEXT_STYLE } from '../componentStyles';
import { LIST_BOTTOM_FAB_PADDING, LIST_TOP_GAP } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { MAX_CATEGORIES_PER_TYPE, type TransactionType } from '../../constants/types';
import type { Category } from '../../database/types';

interface Props {
  filteredCategories: Category[];
  usage: ReadonlyMap<number, number>;
  selectMode: boolean;
  selectedIds: ReadonlySet<number>;
  atCategoryLimit: boolean;
  activeType: TransactionType;
  searchActive: boolean;
  onSelect: (id: number) => void;
  onAddMore: () => void;
}

export default function CategoriesGridArea({
  filteredCategories,
  usage,
  selectMode,
  selectedIds,
  atCategoryLimit,
  activeType,
  searchActive,
  onSelect,
  onAddMore,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={styles.listArea}>
      <ListOrEmpty
        empty={filteredCategories.length === 0}
        emptyState={<EmptyState {...emptyStateProps(searchActive, ICONS.grid, labels.add_cat_no_results)} />}
      >
        <ScrollView
          testID={TEST_IDS.categoriesGrid}
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, LIST_TOP_GAP]}
        >
          <CategoryGrid
            categories={filteredCategories}
            counts={usage}
            selectedCategory={null}
            selectedIds={selectMode ? selectedIds : undefined}
            onSelect={onSelect}
            onAddMore={onAddMore}
            showAddMore={!selectMode && !atCategoryLimit}
            addMoreLabel={labels.add_cat_create}
            hideTitle
          />
          {atCategoryLimit && !selectMode && (
            <Text style={[LIMIT_TEXT_STYLE, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
              {labels.create_cat_error_limit(MAX_CATEGORIES_PER_TYPE)}
            </Text>
          )}
        </ScrollView>
      </ListOrEmpty>
    </View>
  );
}

const styles = StyleSheet.create({
  listArea: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    ...LIST_BOTTOM_FAB_PADDING,
  },
});
