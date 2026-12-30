import { useState, useCallback } from 'react';
import type { Account, Config, Tag } from '../database/types';
import { TRANSACTION_TYPES, UNTAGGED_ID, type Period, type TransactionType } from '../constants/types';
import { toggleTagInArray } from '../utils/tagFilter';
import { endOfDay } from '../utils/dateMath';

function defaultCustomDate(): { start: Date; end: Date } {
  const now = new Date();
  // The whole of today belongs to the range: an end at "now" would hide transactions
  // recorded later today (the built-in periods already use end-of-day).
  return { start: new Date(now.getFullYear(), 0, 1), end: endOfDay(now) };
}

export interface ApplyHomeDefaultsOptions {
  preservePeriod?: boolean;
}

export function useAppHomeSelection(homeDefaultPeriod: Period) {
  const [activeAccount, setActiveAccount] = useState<Account | null>(null);
  const [activeType, setActiveType] = useState<TransactionType>(TRANSACTION_TYPES.expense);
  const [activePeriod, setActivePeriod] = useState<Period>(homeDefaultPeriod);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [customDate, setCustomDate] = useState<{ start: Date; end: Date }>(defaultCustomDate);
  const [activeTagIds, setActiveTagIds] = useState<number[]>([]);

  const applyHomeDefaults = useCallback((
    accountsData: Account[],
    cfg: Config,
    { preservePeriod = false }: ApplyHomeDefaultsOptions = {},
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

  const reconcileActiveAccount = useCallback((accountsData: Account[], defaultAccountId: number | null) => {
    setActiveAccount(prev => {
      if (prev) {
        const fresh = accountsData.find(a => a.id === prev.id);
        if (fresh) return fresh;
      }
      if (accountsData.length === 0) return null;
      if (defaultAccountId !== null) {
        const found = accountsData.find(a => a.id === defaultAccountId);
        if (found) return found;
      }
      return accountsData[0];
    });
  }, []);

  const pruneActiveTags = useCallback((tagsData: Tag[]) => {
    setActiveTagIds(prev => {
      const next = prev.filter(id => id === UNTAGGED_ID || tagsData.some(tag => tag.id === id));
      return next.length === prev.length ? prev : next;
    });
  }, []);

  const resetHomeFilters = useCallback(() => {
    setActiveTagIds([]);
    setSelectedDate(new Date());
    setCustomDate(defaultCustomDate());
  }, []);

  const toggleTagId = useCallback((id: number) => {
    setActiveTagIds(prev => toggleTagInArray(prev, id));
  }, []);

  const clearTagFilter = useCallback(() => {
    setActiveTagIds([]);
  }, []);

  return {
    activeAccount,
    activeType,
    activePeriod,
    selectedDate,
    customDate,
    activeTagIds,
    setActiveAccount,
    setActiveType,
    setActivePeriod,
    setSelectedDate,
    setCustomDate,
    applyHomeDefaults,
    reconcileActiveAccount,
    pruneActiveTags,
    resetHomeFilters,
    toggleTagId,
    clearTagFilter,
  };
}
