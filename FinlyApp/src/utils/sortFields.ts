import {
  SORT_BY, RECURRING_SORT_BY, TAG_SORT_BY, COMMENT_SORT_BY, ACCOUNT_SORT_BY, CATEGORY_SORT_BY,
  type SortBy, type RecurringSortBy, type TagSortBy, type CommentSortBy, type AccountSortBy, type CategorySortBy,
} from '../constants/types';

export interface SortField<T extends string> {
  key: T;
  label: string;
}

export function transactionSortFields(labels: {
  transactions_sort_date: string;
  transactions_sort_amount: string;
}): SortField<SortBy>[] {
  return [
    { key: SORT_BY.date, label: labels.transactions_sort_date },
    { key: SORT_BY.amount, label: labels.transactions_sort_amount },
  ];
}

export function recurringSortFields(labels: {
  recurring_sort_next_due: string;
  recurring_sort_name: string;
  recurring_sort_amount: string;
  recurring_sort_created: string;
}): SortField<RecurringSortBy>[] {
  return [
    { key: RECURRING_SORT_BY.nextDue, label: labels.recurring_sort_next_due },
    { key: RECURRING_SORT_BY.name, label: labels.recurring_sort_name },
    { key: RECURRING_SORT_BY.amount, label: labels.recurring_sort_amount },
    { key: RECURRING_SORT_BY.created, label: labels.recurring_sort_created },
  ];
}

export function tagSortFields(labels: {
  tags_sort_name: string;
  tags_sort_created: string;
  tags_sort_usage: string;
}): SortField<TagSortBy>[] {
  return [
    { key: TAG_SORT_BY.name, label: labels.tags_sort_name },
    { key: TAG_SORT_BY.created, label: labels.tags_sort_created },
    { key: TAG_SORT_BY.usage, label: labels.tags_sort_usage },
  ];
}

export function commentSortFields(labels: {
  comments_sort_name: string;
  comments_sort_last_used: string;
  comments_sort_usage: string;
}): SortField<CommentSortBy>[] {
  return [
    { key: COMMENT_SORT_BY.name, label: labels.comments_sort_name },
    { key: COMMENT_SORT_BY.lastUsed, label: labels.comments_sort_last_used },
    { key: COMMENT_SORT_BY.usage, label: labels.comments_sort_usage },
  ];
}

export function accountSortFields(labels: {
  accounts_sort_name: string;
  accounts_sort_balance: string;
}): SortField<AccountSortBy>[] {
  return [
    { key: ACCOUNT_SORT_BY.name, label: labels.accounts_sort_name },
    { key: ACCOUNT_SORT_BY.balance, label: labels.accounts_sort_balance },
  ];
}

export function categorySortFields(labels: {
  categories_sort_name: string;
  categories_sort_usage: string;
}): SortField<CategorySortBy>[] {
  return [
    { key: CATEGORY_SORT_BY.name, label: labels.categories_sort_name },
    { key: CATEGORY_SORT_BY.usage, label: labels.categories_sort_usage },
  ];
}
