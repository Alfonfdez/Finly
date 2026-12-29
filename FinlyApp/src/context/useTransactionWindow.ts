import { useCallback, useEffect, useState } from 'react';
import type { Account } from '../database/types';
import { accountRepository as accountRepo, transactionRepository as transactionRepo } from '../database';
import type { CategoryTotals } from '../database/repositories/transactionRepo';
import { isTotalAccount } from '../database/helpers';
import {
  TRANSACTION_TYPES,
  DATE_MIN,
  DATE_MAX,
  type FirstDay,
  type Period,
} from '../constants/types';
import { formatDateForDB } from '../utils/dbDates';
import { resolvePeriodRange } from '../utils/dateMath';
import { ERROR_PREFIXES, logError } from '../utils/errors';

interface UseTransactionWindowOptions {
  activeAccount: Account | null;
  accounts: Account[];
  activePeriod: Period;
  selectedDate: Date;
  customDate: { start: Date; end: Date };
  firstDayOfWeek: FirstDay;
  /** Active tag filter: the aggregate applies it in SQL. */
  activeTagIds: number[];
  /** Bumped by `refresh()` / deletes to re-run the query. */
  version: number;
}

/**
 * The Home window (account + period + tags): per-category aggregates for the
 * chart, the account balances and the lifetime totals per type. The rows
 * themselves are never loaded.
 */
export function useTransactionWindow({
  activeAccount,
  accounts,
  activePeriod,
  selectedDate,
  customDate,
  firstDayOfWeek,
  activeTagIds,
  version,
}: UseTransactionWindowOptions) {
  const [categoryTotals, setCategoryTotals] = useState<CategoryTotals>(new Map());
  const [totalIncomeAll, setTotalIncomeAll] = useState(0);
  const [totalExpensesAll, setTotalExpensesAll] = useState(0);
  const [accountsWithBalance, setAccountsWithBalance] = useState<(Account & { balance: number })[]>([]);

  useEffect(() => {
    if (!activeAccount) return;
    const account = activeAccount;
    let active = true;
    async function refreshAll() {
      try {
        const isTotal = isTotalAccount(account);
        const accountId = isTotal ? null : account.id;
        const nonTotal = accounts.filter(a => !isTotalAccount(a));
        const dates = resolvePeriodRange(activePeriod, selectedDate, customDate, firstDayOfWeek);

        const [totals, [income, expenses], balancesResult] = await Promise.all([
          transactionRepo.categoryTotals(
            accountId,
            formatDateForDB(dates.start),
            formatDateForDB(dates.end),
            activeTagIds.length > 0 ? activeTagIds : undefined,
          ),
          Promise.all([
            transactionRepo.totalByPeriod(accountId, TRANSACTION_TYPES.income, DATE_MIN, DATE_MAX),
            transactionRepo.totalByPeriod(accountId, TRANSACTION_TYPES.expense, DATE_MIN, DATE_MAX),
          ]),
          accountRepo.getBalances(),
        ]);
        if (!active) return;

        setCategoryTotals(totals);
        setTotalIncomeAll(income);
        setTotalExpensesAll(expenses);

        const balanceById = new Map(balancesResult.map(b => [b.account_id, b.balance]));
        const totalBalance = nonTotal.reduce((sum, a) => sum + (balanceById.get(a.id) ?? 0), 0);
        setAccountsWithBalance(
          accounts.map((a) =>
            isTotalAccount(a)
              ? { ...a, balance: totalBalance }
              : { ...a, balance: balanceById.get(a.id) ?? 0 },
          ),
        );
      } catch (error) {
        // Background refresh: keep the last good data and let the next refresh
        // retry. A modal here reads as "your last action failed", which is wrong —
        // the write that triggered the refresh was already committed.
        logError(ERROR_PREFIXES.dataRefresh, error);
      }
    }
    refreshAll();
    return () => { active = false; };
  }, [activeAccount, activePeriod, selectedDate, customDate, accounts, activeTagIds, version, firstDayOfWeek]);

  const clear = useCallback(() => {
    setCategoryTotals(new Map());
  }, []);

  return {
    categoryTotals,
    totalIncomeAll,
    totalExpensesAll,
    accountsWithBalance,
    clear,
  };
}
