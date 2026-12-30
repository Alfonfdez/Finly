import { createContext, useContext, useEffect, useRef, useState, useMemo, useCallback, type ReactNode } from 'react';
import type { Account, Category, Tag } from '../database/types';
import { autoMergeDuplicatePhotos } from '../database';
import { type Period, type TransactionType, type CategoryWithTotal } from '../constants/types';
import { useConfig } from './ConfigContext';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';
import { useAppHomeSelection } from './useAppHomeSelection';
import { useAppReferenceData } from './useAppReferenceData';
import { useAppFilters } from './useAppFilters';
import { useRecurringMaterialization } from './useRecurringMaterialization';
import { useTransactionWindow } from './useTransactionWindow';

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
}

export interface ResetAllOptions {
  /** Show the generic reset-failure alert. Defaults to true. */
  notifyOnError?: boolean;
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
  const [transactionsVersion, setTransactionsVersion] = useState(0);
  const [dataRefreshing, setDataRefreshing] = useState(false);

  const selection = useAppHomeSelection(appConfig.homeDefaultPeriod);
  const refresh = useCallback(() => {
    setTransactionsVersion(v => v + 1);
  }, []);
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

  useRecurringMaterialization(refresh);

  // Legacy photos may still be stored as separate copies; collapse them once
  // in the background so the user never has to run a cleanup.
  const dedupeStarted = useRef(false);
  useEffect(() => {
    if (data.loading || dedupeStarted.current) return undefined;
    dedupeStarted.current = true;
    let active = true;
    void (async () => {
      const result = await autoMergeDuplicatePhotos();
      if (active && result.files > 0) refresh();
    })();
    return () => {
      active = false;
    };
  }, [data.loading, refresh]);

  const resetAll = useCallback(async (options: ResetAllOptions = {}) => {
    const notifyOnError = options.notifyOnError ?? true;
    try {
      await reloadReferenceData();
      resetHomeFilters();
      clearTransactionWindow();
      setTransactionsVersion(v => v + 1);
      return true;
    } catch (error) {
      logError(ERROR_PREFIXES.dataReset, error);
      if (notifyOnError) showErrorAlert();
      return false;
    }
  }, [reloadReferenceData, resetHomeFilters, clearTransactionWindow]);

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
  }), [
    activeAccount, activeType, activePeriod, selectedDate, customDate,
    data.accounts, data.categories, data.tags, data.loading, data.loadError, data.categoriesById,
    data.retryInitialLoad, data.refreshAccounts, data.refreshCategories, data.refreshTags,
    setActiveAccount, setActiveType, setActivePeriod, setSelectedDate, setCustomDate,
    activeCategories, accountsWithBalance,
    totalIncome, totalExpenses, totalIncomeAll, totalExpensesAll,
    transactionsVersion, refresh, resetAll, dataRefreshing,
    activeTagIds, selection.toggleTagId, selection.clearTagFilter,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
