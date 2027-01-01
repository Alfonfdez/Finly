import { useCallback, useMemo } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useBulkDelete } from './useBulkDelete';
import { useFocusLoad } from './useFocusLoad';
import { useSearchFilter } from './useSearchFilter';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useSortPreference } from './useSortPreference';
import { transactionRepository } from '../database';
import type { CommentUsage } from '../database/repositories/transactionRepo';
import { ROUTES, type NavigationProp } from '../constants/types';
import { defaultCommentSortDirection, sortComments } from '../utils/commentSort';
import { ERROR_PREFIXES } from '../utils/errors';

/** Data, sorting, selection and bulk-delete wiring for CommentsScreen. */
export function useCommentsScreen(navigation: NavigationProp<'Comments'>) {
  const { config, updateConfig } = useConfig();

  const loadComments = useCallback(() => transactionRepository.getDistinctComments(), []);
  const {
    data: comments, setData: setComments, loading, error, retry,
  } = useFocusLoad(loadComments, [] as CommentUsage[]);

  const select = useSelectAndSearch<string>();
  const {
    searchActive, searchText, setSearchText,
    selectMode, selectedIds: selectedComments,
    toggleItem, exitSelectMode,
    closeSearch,
  } = select;

  const filteredComments = useSearchFilter(comments, searchText, (c) => [c.description]);

  const sortBy = config.commentsSortBy;
  const sortDirection = config.commentsSortDirection;

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultCommentSortDirection,
    onChange: next => updateConfig({ commentsSortBy: next.by, commentsSortDirection: next.direction }),
  });

  const sortedComments = useMemo(
    () => sortComments(filteredComments, sortBy, sortDirection),
    [filteredComments, sortBy, sortDirection],
  );

  const visibleIds = useMemo(() => sortedComments.map((c) => c.description), [sortedComments]);

  const {
    deleteModalVisible, busy, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = useBulkDelete({
    selectedIds: selectedComments,
    visibleIds,
    exitSelectMode,
    deleteFn: (ids) => transactionRepository.deleteComments(ids),
    // Reload silently after a delete: no full-screen spinner, the list stays put.
    afterDelete: async () => { setComments(await loadComments()); },
    errorPrefix: ERROR_PREFIXES.commentsDelete,
  });

  const handleCommentPress = useCallback((comment: CommentUsage) => {
    if (selectMode) toggleItem(comment.description);
    else navigation.navigate(ROUTES.modifyComment, { comment: comment.description });
  }, [selectMode, toggleItem, navigation]);

  return {
    comments,
    loading,
    error,
    retry,
    filteredComments,
    sortedComments,
    visibleIds,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    select,
    searchActive,
    searchText,
    setSearchText,
    selectMode,
    selectedComments,
    exitSelectMode,
    closeSearch,
    deleteModalVisible,
    busy,
    openDeleteModal,
    closeDeleteModal,
    confirmBulkDelete,
    handleCommentPress,
    showHeader: comments.length > 0,
  };
}
