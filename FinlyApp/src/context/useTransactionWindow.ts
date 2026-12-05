import { useCallback, useEffect, useState } from 'react';
import type { Account, Transaction } from '../database/types';
import { accountRepository as accountRepo, transactionRepository as transactionRepo } from '../database';
import { isTotalAccount } from '../database/helpers';
import {
  TRANSACTION_TYPES,
  DATE_MIN,
  DATE_MAX,
  type FirstDay,
  type Period,
} from '../constants/types';
import { formatDateForDB, resolvePeriodRange } from '../utils/formatters';
import { ERROR_PREFIXES, logError } from '../utils/errors';

async function fetchTransactionsAndTags(
  account: Account,
  period: Period,
  date: Date,
  customDateRange: { start: Date; end: Date },
  firstDay: FirstDay,
): Promise<{ data: Transaction[]; tagMap: Map<number, number[]> }> {
  const dates = resolvePeriodRange(period, date, customDateRange, firstDay);
  const isTotal = isTotalAccount(account);
  const data = await transactionRepo.list({
    account_id: isTotal ? undefined : account.id,
    start_date: formatDateForDB(dates.start),
    end_date: formatDateForDB(dates.end),
  });

  const txnIds = data.map(t => t.id);
  const tagLinks = await transactionRepo.getTagsByTransactionIds(txnIds);
  const tagMap = new Map<number, number[]>();
  for (const t of data) {
    tagMap.set(t.id, []);
  }
  for (const link of tagLinks) {
    const existing = tagMap.get(link.transaction_id) ?? [];
    existing.push(link.tag_id);
    tagMap.set(link.transaction_id, existing);
  }
  return { data, tagMap };
}

interface UseTransactionWindowOptions {
  activeAccount: Account | null;
  accounts: Account[];
  activePeriod: Period;
  selectedDate: Date;
  customDate: { start: Date; end: Date };
  firstDayOfWeek: FirstDay;
  /** Bumped by `refresh()` / deletes to re-run the query. */
  version: number;
}

/**
 * The transactions visible for the Home window (account + period), their tag
 * links, the account balances and the lifetime totals per type.
 */
export function useTransactionWindow({
  activeAccount,
  accounts,
  activePeriod,
  selectedDate,
  customDate,
  firstDayOfWeek,
  version,
}: UseTransactionWindowOptions) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tagsByTransaction, setTagsByTransaction] = useState<Map<number, number[]>>(new Map());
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

        const [{ data, tagMap }, [income, expenses], balancesResult] = await Promise.all([
          fetchTransactionsAndTags(account, activePeriod, selectedDate, customDate, firstDayOfWeek),
          Promise.all([
            transactionRepo.totalByPeriod(accountId, TRANSACTION_TYPES.income, DATE_MIN, DATE_MAX),
            transactionRepo.totalByPeriod(accountId, TRANSACTION_TYPES.expense, DATE_MIN, DATE_MAX),
          ]),
          accountRepo.getBalances(),
        ]);
        if (!active) return;

        setTransactions(data);
        setTagsByTransaction(tagMap);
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
  }, [activeAccount, activePeriod, selectedDate, customDate, accounts, version, firstDayOfWeek]);

  const clear = useCallback(() => {
    setTransactions([]);
    setTagsByTransaction(new Map());
  }, []);

  return {
    transactions,
    tagsByTransaction,
    totalIncomeAll,
    totalExpensesAll,
    accountsWithBalance,
    clear,
  };
}
