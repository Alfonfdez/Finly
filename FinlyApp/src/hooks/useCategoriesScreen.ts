import { useCallback, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useCategoryBulkDelete } from './useCategoryBulkDelete';
import { useCategoryUsage } from './useCategoryUsage';
import { useSearchFilter } from './useSearchFilter';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useSortPreference } from './useSortPreference';
import {
  MAX_CATEGORIES_PER_TYPE,
  ROUTES,
  TRANSACTION_TYPES,
  type NavigationProp,
  type TransactionType,
} from '../constants/types';
import { getDisplayCategoryName } from '../i18n';
import { categoriesOfType, countCategoriesOfType } from '../utils/categoryUtils';
import { defaultCategorySortDirection, sortCategories } from '../utils/categorySort';
import { countAtLimit } from '../utils/limits';

/** State, sorting, selection and bulk-delete wiring for CategoriesScreen. */
export function useCategoriesScreen(navigation: NavigationProp<'Categories'>) {
  const { config, updateConfig } = useConfig();
  const { categories, refreshCategories, refresh } = useApp();

  const [activeType, setActiveType] = useState<TransactionType>(TRANSACTION_TYPES.expense);

  const sortBy = config.categoriesSortBy;
  const sortDirection = config.categoriesSortDirection;
  const usage = useCategoryUsage(categories);

  const categoriesByType = sortCategories(categoriesOfType(categories, activeType), sortBy, sortDirection, usage);

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultCategorySortDirection,
    onChange: next => updateConfig({ categoriesSortBy: next.by, categoriesSortDirection: next.direction }),
  });

  const select = useSelectAndSearch<number>();
  const {
    searchActive,
    searchText,
    setSearchText,
    selectMode,
    selectedIds,
    toggleItem,
    exitSelectMode,
    closeSearch,
  } = select;

  const filteredCategories = useSearchFilter(categoriesByType, searchText, (cat) => [getDisplayCategoryName(cat)]);
  const visibleIds = useMemo(() => filteredCategories.map((cat) => cat.id), [filteredCategories]);

  const typeCount = countCategoriesOfType(categories, activeType);
  const atCategoryLimit = countAtLimit(typeCount, MAX_CATEGORIES_PER_TYPE);

  const afterCategoriesChanged = useCallback(async () => {
    await refreshCategories();
    await refresh();
  }, [refreshCategories, refresh]);

  const bulk = useCategoryBulkDelete({
    categoriesByType,
    visibleIds,
    selectedIds,
    typeCount,
    exitSelectMode,
    onChanged: afterCategoriesChanged,
  });

  const handleTypeChange = useCallback((type: TransactionType) => {
    setActiveType(type);
    exitSelectMode();
  }, [exitSelectMode]);

  const handleCategorySelect = useCallback((id: number) => {
    if (selectMode) toggleItem(id);
    else navigation.navigate(ROUTES.modifyCategory, { categoryId: id });
  }, [selectMode, toggleItem, navigation]);

  const handleAddMore = useCallback(() => {
    navigation.navigate(ROUTES.createCategory, { type: activeType });
  }, [navigation, activeType]);

  return {
    activeType,
    handleTypeChange,
    categoriesByType,
    filteredCategories,
    usage,
    visibleIds,
    typeCount,
    atCategoryLimit,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    select,
    searchActive,
    searchText,
    setSearchText,
    selectMode,
    selectedIds,
    exitSelectMode,
    closeSearch,
    bulk,
    handleCategorySelect,
    handleAddMore,
    showHeader: categoriesByType.length > 1,
  };
}
