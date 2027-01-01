import { useCallback } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { COUNTER_STYLE } from '../components/componentStyles';
import CharCounter from '../components/form/CharCounter';
import { useNavigation } from '@react-navigation/native';
import { useSelectableList } from '../hooks/useSelectableList';
import { useCommentsScreen } from '../hooks/useCommentsScreen';
import { t } from '../i18n';
import type { CommentUsage } from '../database/repositories/transactionRepo';
import { type NavigationProp } from '../constants/types';
import { ICONS } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import EmptyState, { emptyStateProps } from '../components/EmptyState';
import CommentRow from '../components/comments/CommentRow';
import ListOrEmpty from '../components/ListOrEmpty';
import LoadErrorState from '../components/LoadErrorState';
import ScreenLoading from '../components/ScreenLoading';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectableListAllRow from '../components/SelectableListAllRow';
import SortToggle from '../components/SortToggle';
import { commentSortFields } from '../utils/sortFields';
import SortRow from '../components/SortRow';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import { SPACING } from '../constants/spacing';

export default function CommentsScreen() {
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Comments'>>();
  const {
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
    showHeader,
  } = useCommentsScreen(navigation);

  useSelectableList({
    navigation, select, visibleIds,
    showHeader,
    ready: !loading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const renderItem = useCallback(({ item }: { item: CommentUsage }) => (
    <CommentRow
      comment={item}
      selected={selectedComments.has(item.description)}
      selectMode={selectMode}
      onPress={() => handleCommentPress(item)}
    />
  ), [selectedComments, selectMode, handleCommentPress]);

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
