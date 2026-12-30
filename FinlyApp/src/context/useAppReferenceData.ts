import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import type { Account, Category, Config, Tag } from '../database/types';
import { accountRepository as accountRepo, categoryRepository as categoryRepo, tagRepository as tagRepo } from '../database';
import { materializeDueRecurring } from '../database/recurringService';
import { USER_ID } from '../constants/types';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';
import type { ApplyHomeDefaultsOptions } from './useAppHomeSelection';

interface Options {
  config: Config;
  configLoading: boolean;
  activeAccount: Account | null;
  applyHomeDefaults: (accountsData: Account[], cfg: Config, options?: ApplyHomeDefaultsOptions) => void;
  reconcileActiveAccount: (accountsData: Account[], defaultAccountId: number | null) => void;
  pruneActiveTags: (tagsData: Tag[]) => void;
  onTransactionsChanged: () => void;
}

export function useAppReferenceData({
  config,
  configLoading,
  activeAccount,
  applyHomeDefaults,
  reconcileActiveAccount,
  pruneActiveTags,
  onTransactionsChanged,
}: Options) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const categoriesById = useMemo(
    () => new Map(categories.map(cat => [cat.id, cat])),
    [categories],
  );

  const configRef = useRef(config);
  configRef.current = config;
  const accountsRef = useRef(accounts);
  accountsRef.current = accounts;
  const defaultsRef = useRef({
    id: config.homeDefaultAccountId,
    period: config.homeDefaultPeriod,
  });
  const bootstrapDone = useRef(false);
  const loadRequestId = useRef(0);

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
      previous.id === config.homeDefaultAccountId
      && previous.period === config.homeDefaultPeriod
    ) return;
    defaultsRef.current = { id: config.homeDefaultAccountId, period: config.homeDefaultPeriod };
    applyHomeDefaults(accountsRef.current, configRef.current);
  }, [config.homeDefaultAccountId, config.homeDefaultPeriod, configLoading, applyHomeDefaults]);

  // Keep the active account valid after an account is deleted or data is reloaded.
  useEffect(() => {
    if (!activeAccount) return;
    if (accounts.some(account => account.id === activeAccount.id)) return;
    applyHomeDefaults(accounts, configRef.current, { preservePeriod: true });
  }, [accounts, activeAccount, applyHomeDefaults]);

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
      reconcileActiveAccount(accountsData, config.homeDefaultAccountId);
      onTransactionsChanged();
    } catch (error) {
      logError(ERROR_PREFIXES.accountsRefresh, error);
      showErrorAlert();
    }
  }, [config.homeDefaultAccountId, reconcileActiveAccount, onTransactionsChanged]);

  const refreshTags = useCallback(async () => {
    try {
      const tagsData = await tagRepo.list(USER_ID);
      setTags(tagsData);
      pruneActiveTags(tagsData);
    } catch (error) {
      logError(ERROR_PREFIXES.tagsRefresh, error);
      showErrorAlert();
    }
  }, [pruneActiveTags]);

  const reloadReferenceData = useCallback(async () => {
    const [accountsData, categoriesData, tagsData] = await Promise.all([
      accountRepo.list(USER_ID),
      categoryRepo.list(USER_ID),
      tagRepo.list(USER_ID),
    ]);
    setAccounts(accountsData);
    setCategories(categoriesData);
    setTags(tagsData);
    applyHomeDefaults(accountsData, configRef.current);
  }, [applyHomeDefaults]);

  return {
    accounts,
    categories,
    tags,
    loading,
    loadError,
    categoriesById,
    retryInitialLoad: loadInitialData,
    refreshCategories,
    refreshAccounts,
    refreshTags,
    reloadReferenceData,
  };
}
