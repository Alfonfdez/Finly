import type { Transaction } from '../database/types';

export interface TransactionSection {
  date: string;
  data: Transaction[];
}

/**
 * Group already-sorted rows into one section per day (the `YYYY-MM-DD` prefix of
 * the stored timestamp). Section order follows the rows, so the caller keeps its
 * own date/amount ordering.
 */
export function buildTransactionSections(rows: readonly Transaction[]): TransactionSection[] {
  const grouped = new Map<string, Transaction[]>();
  for (const tx of rows) {
    const dateKey = tx.date.split(' ')[0];
    const existing = grouped.get(dateKey);
    if (existing) {
      existing.push(tx);
    } else {
      grouped.set(dateKey, [tx]);
    }
  }
  return Array.from(grouped.entries()).map(([date, data]) => ({ date, data }));
}
