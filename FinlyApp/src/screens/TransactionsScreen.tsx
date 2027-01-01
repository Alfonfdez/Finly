import ScreenShell from '../components/ScreenShell';
import Fab from '../components/Fab';
import TransactionListBody from '../components/TransactionListBody';
import LoadErrorState from '../components/LoadErrorState';
import SelectSearchHeader from '../components/SelectSearchHeader';
import TransactionCategoryHeader from '../components/transactions/TransactionCategoryHeader';
import TransactionsControls from '../components/transactions/TransactionsControls';
import { useTransactionsScreen } from '../hooks/useTransactionsScreen';
import { useSelectableList } from '../hooks/useSelectableList';
import { ROUTES } from '../constants/types';
import { ICONS } from '../constants/icons';
import { t } from '../i18n';

export default function TransactionsScreen() {
  const labels = t();
  const {
    navigation,
    routeType,
    categoriesById,
    recurringNames,
    tags,
    accountsWithBalance,
    appLoading,
    loading,
    error,
    retry,
    select,
    list,
    filters,
    category,
    categoryTotal,
    periodLabel,
    isBalanceHidden,
    toggleReveal,
  } = useTransactionsScreen();

  useSelectableList({
    navigation,
    select,
    visibleIds: list.visibleIds,
    showHeader: !loading && filters.sections.length > 0,
    ready: !loading && !appLoading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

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
        onSelectAccount={filters.selectAccount}
        emptyIcon={ICONS.document}
        emptyMessage={labels.transactions_empty}
        header={category ? (
          <TransactionCategoryHeader
            category={category}
            categoryTotal={categoryTotal}
            periodLabel={periodLabel}
            isBalanceHidden={isBalanceHidden}
            onToggleReveal={toggleReveal}
          />
        ) : undefined}
        controls={
          <TransactionsControls
            selectedAccountId={filters.selectedAccountId}
            accountsWithBalance={accountsWithBalance}
            onOpenAccount={filters.openAccountModal}
            recurringView={filters.recurringView}
            onChangeRecurringView={filters.setRecurringView}
            sortBy={filters.sortBy}
            sortDirection={filters.sortDirection}
            onToggleSort={filters.handleToggleSort}
            onToggleDirection={filters.handleToggleDirection}
          />
        }
        fab={
          <Fab
            onPress={() => navigation.navigate(ROUTES.addTransaction, { type: routeType })}
            accessibilityLabel={labels.home_add}
          />
        }
      />
    </ScreenShell>
  );
}
