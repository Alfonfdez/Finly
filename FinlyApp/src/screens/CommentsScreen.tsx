import { useCallback, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { COUNTER_STYLE } from '../components/componentStyles';
import CharCounter from '../components/form/CharCounter';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { useSearchFilter } from '../hooks/useSearchFilter';
import { useSortPreference } from '../hooks/useSortPreference';
import { t } from '../i18n';
import { transactionRepository } from '../database';
import type { CommentUsage } from '../database/repositories/transactionRepo';
import { ROUTES, type NavigationProp } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { parseDbDate } from '../utils/dbDates';
import { formatDayShort } from '../utils/dateFormat';
import { defaultCommentSortDirection, sortComments } from '../utils/commentSort';
import EmptyState, { emptyStateProps } from '../components/EmptyState';
import ListItemRow from '../components/ListItemRow';
import SelectionCheckbox from '../components/SelectionCheckbox';
import DateIcon from '../components/DateIcon';
import ListOrEmpty from '../components/ListOrEmpty';
import LoadErrorState from '../components/LoadErrorState';
import { useBulkDelete } from '../hooks/useBulkDelete';
import { ERROR_PREFIXES } from '../utils/errors';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectAllRow from '../components/SelectAllRow';
import SortToggle, { commentSortFields } from '../components/SortToggle';
import SortRow from '../components/SortRow';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

export default function CommentsScreen() {
  const { activeColors: c, config, updateConfig } = useConfig();
  const fs = useFontSize();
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
    return (
      <ListItemRow
        title={item.description}
        titleSize={FONT_SIZES.label}
        titleLines={2}
        subtitle={labels.comments_used_in(item.count)}
        middle={
          <View style={styles.dateRow}>
            <DateIcon kind="time" size={ICON_SIZES.mark} />
            <Text style={[styles.dateText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
              {labels.comments_last_used(lastUsedText)}
            </Text>
          </View>
        }
        leading={selectMode ? <SelectionCheckbox selected={selected} /> : undefined}
        right={!selectMode ? <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.action} color={c.textSecondary} /> : undefined}
        divider
        accessibilityRole={selectMode ? 'checkbox' : undefined}
        accessibilityState={selectMode ? { checked: selected } : undefined}
        accessibilityLabel={`${item.description}, ${labels.comments_used_in(item.count)}, ${labels.comments_last_used(lastUsedText)}`}
        style={[styles.row, { backgroundColor: c.surface }]}
        onPress={() => (selectMode ? toggleItem(item.description) : navigation.navigate(ROUTES.modifyComment, { comment: item.description }))}
      />
    );
  }, [selectedComments, selectMode, toggleItem, navigation, c, labels, fs]);

  const renderEmpty = () => (
    <EmptyState {...emptyStateProps(searchActive, ICONS.comments, labels.comments_empty)} />
  );

  if (loading) {
    return (
      <ScreenShell>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={c.primary} testID={TEST_IDS.listLoading} />
        </View>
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

        {selectMode && visibleIds.length > 0 && (
          <SelectAllRow
            allSelected={select.allSelected(visibleIds)}
            countLabel={labels.items_count(visibleIds.length)}
            selectAllLabel={labels.select_all}
            deselectAllLabel={labels.deselect_all}
            onToggle={() => select.toggleSelectAll(visibleIds)}
          />
        )}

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
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  row: {
    padding: SPACING.mdMid,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.xxs },
  dateText: { flexShrink: 1 },
});
