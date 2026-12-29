import { useState, useMemo, useCallback } from 'react';
import {
  View, Text, FlatList, ActivityIndicator, StyleSheet,
} from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useBalanceVisibility } from '../hooks/useBalanceVisibility';
import { useSortPreference } from '../hooks/useSortPreference';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { useBulkDelete } from '../hooks/useBulkDelete';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useApp } from '../context/AppContext';
import { t, getDisplayAccountName, getDisplayAccountDescription } from '../i18n';
import { accountRepository } from '../database';
import { sanitizeDefaultAccounts } from '../database/configDefaults';
import { ERROR_PREFIXES } from '../utils/errors';
import { isTotalAccount } from '../database/helpers';
import { formatAmount, formatSignedCurrency, HIDDEN_BALANCE } from '../utils/currencyFormat';
import { withAlpha } from '../utils/color';
import { badgeShapeFor } from '../utils/badgeShape';
import { matchesAccountSearch } from '../utils/accountSearch';
import { type NavigationProp, USER_ID } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { LIST_BOTTOM_FAB_PADDING, HAIRLINE_THICKNESS } from '../constants/layout';
import EyeToggle from '../components/EyeToggle';
import Fab from '../components/Fab';
import EmptyState from '../components/EmptyState';
import ListOrEmpty from '../components/ListOrEmpty';
import LoadErrorState from '../components/LoadErrorState';
import ListItemRow from '../components/ListItemRow';
import AmountText from '../components/AmountText';
import SelectionCheckbox from '../components/SelectionCheckbox';
import SelectSearchHeader from '../components/SelectSearchHeader';
import ScreenSearchBar from '../components/ScreenSearchBar';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectAllRow from '../components/SelectAllRow';
import SortRow from '../components/SortRow';
import SortToggle, { accountSortFields } from '../components/SortToggle';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import GuardModal from '../components/GuardModal';
import { CARD_BORDER_RADIUS, BORDER_WIDTH } from '../components/componentStyles';
import { defaultAccountSortDirection, sortAccounts, type AccountWithBalance } from '../utils/accountSort';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_CHIP, ALPHA_FAINT, ALPHA_STRONG } from '../constants/alpha';

interface AccountListData {
  accounts: AccountWithBalance[];
  total: number;
}

const EMPTY_ACCOUNTS: AccountListData = { accounts: [], total: 0 };

export default function AccountsScreen() {
  const { activeColors: c, config, updateConfig } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'Accounts'>>();
  const { refreshAccounts, refresh } = useApp();

  const [guardVisible, setGuardVisible] = useState(false);
  const sortBy = config.accountsSortBy;
  const sortDirection = config.accountsSortDirection;
  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);

  const loadData = useCallback(async (): Promise<AccountListData> => {
    const list = await accountRepository.list(USER_ID);
    const balanceById = new Map(
      (await accountRepository.getBalances()).map(b => [b.account_id, b.balance]),
    );
    const withBalance = list.map((account) => {
      if (isTotalAccount(account)) return { ...account, balance: 0 };
      return { ...account, balance: balanceById.get(account.id) ?? 0 };
    });
    const nonTotal = withBalance.filter(a => !isTotalAccount(a));
    const totalSum = nonTotal.reduce((sum, a) => sum + a.balance, 0);
    const result = withBalance.map(a => isTotalAccount(a) ? { ...a, balance: totalSum } : a);
    return { accounts: result, total: totalSum };
  }, []);

  const {
    data, setData, loading, error, retry,
  } = useFocusLoad(loadData, EMPTY_ACCOUNTS);
  const { accounts, total } = data;

  const nonTotalCount = useMemo(
    () => accounts.filter(a => !isTotalAccount(a)).length,
    [accounts],
  );

  const select = useSelectAndSearch<number>();

  const {
    searchActive, searchText, setSearchText,
    selectMode, selectedIds,
    toggleItem, exitSelectMode,
    closeSearch,
  } = select;

  const filteredAccounts = useMemo(() => {
    if (!searchText.trim()) return accounts;
    return accounts.filter(a => isTotalAccount(a) || matchesAccountSearch(a, searchText));
  }, [accounts, searchText]);

  // No memo: display names are localized, so the order must refresh with the language.
  const visibleAccounts = sortAccounts(filteredAccounts, sortBy, sortDirection);

  const visibleIds = useMemo(
    () => visibleAccounts.filter(a => !isTotalAccount(a)).map(a => a.id),
    [visibleAccounts],
  );

  useSelectableList({
    navigation, select, visibleIds,
    showHeader: nonTotalCount > 1,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultAccountSortDirection,
    onChange: next => updateConfig({ accountsSortBy: next.by, accountsSortDirection: next.direction }),
  });

  const deleteAccounts = useCallback(async (ids: number[]) => {
    await accountRepository.deleteMany(ids);

    const deleted = new Set(ids);
    const remaining = accounts.filter(a => !deleted.has(a.id));
    const updates = sanitizeDefaultAccounts(config, remaining);
    if (Object.keys(updates).length > 0) {
      await updateConfig(updates);
    }
  }, [accounts, config, updateConfig]);

  const afterBulkDelete = useCallback(async () => {
    setData(await loadData());
    await refreshAccounts();
    refresh();
  }, [loadData, setData, refreshAccounts, refresh]);

  const {
    deleteModalVisible, busy: bulkDeleting, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = useBulkDelete({
    selectedIds,
    visibleIds,
    exitSelectMode,
    deleteFn: deleteAccounts,
    afterDelete: afterBulkDelete,
    errorPrefix: ERROR_PREFIXES.accountsDelete,
  });

  const handleDeletePress = useCallback(() => {
    if (selectedIds.size >= nonTotalCount) {
      setGuardVisible(true);
      return;
    }
    openDeleteModal();
  }, [selectedIds.size, nonTotalCount, openDeleteModal]);

  const handleBulkDelete = useCallback(() => {
    const visible = new Set(visibleIds);
    const ids = [...selectedIds].filter(id => visible.has(id));
    if (ids.length === 0) {
      closeDeleteModal();
      return;
    }
    confirmBulkDelete();
  }, [selectedIds, visibleIds, closeDeleteModal, confirmBulkDelete]);

  const renderItem = useCallback(({ item }: { item: AccountWithBalance }) => {
    const isTotal = isTotalAccount(item);
    const selectable = !isTotal;
    const selected = selectMode && selectedIds.has(item.id);
    return (
      <>
        <ListItemRow
          title={getDisplayAccountName(item)}
          titleSize={15}
          subtitle={item.description ? getDisplayAccountDescription(item) : undefined}
          subtitleLines={3}
          icon={item.icon}
          color={item.color}
          shape={badgeShapeFor(config, 'account')}
          badgeSize={44}
          badgeIconSize={ICON_SIZES.large}
          badgeRadius={12}
          badgeAlpha={ALPHA_CHIP}
          accessibilityState={selectMode && selectable ? { selected } : undefined}
          leading={selectMode && selectable ? <SelectionCheckbox selected={selected} /> : undefined}
          middle={(
            <AmountText
              text={isBalanceHidden
                ? HIDDEN_BALANCE
                : formatSignedCurrency(item.balance, config.currency, config.decimalSeparator)}
              size={fs(FONT_SIZES.label)}
              color={isBalanceHidden ? c.textSecondary : (item.balance >= 0 ? c.green : c.red)}
              style={styles.accountBalance}
            />
          )}
          style={[
            styles.accountRow,
            { backgroundColor: isTotal ? withAlpha(c.primary, ALPHA_FAINT) : c.surface },
          ]}
          onPress={() => {
            if (selectMode) {
              if (selectable) toggleItem(item.id);
              return;
            }
            navigation.navigate('ModifyAccount', { accountId: item.id });
          }}
          accessibilityLabel={`${getDisplayAccountName(item)} ${isBalanceHidden ? HIDDEN_BALANCE : formatAmount(item.balance, config)}`}
        />
        {isTotal && <View style={[styles.separator, { backgroundColor: withAlpha(c.primary, ALPHA_STRONG) }]} />}
      </>
    );
  }, [c, config, navigation, isBalanceHidden, fs, selectMode, selectedIds, toggleItem]);

  const renderEmpty = useCallback(() => (
    <EmptyState icon={ICONS.wallet} message={labels.accounts_empty} />
  ), [labels.accounts_empty]);

  const searchingNoResults = searchActive && searchText.trim()
    && !filteredAccounts.some(a => !isTotalAccount(a));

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
      <View style={[styles.totalSection, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
        <Text style={[styles.totalLabel, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.accounts_total}:
        </Text>
        <View style={styles.totalRow}>
          <AmountText
            text={isBalanceHidden
              ? HIDDEN_BALANCE
              : formatSignedCurrency(total, config.currency, config.decimalSeparator)}
            size={fs(FONT_SIZES.balance)}
            color={isBalanceHidden ? c.textSecondary : (total >= 0 ? c.green : c.red)}
            style={styles.totalValue}
          />
          <EyeToggle isHidden={isBalanceHidden} onToggle={toggleReveal} color={c.textSecondary} />
        </View>
      </View>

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
          onPress={() => navigation.navigate('CreateAccount')}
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
  totalSection: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
  },
  totalLabel: {
    fontWeight: FONT_WEIGHTS.medium,
    marginBottom: SPACING.xxs,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  totalValue: {
    fontWeight: FONT_WEIGHTS.bold,
  },
  list: {
    padding: SPACING.lg,
    ...LIST_BOTTOM_FAB_PADDING,
  },
  accountRow: {
    borderRadius: CARD_BORDER_RADIUS,
    marginBottom: SPACING.smMid,
    padding: SPACING.mdMid,
  },
  separator: {
    height: HAIRLINE_THICKNESS,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.smMid,
  },
  accountBalance: {
    fontWeight: FONT_WEIGHTS.bold,
    alignSelf: 'flex-end',
    marginTop: SPACING.xxs,
  },
});
