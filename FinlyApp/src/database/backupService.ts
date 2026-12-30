import {
  applyBackup,
  assertImportableBackup,
  buildBackup,
  parseBackup,
  serializeBackup,
  BackupValidationError,
  BACKUP_VALIDATION_CODES,
} from './backup';
import { initDatabase, SCHEMA_VERSION } from './database';
import { collectAllTransactionPhotos } from './photoCleanup';
import {
  deleteUnreferencedImportPhotos,
  embedBackupPhotos,
  prepareImportedPhotos,
  restorePhotosWrittenByImport,
} from './backupPhotos';
import { estimateBackupBytes, estimateBackupSnapshotBaseBytes, utf8ByteLength } from '../utils/byteSize';
import { BackupTooLargeError } from '../utils/errors';
import { MAX_BACKUP_BYTES } from '../constants/types';
import { BACKUP_ERRORS } from '../constants/backup';

export { BackupValidationError, BACKUP_VALIDATION_CODES };

export interface ImportBackupResult {
  /** Photo references the backup did not carry bytes for (older format or missing file). */
  missingPhotos: number;
}

/** UTF-8 byte size of the backup JSON base (without embedded native photos). */
export async function getBackupBaseBytes(): Promise<number> {
  const db = await initDatabase();
  const snapshot = await buildBackup(db, SCHEMA_VERSION);
  return estimateBackupSnapshotBaseBytes(snapshot);
}

export async function exportBackup(): Promise<string> {
  const db = await initDatabase();
  const snapshot = await buildBackup(db, SCHEMA_VERSION);
  const base = serializeBackup(snapshot);
  const { listStoredPhotoFiles } = await import('../utils/photoStorage');
  const files = listStoredPhotoFiles();
  const estimate = estimateBackupBytes(utf8ByteLength(base), files);
  if (estimate > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(estimate, MAX_BACKUP_BYTES);
  }
  await embedBackupPhotos(snapshot, files);
  const json = serializeBackup(snapshot);
  const bytes = utf8ByteLength(json);
  if (bytes > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(bytes, MAX_BACKUP_BYTES);
  }
  return json;
}

export async function importBackup(json: string): Promise<ImportBackupResult> {
  const snapshot = parseBackup(json);
  if (snapshot.schema > SCHEMA_VERSION) {
    throw new BackupValidationError(BACKUP_VALIDATION_CODES.newerVersion, BACKUP_ERRORS.newerVersion);
  }
  // Reject unusable snapshots before touching the DB or writing photo files.
  assertImportableBackup(snapshot);
  const db = await initDatabase();
  // The previous rows are replaced, so their photo files only become orphans
  // once the import commits. Collect them first, delete them after.
  const previousPhotos = await collectAllTransactionPhotos();
  const prepared = await prepareImportedPhotos(snapshot);
  try {
    await applyBackup(db, prepared.snapshot);
  } catch (error) {
    await restorePhotosWrittenByImport(prepared.written);
    throw error;
  }
  await deleteUnreferencedImportPhotos(previousPhotos, prepared.snapshot, prepared.written);
  // Legacy files in a backup may contain the same photo under several names.
  const { autoMergeDuplicatePhotos } = await import('./photoDedupe');
  await autoMergeDuplicatePhotos();
  return { missingPhotos: prepared.missingPhotos };
}
