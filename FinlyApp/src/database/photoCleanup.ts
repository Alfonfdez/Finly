import { sql, type Column } from 'drizzle-orm';
import { getDrizzle, type DrizzleDb } from './drizzle/engine';
import { transactions } from './drizzle/schema';
import { parsePhotos } from '../utils/photoData';
import { ERROR_PREFIXES, logError } from '../utils/errors';
import { chunkArray } from '../utils/chunks';
import { MAX_SQL_PARAM_BATCH } from '../constants/types';

const COLUMN_MAP: Record<string, Column> = {
  id: transactions.id,
  account_id: transactions.account_id,
  category_id: transactions.category_id,
};

/** Parses every photo URI referenced by the given transaction rows. */
export function photoUrisFromRows(rows: { photo: string | null }[]): string[] {
  const uris: string[] = [];
  for (const row of rows) {
    if (row.photo) {
      uris.push(...parsePhotos(row.photo));
    }
  }
  return uris;
}

function photoUrisOf(rows: { photo: string | null }[]): string[] {
  return photoUrisFromRows(rows);
}

/**
 * Candidate file URIs that no remaining transaction references. Must run
 * inside the mutation transaction after the row change so a rollback leaves
 * every file untouched; callers delete the returned files only after commit.
 */
export async function releasedPhotoUris(
  db: DrizzleDb,
  candidates: Iterable<string>,
): Promise<string[]> {
  const list = [...new Set(candidates)].filter(uri => typeof uri === 'string' && !uri.startsWith('data:'));
  if (list.length === 0) return [];
  const rows = await db
    .select({ photo: transactions.photo })
    .from(transactions)
    .where(sql`${transactions.photo} IS NOT NULL`)
    .all();
  const referenced = new Set(photoUrisOf(rows));
  return list.filter(uri => !referenced.has(uri));
}

async function selectPhotoRows(column: string, values: (string | number)[]): Promise<string[]> {
  const db = await getDrizzle();
  const col = COLUMN_MAP[column];
  if (!col) throw new Error(`Unknown column: ${column}`);
  const uris: string[] = [];
  // One host parameter per value: batch long id lists (and never lose a batch to
  // the parameter ceiling, which the caller would swallow as "no photos").
  for (const batch of chunkArray(values, MAX_SQL_PARAM_BATCH)) {
    const rows = await db
      .select({ photo: transactions.photo })
      .from(transactions)
      .where(sql`${col} IN (${sql.join(batch.map(v => sql`${v}`), sql`, `)})`)
      .all();
    uris.push(...photoUrisOf(rows));
  }
  return uris;
}

export async function collectTransactionPhotos(column: string, ...values: (string | number)[]): Promise<string[]> {
  if (values.length === 0) return [];
  try {
    return await selectPhotoRows(column, values);
  } catch (error) {
    logError(ERROR_PREFIXES.photoCollect, error);
    return [];
  }
}

export async function collectAllTransactionPhotosStrict(): Promise<string[]> {
  const db = await getDrizzle();
  const rows = await db
    .select({ photo: transactions.photo })
    .from(transactions)
    .where(sql`${transactions.photo} IS NOT NULL`)
    .all();
  return photoUrisOf(rows);
}

export async function collectAllTransactionPhotos(): Promise<string[]> {
  try {
    return await collectAllTransactionPhotosStrict();
  } catch (error) {
    logError(ERROR_PREFIXES.photoCollect, error);
    return [];
  }
}

export async function deletePhotoUris(uris: string[]): Promise<void> {
  const fileUris = uris.filter(uri => typeof uri === 'string' && !uri.startsWith('data:'));
  if (fileUris.length === 0) return;
  // Keep expo-file-system out of modules that only parse/collect photos (e.g. tests
  // and the web bundle) until there is an actual native file to delete.
  const { deletePhotoFile } = await import('../utils/photoUtils');
  for (const uri of fileUris) {
    try {
      await deletePhotoFile(uri);
    } catch (error) {
      logError(ERROR_PREFIXES.photoDelete, error);
    }
  }
}

/** Delete files only when no remaining transaction still references them. */
export async function deleteUnreferencedPhotoUris(uris: string[]): Promise<void> {
  if (uris.length === 0) return;
  let referenced: Set<string>;
  try {
    referenced = new Set(await collectAllTransactionPhotosStrict());
  } catch (error) {
    // Fail safe: leaving an orphaned file is better than deleting a referenced one.
    logError(ERROR_PREFIXES.photoCollect, error);
    return;
  }
  await deletePhotoUris([...new Set(uris)].filter(uri => !referenced.has(uri)));
}
