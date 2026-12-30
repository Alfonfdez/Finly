import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { COUNTER_STYLE } from '../components/componentStyles';
import CharCounter from '../components/form/CharCounter';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { useSearchFilter } from '../hooks/useSearchFilter';
import { useSortPreference } from '../hooks/useSortPreference';
import { t } from '../i18n';
import { useApp } from '../context/AppContext';
import { tagRepository, transactionRepository } from '../database';
import { type Tag } from '../database/types';
import { ROUTES, type NavigationProp, MAX_TAGS } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { LIST_BOTTOM_FAB_PADDING, FAB_BOTTOM_OFFSET } from '../constants/layout';
import { countAtLimit } from '../utils/limits';
import { parseDbDate } from '../utils/dbDates';
import { formatDayShort } from '../utils/dateFormat';
import { useBulkDelete } from '../hooks/useBulkDelete';
import { ERROR_PREFIXES } from '../utils/errors';
import { defaultTagSortDirection, sortTags } from '../utils/tagSort';
import Fab from '../components/Fab';
import ListItemRow from '../components/ListItemRow';
import SelectionCheckbox from '../components/SelectionCheckbox';
import DateIcon from '../components/DateIcon';
import ListOrEmpty from '../components/ListOrEmpty';
import EmptyState, { emptyStateProps } from '../components/EmptyState';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectAllRow from '../components/SelectAllRow';
import SortToggle, { tagSortFields } from '../components/SortToggle';
import SortRow from '../components/SortRow';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

export default function TagsScreen() {
  const { activeColors: c, config, updateConfig } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Tags'>>();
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

  useSelectableList({
    navigation, select, visibleIds,
    showHeader: tags.length > 0,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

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

  const renderItem = useCallback(({ item }: { item: Tag }) => {
    const selected = selectedIds.has(item.id);
    const created = parseDbDate(item.created_at);
    const createdText = formatDayShort(created, labels.months_short);
    return (
      <ListItemRow
        title={item.name}
        titleSize={FONT_SIZES.label}
        subtitle={labels.tags_used_in(usage.get(item.id) ?? 0)}
        middle={
          <View style={styles.dateRow}>
            <DateIcon kind="time" size={ICON_SIZES.mark} />
            <Text style={[styles.dateText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
              {labels.tags_created_on(createdText)}
            </Text>
          </View>
        }
        leading={selectMode ? <SelectionCheckbox selected={selected} /> : undefined}
        right={!selectMode ? <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.action} color={c.textSecondary} /> : undefined}
        divider
        accessibilityRole={selectMode ? 'checkbox' : undefined}
        accessibilityState={selectMode ? { checked: selected } : undefined}
        accessibilityLabel={`${item.name}, ${labels.tags_used_in(usage.get(item.id) ?? 0)}, ${labels.tags_created_on(createdText)}`}
        style={[styles.row, { backgroundColor: c.surface }]}
        onPress={() => (selectMode ? toggleItem(item.id) : navigation.navigate(ROUTES.modifyTag, { tagId: item.id }))}
      />
    );
  }, [selectedIds, selectMode, toggleItem, navigation, c, usage, labels, fs]);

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

      {selectMode && visibleIds.length > 0 && (
        <SelectAllRow
          allSelected={select.allSelected(visibleIds)}
          countLabel={labels.items_count(visibleIds.length)}
          selectAllLabel={labels.select_all}
          deselectAllLabel={labels.deselect_all}
          onToggle={() => select.toggleSelectAll(visibleIds)}
        />
      )}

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
  row: {
    padding: SPACING.mdMid,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.xxs },
  dateText: { flexShrink: 1 },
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
