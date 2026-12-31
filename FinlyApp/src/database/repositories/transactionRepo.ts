import { transactionReads } from './transactionRepo.reads';
import { transactionWrites } from './transactionRepo.writes';
import { transactionPhotoWrites } from './transactionRepo.photos';

export type { CategoryTotals, CommentUsage, TransactionFilters } from './transactionRepo.reads';

export const transactionRepo = {
  ...transactionReads,
  ...transactionWrites,
  ...transactionPhotoWrites,
};
