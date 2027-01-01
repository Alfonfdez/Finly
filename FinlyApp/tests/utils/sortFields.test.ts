import { describe, it, expect } from 'vitest';
import {
  accountSortFields,
  categorySortFields,
  commentSortFields,
  recurringSortFields,
  tagSortFields,
  transactionSortFields,
} from '../../src/utils/sortFields';
import {
  ACCOUNT_SORT_BY,
  CATEGORY_SORT_BY,
  COMMENT_SORT_BY,
  RECURRING_SORT_BY,
  SORT_BY,
  TAG_SORT_BY,
} from '../../src/constants/types';

describe('sort field factories', () => {
  it('builds transaction fields in order', () => {
    expect(transactionSortFields({ transactions_sort_date: 'Date', transactions_sort_amount: 'Amount' })).toEqual([
      { key: SORT_BY.date, label: 'Date' },
      { key: SORT_BY.amount, label: 'Amount' },
    ]);
  });

  it('builds recurring fields in order', () => {
    expect(recurringSortFields({
      recurring_sort_next_due: 'Next due',
      recurring_sort_name: 'Name',
      recurring_sort_amount: 'Amount',
      recurring_sort_created: 'Created',
    })).toEqual([
      { key: RECURRING_SORT_BY.nextDue, label: 'Next due' },
      { key: RECURRING_SORT_BY.name, label: 'Name' },
      { key: RECURRING_SORT_BY.amount, label: 'Amount' },
      { key: RECURRING_SORT_BY.created, label: 'Created' },
    ]);
  });

  it('builds tag, comment, account and category fields in order', () => {
    expect(tagSortFields({ tags_sort_name: 'Name', tags_sort_created: 'Created', tags_sort_usage: 'Usage' })).toEqual([
      { key: TAG_SORT_BY.name, label: 'Name' },
      { key: TAG_SORT_BY.created, label: 'Created' },
      { key: TAG_SORT_BY.usage, label: 'Usage' },
    ]);
    expect(commentSortFields({ comments_sort_name: 'Name', comments_sort_last_used: 'Last used', comments_sort_usage: 'Usage' })).toEqual([
      { key: COMMENT_SORT_BY.name, label: 'Name' },
      { key: COMMENT_SORT_BY.lastUsed, label: 'Last used' },
      { key: COMMENT_SORT_BY.usage, label: 'Usage' },
    ]);
    expect(accountSortFields({ accounts_sort_name: 'Name', accounts_sort_balance: 'Balance' })).toEqual([
      { key: ACCOUNT_SORT_BY.name, label: 'Name' },
      { key: ACCOUNT_SORT_BY.balance, label: 'Balance' },
    ]);
    expect(categorySortFields({ categories_sort_name: 'Name', categories_sort_usage: 'Usage' })).toEqual([
      { key: CATEGORY_SORT_BY.name, label: 'Name' },
      { key: CATEGORY_SORT_BY.usage, label: 'Usage' },
    ]);
  });
});
