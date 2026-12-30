import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useFocusLoad } from './useFocusLoad';
import { useSortPreference } from './useSortPreference';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useSearchFilter } from './useSearchFilter';
import { useBulkDelete } from './useBulkDelete';
import { t, getDisplayCategoryName } from '../i18n';
import {
  ROUTES,
  USER_ID,
  RULE_INACTIVE,
  TYPE_FILTERS,
  type NavigationProp,
  type RecurringStatus,
  type TransactionTypeFilter,
} from '../constants/types';
import { isRecurrenceEnded, recurringStatus } from '../utils/recurrence';
import { todayDateOnly } from '../utils/dateMath';
import { recurrenceFrequencyLabels } from '../utils/recurrenceSummary';
import { defaultRecurringSortDirection, sortRecurringRules } from '../utils/recurringSort';
import { filterRecurringRules } from '../utils/recurringFilter';
import { isTotalAccount } from '../database/helpers';
import { recurringRepository } from '../database';
import { setRecurringRuleActive } from '../database/recurringService';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import type { RecurringRule } from '../database/types';

export function useRecurringListScreen(navigation: NavigationProp<'Recurring'>) {
  const { config, updateConfig } = useConfig();
  const labels = t();
  const { accountsWithBalance, categoriesById, refresh } = useApp();

  const loadRules = useCallback(async () => {
    const rules = await recurringRepository.list(USER_ID);
    const counts = await recurringRepository.countOccurrencesByRuleIds(rules.map(r => r.id));
    return { rules, counts };
  }, []);
  const {
    data, setData, loading, error, retry,
  } = useFocusLoad(
    loadRules,
    { rules: [] as RecurringRule[], counts: new Map<number, number>() },
  );
  const { rules, counts } = data;
  const today = todayDateOnly();

  const sortBy = config.recurringSortBy;
  const sortDirection = config.recurringSortDirection;
  const statusFilter = config.recurringStatusFilter;
  const [typeTab, setTypeTab] = useState<TransactionTypeFilter>(TYPE_FILTERS.all);
  const [selectedAccountId, setSelectedAccountId] = useState<number | undefined>(undefined);
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  // A ref mirrors the state so a same-tick double tap is still rejected (the settled
  // state would only be visible on the next render).
  const busyRuleIdsRef = useRef<Set<number>>(new Set());
  const [busyRuleIds, setBusyRuleIds] = useState<ReadonlySet<number>>(() => new Set());
  const setRuleBusy = useCallback((ruleId: number, busy: boolean) => {
    const next = new Set(busyRuleIdsRef.current);
    if (busy) next.add(ruleId); else next.delete(ruleId);
    busyRuleIdsRef.current = next;
    setBusyRuleIds(next);
  }, []);

  // Default to the "Total" account (every rule) once accounts load.
  const totalAccountId = useMemo(() => accountsWithBalance.find(isTotalAccount)?.id, [accountsWithBalance]);
  useEffect(() => {
    if (selectedAccountId !== undefined) return;
    const fallback = totalAccountId ?? accountsWithBalance[0]?.id;
    if (fallback !== undefined) setSelectedAccountId(fallback);
  }, [selectedAccountId, totalAccountId, accountsWithBalance]);

  const handleStatusFilterChange = useCallback((next: RecurringStatus[]) => {
    updateConfig({ recurringStatusFilter: next });
  }, [updateConfig]);

  const selectedAccount = accountsWithBalance.find(a => a.id === selectedAccountId);
  const isTotal = !selectedAccount || isTotalAccount(selectedAccount);

  const openAccountModal = useCallback(() => setAccountModalVisible(true), []);
  const closeAccountModal = useCallback(() => setAccountModalVisible(false), []);
  const selectAccount = useCallback((id: number) => {
    setSelectedAccountId(id);
    setAccountModalVisible(false);
  }, []);

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultRecurringSortDirection,
    onChange: next => updateConfig({ recurringSortBy: next.by, recurringSortDirection: next.direction }),
  });

  const select = useSelectAndSearch<number>();
  const {
    searchText,
    selectMode, selectedIds,
    toggleItem, exitSelectMode,
  } = select;

  const frequencyLabels = recurrenceFrequencyLabels(labels);

  const typeAndAccountRules = useMemo(
    () => filterRecurringRules(rules, { type: typeTab, accountId: selectedAccountId, isTotal }),
    [rules, typeTab, selectedAccountId, isTotal],
  );

  const statusFilteredRules = useMemo(
    () => (statusFilter.length === 0 ? typeAndAccountRules : typeAndAccountRules.filter(rule => statusFilter.includes(recurringStatus(rule, today)))),
    [typeAndAccountRules, statusFilter, today],
  );

  const filteredRules = useSearchFilter(statusFilteredRules, searchText, (rule) => {
    const category = categoriesById.get(rule.category_id);
    return [
      rule.name,
      category ? getDisplayCategoryName(category) : '',
      rule.description ?? '',
      frequencyLabels[rule.frequency],
    ];
  });

  const visibleIds = useMemo(() => filteredRules.map((rule) => rule.id), [filteredRules]);

  const sortedRules = useMemo(
    () => sortRecurringRules(filteredRules, sortBy, sortDirection),
    [filteredRules, sortBy, sortDirection],
  );

  const handleToggleActive = useCallback(async (rule: RecurringRule, value: boolean) => {
    // The switch is disabled for finished rules; guard here anyway (the service
    // also refuses to resume an ended rule). Pausing clears the flag; resuming
    // skips the paused window.
    if (isRecurrenceEnded(rule, rule.next_due, todayDateOnly())) return;
    // One write per rule at a time: a second tap while resuming would interleave
    // the optimistic pause with the reloaded list.
    if (busyRuleIdsRef.current.has(rule.id)) return;
    setRuleBusy(rule.id, true);
    try {
      await runWithErrorAlert(async () => {
        await setRecurringRuleActive(rule.id, value);
        if (value) {
          setData(await loadRules());
          refresh();
        } else {
          setData(prev => ({ ...prev, rules: prev.rules.map(r => (r.id === rule.id ? { ...r, active: RULE_INACTIVE } : r)) }));
        }
      }, ERROR_PREFIXES.recurringUpdate);
    } finally {
      setRuleBusy(rule.id, false);
    }
  }, [setData, refresh, loadRules, setRuleBusy]);

  const handleRulePress = useCallback((rule: RecurringRule) => {
    if (selectMode) { toggleItem(rule.id); return; }
    navigation.navigate(ROUTES.modifyRecurring, { ruleId: rule.id });
  }, [selectMode, toggleItem, navigation]);

  const {
    deleteModalVisible, busy, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = useBulkDelete({
    selectedIds,
    visibleIds,
    exitSelectMode,
    deleteFn: (ids) => recurringRepository.deleteMany(ids),
    afterDelete: async () => { setData(await loadRules()); refresh(); },
    errorPrefix: ERROR_PREFIXES.recurringDelete,
  });

  return {
    rules,
    counts,
    loading,
    error,
    retry,
    today,
    accountsWithBalance,
    categoriesById,
    sortBy,
    sortDirection,
    statusFilter,
    typeTab,
    setTypeTab,
    selectedAccountId,
    accountModalVisible,
    openAccountModal,
    closeAccountModal,
    selectAccount,
    handleStatusFilterChange,
    handleToggleSort,
    handleToggleDirection,
    select,
    visibleIds,
    sortedRules,
    busyRuleIds,
    handleToggleActive,
    handleRulePress,
    deleteModalVisible,
    busy,
    openDeleteModal,
    closeDeleteModal,
    confirmBulkDelete,
  };
}
