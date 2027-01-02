import { useCallback, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useCategoryUsage } from './useCategoryUsage';
import { useSearchFilter } from './useSearchFilter';
import { useSortPreference } from './useSortPreference';
import { getDisplayCategoryName } from '../i18n';
import { type NavigationProp, type TransactionType, MAX_CATEGORIES_PER_TYPE } from '../constants/types';
import { categoriesOfType, countCategoriesOfType } from '../utils/categoryUtils';
import { defaultCategorySortDirection, sortCategories } from '../utils/categorySort';
import { countAtLimit } from '../utils/limits';
import { setPendingCategory } from '../utils/pendingCategory';

interface Params {
  type: TransactionType;
  navigation: NavigationProp<'AddCategory'>;
}

/** Category picker state, sorting, search and selection for AddCategoryScreen. */
export function useAddCategoryScreen({ type, navigation }: Params) {
  const { categories } = useApp();
  const { config, updateConfig } = useConfig();

  const sortBy = config.addCategorySortBy;
  const sortDirection = config.addCategorySortDirection;
  const usage = useCategoryUsage(categories);
  // No memo: display names are localized, so the order must refresh with the language.
  const categoriesByType = sortCategories(categoriesOfType(categories, type), sortBy, sortDirection, usage);

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultCategorySortDirection,
    onChange: next => updateConfig({ addCategorySortBy: next.by, addCategorySortDirection: next.direction }),
  });

  const [searchActive, setSearchActive] = useState(false);
  const [searchText, setSearchText] = useState('');
  const canSearch = categoriesByType.length > 1;

  const closeSearch = useCallback(() => {
    setSearchActive(false);
    setSearchText('');
  }, []);

  const toggleSearch = useCallback(() => {
    if (searchActive) closeSearch();
    else setSearchActive(true);
  }, [closeSearch, searchActive]);

  const filteredCategories = useSearchFilter(categoriesByType, searchText, (cat) => [getDisplayCategoryName(cat)]);

  const typeCount = countCategoriesOfType(categories, type);
  const atCategoryLimit = countAtLimit(typeCount, MAX_CATEGORIES_PER_TYPE);

  const handleSelectCategory = useCallback((categoryId: number) => {
    setPendingCategory(categoryId, type);
    navigation.goBack();
  }, [navigation, type]);

  return {
    usage,
    filteredCategories,
    canSearch,
    searchActive,
    searchText,
    setSearchText,
    closeSearch,
    toggleSearch,
    typeCount,
    atCategoryLimit,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    handleSelectCategory,
  };
}
