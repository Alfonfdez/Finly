import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Account, Category, Tag } from '../database/types';
import { type Period, type TransactionType, type CategoryWithTotal } from '../constants/types';
import { useConfig } from './ConfigContext';
import { useAppHomeSelection } from './useAppHomeSelection';
import { useAppReferenceData } from './useAppReferenceData';
import { useAppFilters } from './useAppFilters';
import { useTransactionWindow } from './useTransactionWindow';
import { useAppLifecycle, useAppPostLoadEffects } from './useAppLifecycle';
import { useAppReset, type ResetAllOptions } from './useAppReset';
import { useTagUsage } from './useTagUsage';

export type { ResetAllOptions } from './useAppReset';

interface AppState {
  activeAccount: Account | null;
  activeType: TransactionType;
  activePeriod: Period;
  selectedDate: Date;
  customDate: { start: Date; end: Date };
  accounts: Account[];
  categories: Category[];
  tags: Tag[];
  loading: boolean;
  loadError: boolean;
  categoriesById: Map<number, Category>;
  tagUsage: Map<number, number>;
}

interface AppContextType extends AppState {
  selectAccount: (account: Account) => void;
  changeType: (type: TransactionType) => void;
  changePeriod: (period: Period) => void;
  setSelectedDate: (date: Date) => void;
  setCustomDate: (dates: { start: Date; end: Date }) => void;
  activeCategories: CategoryWithTotal[];
  accountsWithBalance: (Account & { balance: number })[];
  totalIncome: number;
  totalExpenses: number;
  totalIncomeAll: number;
  totalExpensesAll: number;
  /** Bumped by `refresh()` after a write; consumers with independent queries re-run on it. */
  transactionsVersion: number;
  refresh: () => void;
  retryInitialLoad: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  refreshTags: () => Promise<void>;
  resetAll: (options?: ResetAllOptions) => Promise<boolean>;
  dataRefreshing: boolean;
  setDataRefreshing: (refreshing: boolean) => void;
  activeTagIds: number[];
  toggleTagId: (id: number) => void;
  clearTagFilter: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { config: appConfig, loading: configLoading } = useConfig();
  const { transactionsVersion, dataRefreshing, setDataRefreshing, refresh } = useAppLifecycle();

  const selection = useAppHomeSelection(appConfig.homeDefaultPeriod);
  const data = useAppReferenceData({
    config: appConfig,
    configLoading,
    activeAccount: selection.activeAccount,
    applyHomeDefaults: selection.applyHomeDefaults,
    reconcileActiveAccount: selection.reconcileActiveAccount,
    pruneActiveTags: selection.pruneActiveTags,
    onTransactionsChanged: refresh,
  });

  const { activeAccount, activeType, activePeriod, selectedDate, customDate, activeTagIds,
    setActiveAccount, setActiveType, setActivePeriod, setSelectedDate, setCustomDate,
  } = selection;
  const { reloadReferenceData } = data;
  const { resetHomeFilters } = selection;

  const {
    categoryTotals, totalIncomeAll, totalExpensesAll, accountsWithBalance, clear: clearTransactionWindow,
  } = useTransactionWindow({
    activeAccount,
    accounts: data.accounts,
    activePeriod,
    selectedDate,
    customDate,
    firstDayOfWeek: appConfig.firstDayOfWeek,
    activeTagIds,
    version: transactionsVersion,
  });

  const { totalIncome, totalExpenses, activeCategories } = useAppFilters({
    categoryTotals,
    activeType,
    categories: data.categories,
  });

  const tagUsage = useTagUsage(data.tags, transactionsVersion);

  useAppPostLoadEffects(data.loading, refresh);

  const resetAll = useAppReset({
    reloadReferenceData,
    resetHomeFilters,
    clearTransactionWindow,
    refresh,
  });

  const value: AppContextType = useMemo(() => ({
    activeAccount,
    activeType,
    activePeriod,
    selectedDate,
    customDate,
    accounts: data.accounts,
    categories: data.categories,
    tags: data.tags,
    loading: data.loading,
    loadError: data.loadError,
    selectAccount: setActiveAccount,
    changeType: setActiveType,
    changePeriod: setActivePeriod,
    setSelectedDate,
    setCustomDate,
    activeCategories,
    accountsWithBalance,
    totalIncome,
    totalExpenses,
    totalIncomeAll,
    totalExpensesAll,
    transactionsVersion,
    refresh,
    retryInitialLoad: data.retryInitialLoad,
    refreshAccounts: data.refreshAccounts,
    refreshCategories: data.refreshCategories,
    refreshTags: data.refreshTags,
    resetAll,
    dataRefreshing,
    setDataRefreshing,
    activeTagIds,
    toggleTagId: selection.toggleTagId,
    clearTagFilter: selection.clearTagFilter,
    categoriesById: data.categoriesById,
    tagUsage,
  }), [
    activeAccount, activeType, activePeriod, selectedDate, customDate,
    data.accounts, data.categories, data.tags, data.loading, data.loadError, data.categoriesById,
    data.retryInitialLoad, data.refreshAccounts, data.refreshCategories, data.refreshTags,
    setActiveAccount, setActiveType, setActivePeriod, setSelectedDate, setCustomDate,
    activeCategories, accountsWithBalance,
    totalIncome, totalExpenses, totalIncomeAll, totalExpensesAll,
    transactionsVersion, refresh, resetAll, dataRefreshing, setDataRefreshing,
    activeTagIds, selection.toggleTagId, selection.clearTagFilter,
    tagUsage,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
