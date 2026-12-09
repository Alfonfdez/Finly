import type { Transaction, Category } from '../database/types';
import { getDisplayAccountName, getDisplayCategoryName } from '../i18n';
import { matchesAllTerms } from './search';

interface TransactionSearchContext {
  category?: Category;
  tags?: { name: string }[];
  account?: { id: number; name: string };
  /** Name of the recurring rule that generated the transaction. */
  recurringName?: string;
}

export function matchesTransactionSearch(
  tx: Transaction,
  ctx: TransactionSearchContext,
  query: string,
): boolean {
  const description = (tx.description ?? '').toLowerCase();
  const categoryName = ctx.category ? getDisplayCategoryName(ctx.category).toLowerCase() : '';
  const tagNames = (ctx.tags ?? []).map(tag => tag.name.toLowerCase());
  // The seed stores the English default name while the UI shows the localized
  // one, so both are searchable ("My Wallet" and "Mi Cartera").
  const accountNames = ctx.account
    ? [ctx.account.name.toLowerCase(), getDisplayAccountName(ctx.account).toLowerCase()]
    : [];
  const recurringName = (ctx.recurringName ?? '').toLowerCase();
  return matchesAllTerms(query, description, categoryName, ...accountNames, recurringName, ...tagNames);
}
