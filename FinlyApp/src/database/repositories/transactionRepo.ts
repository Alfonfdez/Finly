import { transactionReads } from './transactionRepo.reads';
import { transactionWrites } from './transactionRepo.writes';

export type { CategoryTotals, CommentUsage, TransactionFilters } from './transactionRepo.reads';

export const transactionRepo = {
  ...transactionReads,
  ...transactionWrites,
};
