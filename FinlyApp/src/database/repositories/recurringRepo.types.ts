import type { RecurringRule } from '../types';

/** Fields needed to create a rule. `skipped_from` is derived, so it is optional. */
export type RecurringRuleInput = Omit<RecurringRule, 'id' | 'created_at' | 'updated_at' | 'skipped_from'> & {
  skipped_from?: string | null;
};

export interface GeneratedTransactionPatch {
  account_id?: number;
  category_id?: number;
  amount?: number;
  description?: string | null;
  type?: RecurringRule['type'];
  tagIds?: number[];
}

/** Only generated transactions inside this schedule window are rewritten. */
export interface GeneratedTransactionScope {
  startDate: string;
  endDate: string | null;
}
