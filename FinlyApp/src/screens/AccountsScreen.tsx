import { useCallback } from 'react';
import { View, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useSelectableList } from '../hooks/useSelectableList';
import { useAccountsList } from '../hooks/useAccountsList';
import { t } from '../i18n';
import { ROUTES, type NavigationProp } from '../constants/types';
import { ICONS } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { LIST_BOTTOM_FAB_PADDING } from '../constants/layout';
import Fab from '../components/Fab';
import EmptyState from '../components/EmptyState';
import ListOrEmpty from '../components/ListOrEmpty';
import LoadErrorState from '../components/LoadErrorState';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectAllRow from '../components/SelectAllRow';
import SortRow from '../components/SortRow';
import SortToggle, { accountSortFields } from '../components/SortToggle';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import GuardModal from '../components/GuardModal';
import AccountsTotalHeader from '../components/accounts/AccountsTotalHeader';
import AccountListRow from '../components/accounts/AccountListRow';
import type { AccountWithBalance } from '../utils/accountSort';
import { SPACING } from '../constants/spacing';

export default function AccountsScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Accounts'>>();

  const {
    total,
    loading,
    error,
    retry,
    nonTotalCount,
    select,
    visibleAccounts,
    visibleIds,
    isBalanceHidden,
    toggleReveal,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    deleteModalVisible,
    bulkDeleting,
    closeDeleteModal,
    handleBulkDelete,
    guardVisible,
    setGuardVisible,
    handleDeletePress,
    handleAccountPress,
    searchingNoResults,
  } = useAccountsList(navigation);

  const {
    searchActive, searchText, setSearchText,
    selectMode, selectedIds,
    exitSelectMode,
    closeSearch,
  } = select;

  useSelectableList({
    navigation, select, visibleIds,
    showHeader: nonTotalCount > 1,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const renderItem = useCallback(({ item }: { item: AccountWithBalance }) => {
    const selected = selectMode && selectedIds.has(item.id);
    return (
      <AccountListRow
        item={item}
        isBalanceHidden={isBalanceHidden}
        selectMode={selectMode}
        selected={selected}
        onPress={() => handleAccountPress(item)}
      />
    );
  }, [isBalanceHidden, selectMode, selectedIds, handleAccountPress]);

  const renderEmpty = useCallback(() => (
    <EmptyState icon={ICONS.wallet} message={labels.accounts_empty} />
  ), [labels.accounts_empty]);

  const renderSearchFooter = useCallback(() => (
    <EmptyState icon={ICONS.search} message={labels.filter_no_results} />
  ), [labels.filter_no_results]);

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
      {/* Stays visible while selecting: the Select-all row is inserted below it,
          like every other list screen keeps its header block. */}
      <AccountsTotalHeader total={total} isBalanceHidden={isBalanceHidden} onToggleReveal={toggleReveal} />

      <ScreenSearchBar
        visible={searchActive}
        placeholder={labels.accounts_search}
        value={searchText}
        onChangeText={setSearchText}
        onClose={closeSearch}
      />

      <SortRow bordered>
        <SortToggle
          fields={accountSortFields(labels)}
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

      <ListOrEmpty empty={visibleAccounts.length === 0} emptyState={renderEmpty()}>
        <FlatList
          testID={TEST_IDS.accountsList}
          data={visibleAccounts}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListFooterComponent={searchingNoResults ? renderSearchFooter : null}
          contentContainerStyle={styles.list}
        />
      </ListOrEmpty>

      {selectMode ? (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          deleteLabel={labels.accounts_bulk_delete(selectedIds.size)}
          cancelLabel={labels.cancel}
          onDelete={handleDeletePress}
          onCancel={exitSelectMode}
        />
      ) : (
        <Fab
          onPress={() => navigation.navigate(ROUTES.createAccount)}
          accessibilityLabel={labels.a11y_add}
        />
      )}

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.accounts_bulk_delete_confirm_title(selectedIds.size)}
        message={labels.accounts_bulk_delete_confirm_message}
        onConfirm={handleBulkDelete}
        onCancel={closeDeleteModal}
        busy={bulkDeleting}
      />

      <GuardModal
        visible={guardVisible}
        title={labels.accounts_bulk_delete_confirm_title(selectedIds.size)}
        message={labels.accounts_bulk_delete_min_one}
        onClose={() => setGuardVisible(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: SPACING.lg,
    ...LIST_BOTTOM_FAB_PADDING,
  },
});
