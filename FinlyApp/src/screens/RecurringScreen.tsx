import { useCallback } from 'react';
import { View, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ScreenShell from '../components/ScreenShell';
import Fab from '../components/Fab';
import AccountModal from '../components/AccountModal';
import TabBar, { typeTabs } from '../components/TabBar';
import RecurringRow from '../components/RecurringRow';
import EmptyState, { emptyStateProps } from '../components/EmptyState';
import { ICONS } from '../constants/icons';
import ListOrEmpty from '../components/ListOrEmpty';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectAllRow from '../components/SelectAllRow';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import LoadErrorState from '../components/LoadErrorState';
import RecurringControls from '../components/recurring/RecurringControls';
import { useConfig } from '../context/ConfigContext';
import { useSelectableList } from '../hooks/useSelectableList';
import { useRecurringListScreen } from '../hooks/useRecurringListScreen';
import { t } from '../i18n';
import { ROUTES, TYPE_FILTERS, type NavigationProp } from '../constants/types';
import { TEST_IDS } from '../constants/testIds';
import { SPACING } from '../constants/spacing';
import type { RecurringRule } from '../database/types';

export default function RecurringScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Recurring'>>();

  const {
    rules,
    counts,
    loading,
    error,
    retry,
    today,
    accountsWithBalance,
    categoriesById,
    sortBy,
    sortDirection,
    statusFilter,
    typeTab,
    setTypeTab,
    selectedAccountId,
    accountModalVisible,
    openAccountModal,
    closeAccountModal,
    selectAccount,
    handleStatusFilterChange,
    handleToggleSort,
    handleToggleDirection,
    select,
    visibleIds,
    sortedRules,
    busyRuleIds,
    handleToggleActive,
    handleRulePress,
    deleteModalVisible,
    busy,
    openDeleteModal,
    closeDeleteModal,
    confirmBulkDelete,
  } = useRecurringListScreen(navigation);

  const {
    searchActive, searchText, setSearchText,
    selectMode, selectedIds,
    exitSelectMode,
    closeSearch,
  } = select;

  useSelectableList({
    navigation, select, visibleIds,
    showHeader: !loading && rules.length > 0,
    ready: !loading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const renderItem = useCallback(({ item }: { item: RecurringRule }) => (
    <RecurringRow
      rule={item}
      category={categoriesById.get(item.category_id)}
      count={counts.get(item.id) ?? 0}
      today={today}
      onPress={() => handleRulePress(item)}
      onToggleActive={value => handleToggleActive(item, value)}
      busy={busyRuleIds.has(item.id)}
      selectMode={selectMode}
      selected={selectedIds.has(item.id)}
    />
  ), [categoriesById, counts, today, handleRulePress, handleToggleActive, busyRuleIds, selectMode, selectedIds]);

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  if (loading && rules.length === 0) {
    return (
      <ScreenShell>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <TabBar
        tabs={[{ key: TYPE_FILTERS.all, label: labels.tab_all }, ...typeTabs(labels)]}
        active={typeTab}
        onChange={setTypeTab}
      />

      <ScreenSearchBar
        visible={searchActive}
        placeholder={labels.recurring_search}
        value={searchText}
        onChangeText={setSearchText}
        onClose={closeSearch}
      />

      <RecurringControls
        selectedAccountId={selectedAccountId}
        accountsWithBalance={accountsWithBalance}
        onOpenAccount={openAccountModal}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onToggleSort={handleToggleSort}
        onToggleDirection={handleToggleDirection}
      />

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
        empty={sortedRules.length === 0}
        emptyState={<EmptyState {...emptyStateProps(searchActive, ICONS.repeat, labels.recurring_empty)} />}
      >
        <FlatList
          testID={TEST_IDS.recurringList}
          data={sortedRules}
          keyExtractor={item => String(item.id)}
          extraData={`${selectMode}:${selectedIds.size}`}
          contentContainerStyle={styles.listContent}
          renderItem={renderItem}
        />
      </ListOrEmpty>

      {selectMode ? (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          deleteLabel={labels.recurring_bulk_delete(selectedIds.size)}
          cancelLabel={labels.cancel}
          onDelete={openDeleteModal}
          onCancel={exitSelectMode}
        />
      ) : (
        <Fab onPress={() => navigation.navigate(ROUTES.createRecurring)} accessibilityLabel={labels.recurring_add} />
      )}

      <AccountModal
        visible={accountModalVisible}
        accounts={accountsWithBalance}
        selectedId={selectedAccountId}
        onSelect={selectAccount}
        onClose={closeAccountModal}
      />

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.recurring_bulk_delete_confirm_title(selectedIds.size)}
        message={labels.recurring_bulk_delete_confirm_message}
        onConfirm={confirmBulkDelete}
        onCancel={closeDeleteModal}
        busy={busy}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  listContent: {
    paddingBottom: 128,
  },
});
