import type { DatabaseHandle } from '../types';

/**
 * `transactions(date)` lets the paged lists walk the index backwards for
 * `ORDER BY date DESC, id DESC LIMIT n` instead of scanning and sorting the
 * whole table. `id` is the rowid, so the index order already supplies the
 * tiebreak (scanning backwards yields rowid descending).
 */
export async function createTransactionDateIndex(db: DatabaseHandle) {
  await db.execAsync('CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date)');
}
