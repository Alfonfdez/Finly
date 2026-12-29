import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const USER_ID = 1;

export const UNTAGGED_ID = -1;

export const TOTAL_ACCOUNT_FLAGS = {
  regular: 0,
  total: 1,
} as const;

export function isTotalAccount(account: { is_total?: number }): boolean {
  return (account.is_total ?? TOTAL_ACCOUNT_FLAGS.regular) === TOTAL_ACCOUNT_FLAGS.total;
}

export const OTHERS_CATEGORY_ID = 15;
export const OTHER_CATEGORY_ID = 18;
export const CATEGORY_USAGE_WINDOW_DAYS = 90;

export const DATE_MIN = '1900-01-01';
export const DATE_MAX = '2100-12-31';

export const UNTAGGED_LABEL = 'Untagged';
export const DELETE_ALL_CONFIRMATION = 'DELETE';

export const TRANSACTION_TYPES = {
  expense: 'expense',
  income: 'income',
} as const;

export type TransactionType = keyof typeof TRANSACTION_TYPES;

export const RECURRENCE_FREQUENCIES = {
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
  yearly: 'yearly',
} as const;

export type RecurrenceFrequency = keyof typeof RECURRENCE_FREQUENCIES;

export const RECURRENCE_SCOPES = {
  future: 'future',
  futureAndPast: 'futureAndPast',
} as const;

export type RecurrenceScope = keyof typeof RECURRENCE_SCOPES;

/** Why a recurring rule name is not acceptable (produced by `useRecurringDraft`,
 *  consumed by the form's bottom hint). */
export const RECURRING_NAME_ERRORS = {
  required: 'required',
  taken: 'taken',
} as const;

export type RecurringNameError = keyof typeof RECURRING_NAME_ERRORS;

/** Intrinsic rule invariants rejected by the service (the form already prevents them). */
export const RECURRING_RULE_ERRORS = {
  nameRequired: 'nameRequired',
  intervalInvalid: 'intervalInvalid',
  endNotAfterStart: 'endNotAfterStart',
  tooManyOccurrences: 'tooManyOccurrences',
} as const;

export type RecurringRuleError = keyof typeof RECURRING_RULE_ERRORS;

/** `day_of_month` anchor meaning "the last day of the month" for a monthly/yearly rule. */
export const LAST_DAY_OF_MONTH = 31;
/** `recurring_rules.active` flag values (stored as an integer in SQLite). */
export const RULE_ACTIVE = 1;
export const RULE_INACTIVE = 0;

export type TransactionDraft = {
  account_id: number;
  category_id: number;
  type: TransactionType;
  amount: number;
  description: string | null;
  photo: string | null;
  date: string;
};

/** The recurrence fields shared by the form draft, the create params and the edit params. */
export type RecurrenceSpec = {
  frequency: RecurrenceFrequency;
  interval: number;
  endDate: string | null;
  /** Monthly/yearly: anchor on the last day of the month instead of the start day. */
  lastDay?: boolean;
};

export type RecurrenceDraft = RecurrenceSpec & {
  name: string;
};

export const TYPE_FILTERS = {
  all: 'all',
  ...TRANSACTION_TYPES,
} as const;

export type TransactionTypeFilter = keyof typeof TYPE_FILTERS;

export const PERIODS = {
  day: 'day',
  week: 'week',
  month: 'month',
  year: 'year',
  custom: 'custom',
} as const;

export type Period = keyof typeof PERIODS;

export const THEMES = {
  dark: 'dark',
  light: 'light',
  system: 'system',
} as const;

export type Theme = keyof typeof THEMES;

export const TEXT_SIZES = {
  small: 'small',
  medium: 'medium',
  large: 'large',
} as const;

export type TextSize = keyof typeof TEXT_SIZES;

export const SORT_BY = {
  date: 'date',
  amount: 'amount',
} as const;

export type SortBy = keyof typeof SORT_BY;

export const SORT_DIRECTIONS = {
  asc: 'asc',
  desc: 'desc',
} as const;

export type SortDirection = keyof typeof SORT_DIRECTIONS;

/** Which transaction list a sort preference belongs to (they are stored separately). */
export const TRANSACTION_SORT_SCOPES = {
  transactions: 'transactions',
  allTransactions: 'allTransactions',
} as const;

export type TransactionSortScope = keyof typeof TRANSACTION_SORT_SCOPES;

export const RECURRING_SORT_BY = {
  nextDue: 'nextDue',
  name: 'name',
  amount: 'amount',
  created: 'created',
} as const;

export type RecurringSortBy = keyof typeof RECURRING_SORT_BY;

export const TAG_SORT_BY = {
  name: 'name',
  created: 'created',
  usage: 'usage',
} as const;

export type TagSortBy = keyof typeof TAG_SORT_BY;

export const COMMENT_SORT_BY = {
  name: 'name',
  lastUsed: 'lastUsed',
  usage: 'usage',
} as const;

export type CommentSortBy = keyof typeof COMMENT_SORT_BY;

/** Accounts screen sort fields. The Total account stays pinned first in every mode. */
export const ACCOUNT_SORT_BY = {
  name: 'name',
  balance: 'balance',
} as const;

export type AccountSortBy = keyof typeof ACCOUNT_SORT_BY;

/** Categories screen sort fields. The fallback categories (Others/Other) stay last. */
export const CATEGORY_SORT_BY = {
  name: 'name',
  usage: 'usage',
} as const;

export type CategorySortBy = keyof typeof CATEGORY_SORT_BY;

export const RECURRING_VIEWS = {
  all: 'all',
  oneTime: 'oneTime',
  recurring: 'recurring',
} as const;

export type RecurringView = keyof typeof RECURRING_VIEWS;

/** Rule states shown/filtered on the Recurring screen. A rule is `ended` when it has
 *  no occurrence left within its end date; otherwise `active` or `paused`. */
export const RECURRING_STATUSES = {
  active: 'active',
  paused: 'paused',
  ended: 'ended',
} as const;

export type RecurringStatus = keyof typeof RECURRING_STATUSES;

export const CALC_KEYS = {
  clear: 'C',
  equals: '=',
  backspace: '⌫',
  decimal: '.',
  add: '+',
  subtract: '-',
  multiply: '*',
  divide: '/',
} as const;

export const FIRST_DAYS = {
  monday: 1,
  sunday: 0,
} as const;

export type FirstDay = (typeof FIRST_DAYS)[keyof typeof FIRST_DAYS];

export const DECIMAL_SEPARATORS = {
  comma: ',',
  dot: '.',
} as const;

export type DecimalSeparator = (typeof DECIMAL_SEPARATORS)[keyof typeof DECIMAL_SEPARATORS];

export type StringKeyOf<T> = { [K in keyof T]-?: T[K] extends string ? K : never }[keyof T];

export interface CategoryWithTotal {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  total: number;
  percentage: number;
}

export const CATEGORY_TRANSFER_TARGETS = {
  delete: 'delete',
} as const;

export type TransferTargetId = number | (typeof CATEGORY_TRANSFER_TARGETS)[keyof typeof CATEGORY_TRANSFER_TARGETS];
