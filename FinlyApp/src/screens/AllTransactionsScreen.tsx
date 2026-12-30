import { useState, useMemo, useCallback } from 'react';
import ScreenShell from '../components/ScreenShell';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useBalanceVisibility } from '../hooks/useBalanceVisibility';
import { useRecurringRuleNames } from '../hooks/useRecurringRuleNames';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { usePaginatedTransactionListScreen } from '../hooks/usePaginatedTransactionListScreen';
import { usePeriodNavigation } from '../hooks/usePeriodNavigation';
import { useAllTransactionsCategoryFilter } from '../hooks/useAllTransactionsCategoryFilter';
import { ROUTES, TRANSACTION_TYPES, TYPE_FILTERS, TRANSACTION_SORT_SCOPES, type NavigationProp, type TransactionTypeFilter } from '../constants/types';
import { ICONS } from '../constants/icons';
import { transactionRepository } from '../database';
import { resolvePeriodRange } from '../utils/dateMath';
import { showErrorAlert } from '../utils/errors';
import { t } from '../i18n';
import Fab from '../components/Fab';
import CategoryFilterModal from '../components/CategoryFilterModal';
import SelectSearchHeader from '../components/SelectSearchHeader';
import TransactionListBody from '../components/TransactionListBody';
import LoadErrorState from '../components/LoadErrorState';
import TabBar, { typeTabs } from '../components/TabBar';
import AllTransactionsControls from '../components/allTransactions/AllTransactionsControls';
import AllTransactionsPeriod from '../components/allTransactions/AllTransactionsPeriod';

export default function AllTransactionsScreen() {
  const navigation = useNavigation<NavigationProp<'AllTransactions'>>();
  const {
    categories, categoriesById, accounts, activeAccount, accountsWithBalance, tags,
    loading: appLoading, dataRefreshing, activePeriod, selectedDate, customDate, setSelectedDate,
    refresh, selectAccount,
  } = useApp();
  const { config, loading: configLoading, updateConfig } = useConfig();
  const labels = t();
  const recurringNames = useRecurringRuleNames();
  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);

  const [typeTab, setTypeTab] = useState<TransactionTypeFilter>(TYPE_FILTERS.all);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);

  const { selectedCategoryIds, categoryButtonLabel, applyCategoryFilter } = useAllTransactionsCategoryFilter({
    typeTab,
    categories,
    categoriesById,
    config,
    updateConfig,
    appLoading,
    configLoading,
    dataRefreshing,
  });

  const periodDates = useMemo(
    () => resolvePeriodRange(activePeriod, selectedDate, customDate, config.firstDayOfWeek),
    [activePeriod, selectedDate, customDate, config.firstDayOfWeek],
  );

  const select = useSelectAndSearch<number>();

  const accountsById = useMemo(() => new Map(accounts.map(account => [account.id, account])), [accounts]);

  const list = usePaginatedTransactionListScreen({
    navigation,
    select,
    query: {
      accounts,
      activeAccount,
      tags,
      tagsLoaded: !appLoading,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    },
    typeTab,
    selectedCategoryIds,
    periodDates,
    categoriesById,
    accountsById,
    recurringNames,
    searchLanguage: config.language,
    enabled: !configLoading && !appLoading,
    deleteFn: (ids) => transactionRepository.deleteMany(ids),
    onAfterDelete: refresh,
    onError: () => showErrorAlert(),
  });
  const { filters, loading, error, retry } = list;

  useSelectableList({
    navigation, select, visibleIds: list.visibleIds,
    showHeader: !loading && filters.sections.length > 0,
    ready: !loading && !appLoading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const accountBalance = list.balance;

  const handleApplyCategoryFilter = useCallback((ids: number[]) => {
    applyCategoryFilter(ids);
    setCategoryModalVisible(false);
  }, [applyCategoryFilter]);

  const { handlePeriodChange, handleRangeChange } = usePeriodNavigation(() => setCalendarVisible(true));

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <TransactionListBody
        list={list}
        select={select}
        categoriesById={categoriesById}
        recurringNames={recurringNames}
        loading={loading}
        tags={tags}
        accountsWithBalance={accountsWithBalance}
        onSelectAccount={(id) => {
          filters.selectAccount(id);
          const account = accountsWithBalance.find(a => a.id === id);
          if (account) selectAccount(account);
        }}
        emptyIcon={ICONS.receipt}
        emptyMessage={labels.transactions_empty}
        pagination={list.pagination}
        header={
          <TabBar
            tabs={[
              { key: TYPE_FILTERS.all, label: labels.tab_all },
              ...typeTabs(labels),
            ]}
            active={typeTab}
            onChange={setTypeTab}
          />
        }
        controls={
          <AllTransactionsControls
            selectedAccountId={filters.selectedAccountId}
            openAccountModal={filters.openAccountModal}
            accountBalance={accountBalance}
            accountsWithBalance={accountsWithBalance}
            recurringView={filters.recurringView}
            onRecurringViewChange={filters.setRecurringView}
            categoryButtonLabel={categoryButtonLabel}
            onOpenCategoryFilter={() => setCategoryModalVisible(true)}
            sortBy={filters.sortBy}
            sortDirection={filters.sortDirection}
            onToggleSort={filters.handleToggleSort}
            onToggleDirection={filters.handleToggleDirection}
            isBalanceHidden={isBalanceHidden}
            onToggleBalance={toggleReveal}
          />
        }
        period={
          <AllTransactionsPeriod
            activePeriod={activePeriod}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onPeriodChange={handlePeriodChange}
            onRangeChange={handleRangeChange}
            rangeStart={customDate.start}
            rangeEnd={customDate.end}
            calendarVisible={calendarVisible}
            onOpenCalendar={() => setCalendarVisible(true)}
            onCloseCalendar={() => setCalendarVisible(false)}
          />
        }
        extraModals={
          <CategoryFilterModal
            visible={categoryModalVisible}
            categories={categories}
            selectedIds={selectedCategoryIds}
            type={typeTab}
            onApply={handleApplyCategoryFilter}
            onClose={() => setCategoryModalVisible(false)}
          />
        }
        fab={
          <Fab
            onPress={() => navigation.navigate(ROUTES.addTransaction, { type: typeTab === TYPE_FILTERS.all ? TRANSACTION_TYPES.expense : typeTab })}
            accessibilityLabel={labels.home_add}
          />
        }
      />
    </ScreenShell>
  );
}
