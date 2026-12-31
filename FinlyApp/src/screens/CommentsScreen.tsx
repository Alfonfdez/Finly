import { useCallback, useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { COUNTER_STYLE } from '../components/componentStyles';
import CharCounter from '../components/form/CharCounter';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { useSearchFilter } from '../hooks/useSearchFilter';
import { useSortPreference } from '../hooks/useSortPreference';
import { t } from '../i18n';
import { transactionRepository } from '../database';
import type { CommentUsage } from '../database/repositories/transactionRepo';
import { ROUTES, type NavigationProp } from '../constants/types';
import { ICONS } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { parseDbDate } from '../utils/dbDates';
import { formatDayShort } from '../utils/dateFormat';
import { defaultCommentSortDirection, sortComments } from '../utils/commentSort';
import EmptyState, { emptyStateProps } from '../components/EmptyState';
import DatedListRow from '../components/DatedListRow';
import ListOrEmpty from '../components/ListOrEmpty';
import LoadErrorState from '../components/LoadErrorState';
import ScreenLoading from '../components/ScreenLoading';
import { useBulkDelete } from '../hooks/useBulkDelete';
import { ERROR_PREFIXES } from '../utils/errors';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectableListAllRow from '../components/SelectableListAllRow';
import SortToggle, { commentSortFields } from '../components/SortToggle';
import SortRow from '../components/SortRow';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import { SPACING } from '../constants/spacing';

export default function CommentsScreen() {
  const { config, updateConfig } = useConfig();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Comments'>>();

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

  useSelectableList({
    navigation, select, visibleIds,
    showHeader: comments.length > 0,
    ready: !loading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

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

  const renderItem = useCallback(({ item }: { item: CommentUsage }) => {
    const selected = selectedComments.has(item.description);
    const lastUsed = parseDbDate(item.lastUsed);
    const lastUsedText = formatDayShort(lastUsed, labels.months_short);
    const subtitle = labels.comments_used_in(item.count);
    const dateLabel = labels.comments_last_used(lastUsedText);
    return (
      <DatedListRow
        title={item.description}
        titleLines={2}
        subtitle={subtitle}
        dateLabel={dateLabel}
        accessibilityLabel={`${item.description}, ${subtitle}, ${dateLabel}`}
        selected={selected}
        selectMode={selectMode}
        onPress={() => (selectMode ? toggleItem(item.description) : navigation.navigate(ROUTES.modifyComment, { comment: item.description }))}
      />
    );
  }, [selectedComments, selectMode, toggleItem, navigation, labels]);

  const renderEmpty = () => (
    <EmptyState {...emptyStateProps(searchActive, ICONS.comments, labels.comments_empty)} />
  );

  if (loading) {
    return (
      <ScreenShell>
        <ScreenLoading testID={TEST_IDS.listLoading} />
      </ScreenShell>
    );
  }

  if (error) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <View style={styles.content}>
        <ScreenSearchBar
          visible={searchActive}
          placeholder={labels.comments_search_placeholder}
          value={searchText}
          onChangeText={setSearchText}
          onClose={closeSearch}
        />

        {!selectMode && (
          <CharCounter value={filteredComments.length} style={COUNTER_STYLE}>
            {labels.comments_counter(filteredComments.length)}
          </CharCounter>
        )}

        <SortRow bordered>
          <SortToggle
            fields={commentSortFields(labels)}
            sortBy={sortBy}
            direction={sortDirection}
            onToggleSort={handleToggleSort}
            onToggleDirection={handleToggleDirection}
          />
        </SortRow>

        <SelectableListAllRow select={select} visibleIds={visibleIds} />

        <ListOrEmpty
          empty={sortedComments.length === 0}
          emptyState={renderEmpty()}
        >
          <FlatList
            testID={TEST_IDS.commentsList}
            data={sortedComments}
            keyExtractor={(item) => item.description}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
          />
        </ListOrEmpty>
      </View>

      {selectMode && (
        <SelectionActionBar
          selectedCount={selectedComments.size}
          deleteLabel={labels.comments_bulk_delete(selectedComments.size)}
          cancelLabel={labels.cancel}
          onDelete={openDeleteModal}
          onCancel={exitSelectMode}
        />
      )}

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.comments_bulk_delete_confirm_title(selectedComments.size)}
        message={labels.comments_bulk_delete_confirm_message}
        onConfirm={confirmBulkDelete}
        onCancel={closeDeleteModal}
        busy={busy}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
});
