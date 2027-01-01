import { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { COUNTER_STYLE } from '../components/componentStyles';
import CharCounter from '../components/form/CharCounter';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSelectableList } from '../hooks/useSelectableList';
import { useTagsScreen } from '../hooks/useTagsScreen';
import { t } from '../i18n';
import { type Tag } from '../database/types';
import { ROUTES, type NavigationProp, MAX_TAGS } from '../constants/types';
import { ICONS } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { LIST_BOTTOM_FAB_PADDING, FAB_BOTTOM_OFFSET } from '../constants/layout';
import Fab from '../components/Fab';
import TagRow from '../components/tags/TagRow';
import ListOrEmpty from '../components/ListOrEmpty';
import EmptyState, { emptyStateProps } from '../components/EmptyState';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectableListAllRow from '../components/SelectableListAllRow';
import SortToggle from '../components/SortToggle';
import { tagSortFields } from '../utils/sortFields';
import SortRow from '../components/SortRow';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

export default function TagsScreen() {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Tags'>>();
  const {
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
    showHeader,
  } = useTagsScreen(navigation);

  useSelectableList({
    navigation, select, visibleIds,
    showHeader,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const renderItem = useCallback(({ item }: { item: Tag }) => (
    <TagRow
      tag={item}
      usageCount={usage.get(item.id) ?? 0}
      selected={selectedIds.has(item.id)}
      selectMode={selectMode}
      onPress={() => handleTagPress(item)}
    />
  ), [selectedIds, selectMode, handleTagPress, usage]);

  const renderEmpty = () => (
    <EmptyState {...emptyStateProps(searchActive, ICONS.tag, labels.tags_empty)} />
  );

  return (
    <ScreenShell>
      <ScreenSearchBar
        visible={searchActive}
        placeholder={labels.tags_search}
        value={searchText}
        onChangeText={setSearchText}
        onClose={closeSearch}
      />

      {!selectMode && (
        <CharCounter value={tags.length} maxLength={MAX_TAGS} style={COUNTER_STYLE}>
          {labels.tags_counter(tags.length, MAX_TAGS)}
        </CharCounter>
      )}

      <SortRow bordered>
        <SortToggle
          fields={tagSortFields(labels)}
          sortBy={sortBy}
          direction={sortDirection}
          onToggleSort={handleToggleSort}
          onToggleDirection={handleToggleDirection}
        />
      </SortRow>

      <SelectableListAllRow select={select} visibleIds={visibleIds} />

      <ListOrEmpty empty={sortedTags.length === 0} emptyState={renderEmpty()}>
        <FlatList
          testID={TEST_IDS.tagsList}
          data={sortedTags}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      </ListOrEmpty>

      {selectMode ? (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          deleteLabel={labels.tags_bulk_delete(selectedIds.size)}
          cancelLabel={labels.cancel}
          onDelete={openDeleteModal}
          onCancel={exitSelectMode}
        />
      ) : atTagLimit ? (
        <View style={styles.limitWrap}>
          <Text style={[styles.limitText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
            {labels.create_tag_error_limit(MAX_TAGS)}
          </Text>
        </View>
      ) : (
        <Fab
          onPress={() => navigation.navigate(ROUTES.createTag)}
          accessibilityLabel={labels.a11y_add}
        />
      )}

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.tags_bulk_delete_confirm_title(selectedIds.size)}
        message={labels.tags_bulk_delete_confirm_message}
        onConfirm={confirmBulkDelete}
        onCancel={closeDeleteModal}
        busy={busy}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: SPACING.lg,
    ...LIST_BOTTOM_FAB_PADDING,
  },
  limitWrap: {
    position: 'absolute',
    bottom: FAB_BOTTOM_OFFSET,
    alignSelf: 'center',
    paddingHorizontal: SPACING.lg,
  },
  limitText: {
    fontWeight: FONT_WEIGHTS.medium,
    textAlign: 'center',
  },
});
