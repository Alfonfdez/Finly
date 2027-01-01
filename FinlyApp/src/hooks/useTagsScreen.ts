import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useBulkDelete } from './useBulkDelete';
import { useSearchFilter } from './useSearchFilter';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useSortPreference } from './useSortPreference';
import { tagRepository, transactionRepository } from '../database';
import { type Tag } from '../database/types';
import { ROUTES, type NavigationProp, MAX_TAGS } from '../constants/types';
import { countAtLimit } from '../utils/limits';
import { ERROR_PREFIXES } from '../utils/errors';
import { defaultTagSortDirection, sortTags } from '../utils/tagSort';

/** State, sorting, selection and bulk-delete wiring for TagsScreen. */
export function useTagsScreen(navigation: NavigationProp<'Tags'>) {
  const { config, updateConfig } = useConfig();
  const { tags, refreshTags } = useApp();

  const select = useSelectAndSearch<number>();
  const {
    searchActive, searchText, setSearchText,
    selectMode, selectedIds,
    toggleItem, exitSelectMode,
    closeSearch,
  } = select;

  const filteredTags = useSearchFilter(tags, searchText, (tag) => [tag.name]);

  const [usage, setUsage] = useState<Map<number, number>>(new Map());
  // Creation order ascending (oldest first) keeps the list's historical order.
  const sortBy = config.tagsSortBy;
  const sortDirection = config.tagsSortDirection;

  useEffect(() => {
    let active = true;
    transactionRepository.countByTagIdsMap(tags.map(t => t.id))
      .then(map => {
        if (active) setUsage(new Map(Object.entries(map).map(([id, count]) => [Number(id), count])));
      })
      .catch(() => { if (active) setUsage(new Map()); });
    return () => { active = false; };
  }, [tags]);

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultTagSortDirection,
    onChange: next => updateConfig({ tagsSortBy: next.by, tagsSortDirection: next.direction }),
  });

  const sortedTags = useMemo(
    () => sortTags(filteredTags, sortBy, sortDirection, usage),
    [filteredTags, sortBy, sortDirection, usage],
  );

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
