import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { t } from '../i18n';
import { type IconName } from '../constants/types';
import type { Account, Category, Tag } from '../database/types';
import type { useTransactionListScreen } from '../hooks/useTransactionListScreen';
import type { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import AccountModal from './AccountModal';
import SelectAllRow from './SelectAllRow';
import TagFilterBar from './TagFilterBar';
import ScreenSearchBar from './ScreenSearchBar';
import SelectionActionBar from './SelectionActionBar';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import TransactionListContent from './transactionList/TransactionListContent';
import type { ListPagination } from './transactionList/TransactionListContent';
import { SPACING } from '../constants/spacing';
import { BORDER_WIDTH } from './componentStyles';

export type { ListPagination } from './transactionList/TransactionListContent';

type ListController = ReturnType<typeof useTransactionListScreen>;
type SelectController = ReturnType<typeof useSelectAndSearch<number>>;

interface Props {
  /** Result of `useTransactionListScreen` (filters, list, delete modal). */
  list: ListController;
  /** Result of `useSelectAndSearch` (search + selection state). */
  select: SelectController;
  categoriesById: Map<number, Category>;
  recurringNames: Map<number, string>;
  loading: boolean;
  tags: Tag[];
  accountsWithBalance: (Account & { balance: number })[];
  onSelectAccount: (id: number) => void;
  emptyIcon: IconName;
  emptyMessage: string;
  header?: ReactNode;
  controls: ReactNode;
  period?: ReactNode;
  extraModals?: ReactNode;
  fab: ReactNode;
  /** Present on screens that page the data source; absent means the list is complete. */
  pagination?: ListPagination;
}

/**
 * Shared chrome for the transaction list screens: search bar, controls/period
 * slots, tag filter, the sectioned list (or empty state), the account modal,
 * the selection bar / FAB and the bulk-delete confirmation.
 */
export default function TransactionListBody({
  list, select, categoriesById, recurringNames, loading, tags, accountsWithBalance,
  onSelectAccount, emptyIcon, emptyMessage, header, controls, period, extraModals, fab,
  pagination,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();

  const {
    filters, visibleIds,
    deleteModalVisible, busy, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = list;
  const {
    searchActive, searchText, setSearchText, closeSearch,
    selectMode, selectedIds, exitSelectMode,
  } = select;

  return (
    <>
      {header}

      <ScreenSearchBar
        visible={searchActive}
        placeholder={labels.transactions_search}
        value={searchText}
        onChangeText={setSearchText}
        onClose={closeSearch}
      />

      <View style={[styles.controls, { borderBottomColor: c.border }]}>
        {controls}
      </View>

      {period}

      <TagFilterBar
        tags={tags}
        activeTagIds={filters.localTagIds}
        onToggle={filters.handleToggleTag}
        onClear={filters.handleClearTagFilter}
        style={styles.tagFilter}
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

      <TransactionListContent
        list={list}
        select={select}
        categoriesById={categoriesById}
        recurringNames={recurringNames}
        loading={loading}
        emptyIcon={emptyIcon}
        emptyMessage={emptyMessage}
        pagination={pagination}
      />

      <AccountModal
        visible={filters.accountModalVisible}
        accounts={accountsWithBalance}
        selectedId={filters.selectedAccountId}
        onSelect={onSelectAccount}
        onClose={filters.closeAccountModal}
      />

      {extraModals}

      {selectMode ? (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          deleteLabel={labels.transactions_bulk_delete(selectedIds.size)}
          cancelLabel={labels.cancel}
          onDelete={openDeleteModal}
          onCancel={exitSelectMode}
        />
      ) : (
        fab
      )}

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.transactions_bulk_delete_confirm_title(selectedIds.size)}
        message={labels.transactions_bulk_delete_confirm_message}
        onConfirm={confirmBulkDelete}
        onCancel={closeDeleteModal}
        busy={busy}
      />
    </>
  );
}

const styles = StyleSheet.create({
  controls: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: BORDER_WIDTH.hairline,
    gap: SPACING.sm,
  },
  tagFilter: { marginTop: SPACING.md },
});
