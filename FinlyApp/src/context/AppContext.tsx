import { createContext, useContext, useState, useMemo, useEffect, useCallback, useRef, type ReactNode } from 'react';
import type { Account, Category, Transaction, Tag } from '../database/types';
import { TRANSACTION_TYPES, UNTAGGED_ID, type Period, type TransactionType, type CategoryWithTotal, USER_ID } from '../constants/types';
import { accountRepository as accountRepo, categoryRepository as categoryRepo, tagRepository as tagRepo } from '../database';
import { materializeDueRecurring } from '../database/recurringService';
import { toggleTagInArray } from '../utils/tagFilter';
import { useConfig, type Config } from './ConfigContext';
import { endOfDay } from '../utils/formatters';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';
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
  transactions: Transaction[];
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
  filteredTransactions: Transaction[];
  activeCategories: CategoryWithTotal[];
  accountsWithBalance: (Account & { balance: number })[];
  totalIncome: number;
  totalExpenses: number;
  totalIncomeAll: number;
  totalExpensesAll: number;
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
  tagsByTransaction: Map<number, number[]>;
}

const AppContext = createContext<AppContextType | null>(null);

function defaultCustomDate(): { start: Date; end: Date } {
  const now = new Date();
  // The whole of today belongs to the range: an end at "now" would hide transactions
  // recorded later today (the built-in periods already use end-of-day).
  return { start: new Date(now.getFullYear(), 0, 1), end: endOfDay(now) };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { config: appConfig, loading: configLoading } = useConfig();
  const [activeAccount, setActiveAccount] = useState<Account | null>(null);
  const [activeType, setActiveType] = useState<TransactionType>(TRANSACTION_TYPES.expense);
  const [activePeriod, setActivePeriod] = useState<Period>(appConfig.homeDefaultPeriod);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [customDate, setCustomDateState] = useState<{ start: Date; end: Date }>(defaultCustomDate);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTagIds, setActiveTagIds] = useState<number[]>([]);
  const [transactionsVersion, setTransactionsVersion] = useState(0);
  const [dataRefreshing, setDataRefreshing] = useState(false);

  const categoriesById = useMemo(
    () => new Map(categories.map(cat => [cat.id, cat])),
    [categories],
  );

  const configRef = useRef(appConfig);
  configRef.current = appConfig;
  const accountsRef = useRef(accounts);
  accountsRef.current = accounts;
  const activeAccountRef = useRef(activeAccount);
  activeAccountRef.current = activeAccount;
  const defaultsRef = useRef({
    id: appConfig.homeDefaultAccountId,
    period: appConfig.homeDefaultPeriod,
  });
  const bootstrapDone = useRef(false);
  const loadRequestId = useRef(0);

  const applyHomeDefaults = useCallback((
    accountsData: Account[],
    cfg: Config = configRef.current,
    { preservePeriod = false }: { preservePeriod?: boolean } = {},
  ) => {
    if (accountsData.length === 0) return;
    if (cfg.homeDefaultAccountId !== null) {
      const found = accountsData.find(a => a.id === cfg.homeDefaultAccountId);
      setActiveAccount(found ?? accountsData[0]);
    } else {
      setActiveAccount(accountsData[0]);
    }
    if (!preservePeriod) setActivePeriod(cfg.homeDefaultPeriod);
  }, []);

  // One startup pass: materialize recurring rules and load the reference data.
  // Home-default changes must not repeat this work (and must not re-materialize).
  const loadInitialData = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    setLoading(true);
    setLoadError(false);
    try {
      try {
        await materializeDueRecurring();
      } catch (error) {
        logError(ERROR_PREFIXES.recurringMaterialize, error);
      }
      const [accountsData, categoriesData, tagsData] = await Promise.all([
        accountRepo.list(USER_ID),
        categoryRepo.list(USER_ID),
        tagRepo.list(USER_ID),
      ]);
      if (requestId !== loadRequestId.current) return;
      const cfg = configRef.current;
      setAccounts(accountsData);
      setCategories(categoriesData);
      setTags(tagsData);
      applyHomeDefaults(accountsData, cfg);
      defaultsRef.current = { id: cfg.homeDefaultAccountId, period: cfg.homeDefaultPeriod };
      bootstrapDone.current = true;
    } catch (error) {
      if (requestId !== loadRequestId.current) return;
      logError(ERROR_PREFIXES.initialDataLoad, error);
      setLoadError(true);
      showErrorAlert();
    } finally {
      if (requestId === loadRequestId.current) setLoading(false);
    }
  }, [applyHomeDefaults]);

  useEffect(() => {
    if (configLoading) return;
    loadInitialData();
    return () => { loadRequestId.current += 1; };
  }, [configLoading, loadInitialData]);

  // Apply a later Home-default change without reloading reference data.
  useEffect(() => {
    if (configLoading || !bootstrapDone.current) return;
    const previous = defaultsRef.current;
    if (
      previous.id === appConfig.homeDefaultAccountId
      && previous.period === appConfig.homeDefaultPeriod
    ) return;
    defaultsRef.current = { id: appConfig.homeDefaultAccountId, period: appConfig.homeDefaultPeriod };
    applyHomeDefaults(accountsRef.current, configRef.current);
  }, [appConfig.homeDefaultAccountId, appConfig.homeDefaultPeriod, configLoading, applyHomeDefaults]);

  // Keep the active account valid after an account is deleted or data is reloaded.
  useEffect(() => {
    const current = activeAccountRef.current;
    if (!current) return;
    if (accounts.some(account => account.id === current.id)) return;
    applyHomeDefaults(accounts, configRef.current, { preservePeriod: true });
  }, [accounts, applyHomeDefaults]);

  const refresh = useCallback(() => {
    setTransactionsVersion(v => v + 1);
  }, []);

  const {
    transactions, tagsByTransaction, totalIncomeAll, totalExpensesAll, accountsWithBalance, clear: clearTransactionWindow,
  } = useTransactionWindow({
    activeAccount,
    accounts,
    activePeriod,
    selectedDate,
    customDate,
    firstDayOfWeek: appConfig.firstDayOfWeek,
    version: transactionsVersion,
  });

  const { filteredTransactions, totalIncome, totalExpenses, activeCategories } = useAppFilters({
    transactions,
    tagsByTransaction,
    activeType,
    activeTagIds,
    categories,
  });

  useRecurringMaterialization(refresh);

  const refreshCategories = useCallback(async () => {
    try {
      const categoriesData = await categoryRepo.list(USER_ID);
      setCategories(categoriesData);
    } catch (error) {
      logError(ERROR_PREFIXES.categoriesRefresh, error);
      showErrorAlert();
    }
  }, []);

  const refreshAccounts = useCallback(async () => {
    try {
      const accountsData = await accountRepo.list(USER_ID);
      setAccounts(accountsData);
      setActiveAccount(prev => {
        if (prev) {
          const fresh = accountsData.find(a => a.id === prev.id);
          if (fresh) return fresh;
        }
        if (accountsData.length === 0) return null;
        if (appConfig.homeDefaultAccountId !== null) {
          const found = accountsData.find(a => a.id === appConfig.homeDefaultAccountId);
          if (found) return found;
        }
        return accountsData[0];
      });
      setTransactionsVersion(v => v + 1);
    } catch (error) {
      logError(ERROR_PREFIXES.accountsRefresh, error);
      showErrorAlert();
    }
  }, [appConfig.homeDefaultAccountId]);

  const refreshTags = useCallback(async () => {
    try {
      const tagsData = await tagRepo.list(USER_ID);
      setTags(tagsData);
      setActiveTagIds(prev => {
        const next = prev.filter(id => id === UNTAGGED_ID || tagsData.some(tag => tag.id === id));
        return next.length === prev.length ? prev : next;
      });
    } catch (error) {
      logError(ERROR_PREFIXES.tagsRefresh, error);
      showErrorAlert();
    }
  }, []);

  const resetAll = useCallback(async (options: ResetAllOptions = {}) => {
    const notifyOnError = options.notifyOnError ?? true;
    try {
      const [accountsData, categoriesData, tagsData] = await Promise.all([
        accountRepo.list(USER_ID),
        categoryRepo.list(USER_ID),
        tagRepo.list(USER_ID),
      ]);
      setAccounts(accountsData);
      setCategories(categoriesData);
      setTags(tagsData);
      applyHomeDefaults(accountsData);
      setActiveTagIds([]);
      clearTransactionWindow();
      setSelectedDate(new Date());
      setCustomDateState(defaultCustomDate());
      setTransactionsVersion(v => v + 1);
      return true;
    } catch (error) {
      logError(ERROR_PREFIXES.dataReset, error);
      if (notifyOnError) showErrorAlert();
      return false;
    }
  }, [applyHomeDefaults, clearTransactionWindow]);

  const toggleTagId = useCallback((id: number) => {
    setActiveTagIds(prev => toggleTagInArray(prev, id));
  }, []);

  const clearTagFilter = useCallback(() => {
    setActiveTagIds([]);
  }, []);

  const value: AppContextType = useMemo(() => ({
    activeAccount,
    activeType,
    activePeriod,
    selectedDate,
    customDate,
    accounts,
    categories,
    transactions,
    tags,
    loading,
    loadError,
    selectAccount: setActiveAccount,
    changeType: setActiveType,
    changePeriod: setActivePeriod,
    setSelectedDate,
    setCustomDate: setCustomDateState,
    filteredTransactions,
    activeCategories,
    accountsWithBalance,
    totalIncome,
    totalExpenses,
    totalIncomeAll,
    totalExpensesAll,
    refresh,
    retryInitialLoad: loadInitialData,
    refreshAccounts,
    refreshCategories,
    refreshTags,
    resetAll,
    dataRefreshing,
    setDataRefreshing,
    activeTagIds,
    toggleTagId,
    clearTagFilter,
    tagsByTransaction,
    categoriesById,
  }), [
    activeAccount, activeType, activePeriod, selectedDate, customDate,
    accounts, categories, transactions, tags, loading, dataRefreshing, categoriesById,
    loadError,
    filteredTransactions, activeCategories, accountsWithBalance,
    totalIncome, totalExpenses, totalIncomeAll, totalExpensesAll,
    refresh, loadInitialData, refreshAccounts, refreshCategories, refreshTags, resetAll,
    activeTagIds, toggleTagId, clearTagFilter, tagsByTransaction,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
