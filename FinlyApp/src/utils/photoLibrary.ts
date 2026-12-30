import type { Category, Transaction } from '../database/types';
import type { StoredPhotoFile } from './photoStorage';
import { MAX_BACKUP_BYTES, PERCENT_MAX } from '../constants/types';

export interface PhotoOwner {
  categoryId: number;
  categoryName: string;
  transactionId: number;
  description: string | null;
}

export interface PhotoEntry {
  uri: string;
  bytes: number;
  missing: boolean;
  /** Distinct transactions that reference this photo (content-addressed files are shared). */
  sharedWith: number;
  /** Every transaction (with its category) that references this photo. */
  owners: PhotoOwner[];
}

export interface PhotoOwnersTarget {
  photo: PhotoEntry;
  currentTransactionId: number;
}

export interface PhotoTransaction {
  id: number;
  categoryId: number;
  description: string | null;
  type: Transaction['type'];
  amount: number;
  date: string;
  /** Bytes of the photos shown on this transaction. */
  bytes: number;
  photos: PhotoEntry[];
}

export interface PhotoCategoryGroup {
  id: number;
  /** Raw category name; the UI resolves localized default names. */
  name: string;
  icon: string;
  color: string;
  type: Category['type'];
  /** Distinct files behind its transactions: a shared URI counts once. */
  bytes: number;
  /** Distinct visible photos behind its transactions. */
  photoCount: number;
  transactions: PhotoTransaction[];
}

export interface PhotoSummary {
  photoCount: number;
  bytes: number;
  missingCount: number;
  storedBytes: number;
  unlinkedBytes: number;
  backupEstimate: number;
}

export interface PhotoLibrary {
  groups: PhotoCategoryGroup[];
  summary: PhotoSummary;
}

export interface BuildPhotoLibraryInput {
  transactions: Pick<Transaction, 'id' | 'category_id' | 'description' | 'type' | 'amount' | 'date' | 'photo'>[];
  categories: Pick<Category, 'id' | 'name' | 'icon' | 'color' | 'type'>[];
  files: StoredPhotoFile[];
  web: boolean;
  /** UTF-8 byte length of the backup JSON base, when available. */
  baseBytes?: number;
}

/** Number of photos shown on a transaction that are not missing. */
export function nonMissingPhotoCount(photos: readonly PhotoEntry[]): number {
  return photos.filter(photo => !photo.missing).length;
}

/** Backup bar percentage (0-100), clamped for display. */
export function backupPercent(estimate: number, cap = MAX_BACKUP_BYTES): number {
  if (!Number.isFinite(estimate) || cap <= 0) return 0;
  const percent = (estimate / cap) * PERCENT_MAX;
  return Math.round(Math.min(PERCENT_MAX, Math.max(0, percent)));
}
