import { useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useBulkDelete } from './useBulkDelete';
import { useSearchFilter } from './useSearchFilter';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useSortPreference } from './useSortPreference';
import { useTagOrder } from './useTagOrder';
import { tagRepository } from '../database';
import { type Tag } from '../database/types';
import { ROUTES, type NavigationProp, MAX_TAGS } from '../constants/types';
import { countAtLimit } from '../utils/limits';
import { ERROR_PREFIXES } from '../utils/errors';
import { defaultTagSortDirection } from '../utils/tagSort';

/** State, sorting, selection and bulk-delete wiring for TagsScreen. */
export function useTagsScreen(navigation: NavigationProp<'Tags'>) {
  const { config, updateConfig } = useConfig();
  const { tags, refreshTags, tagUsage: usage } = useApp();

  const select = useSelectAndSearch<number>();
  const {
    searchActive, searchText, setSearchText,
    selectMode, selectedIds,
    toggleItem, exitSelectMode,
    closeSearch,
  } = select;

  const sortBy = config.tagsSortBy;
  const sortDirection = config.tagsSortDirection;
  const { sortedTags: orderedTags } = useTagOrder(tags);
  const sortedTags = useSearchFilter(orderedTags, searchText, (tag) => [tag.name]);

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultTagSortDirection,
    onChange: next => updateConfig({ tagsSortBy: next.by, tagsSortDirection: next.direction }),
  });

  const visibleIds = useMemo(() => sortedTags.map(t => t.id), [sortedTags]);

  const atTagLimit = countAtLimit(tags.length, MAX_TAGS);

  const {
    deleteModalVisible, busy, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = useBulkDelete({
    selectedIds,
    visibleIds,
    exitSelectMode,
    deleteFn: (ids) => tagRepository.deleteMany(ids),
    afterDelete: refreshTags,
    errorPrefix: ERROR_PREFIXES.tagsDelete,
  });

  const handleTagPress = useCallback((tag: Tag) => {
    if (selectMode) toggleItem(tag.id);
    else navigation.navigate(ROUTES.modifyTag, { tagId: tag.id });
  }, [selectMode, toggleItem, navigation]);

  return {
    tags,
    usage,
    sortedTags,
    visibleIds,
    atTagLimit,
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
    deleteModalVisible,
    busy,
    openDeleteModal,
    closeDeleteModal,
    confirmBulkDelete,
    handleTagPress,
    showHeader: tags.length > 0,
  };
}
