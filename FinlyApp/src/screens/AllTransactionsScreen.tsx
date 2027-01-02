import ScreenShell from '../components/ScreenShell';
import { useNavigation } from '@react-navigation/native';
import { useSelectableList } from '../hooks/useSelectableList';
import { useAllTransactionsScreen } from '../hooks/useAllTransactionsScreen';
import { ROUTES, TRANSACTION_TYPES, TYPE_FILTERS, type NavigationProp } from '../constants/types';
import { ICONS } from '../constants/icons';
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
  const labels = t();
  const {
    list,
    select,
    appLoading,
    categories,
    categoriesById,
    recurringNames,
    tags,
    accountsWithBalance,
    activePeriod,
    selectedDate,
    customDate,
    setSelectedDate,
    typeTab,
    setTypeTab,
    selectedCategoryIds,
    categoryButtonLabel,
    categoryModalVisible,
    calendarVisible,
    isBalanceHidden,
    toggleReveal,
    openCategoryModal,
    closeCategoryModal,
    openCalendar,
    closeCalendar,
    handleApplyCategoryFilter,
    handleSelectAccount,
    handlePeriodChange,
    handleRangeChange,
  } = useAllTransactionsScreen(navigation);
  const { filters, loading, error, retry } = list;

  useSelectableList({
    navigation, select, visibleIds: list.visibleIds,
    showHeader: !loading && filters.sections.length > 0,
    ready: !loading && !appLoading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const accountBalance = list.balance;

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
        onSelectAccount={handleSelectAccount}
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
            onOpenCategoryFilter={openCategoryModal}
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
            onOpenCalendar={openCalendar}
            onCloseCalendar={closeCalendar}
          />
        }
        extraModals={
          <CategoryFilterModal
            visible={categoryModalVisible}
            categories={categories}
            selectedIds={selectedCategoryIds}
            type={typeTab}
            onApply={handleApplyCategoryFilter}
            onClose={closeCategoryModal}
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
