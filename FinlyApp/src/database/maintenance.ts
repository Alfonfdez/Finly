import { clearDataKeepSettings, resetDatabase } from './database';
import { deletePhotoUris } from './photoCleanup';
import { listStoredPhotoUris } from '../utils/photoStorage';

/**
 * Destructive data actions delete all rows, so every stored app photo file
 * (including orphans and legacy root files) is collected before the wipe and
 * removed only after it commits.
 */
export async function resetDatabaseWithCleanup(): Promise<void> {
  const photos = listStoredPhotoUris();
  await resetDatabase();
  await deletePhotoUris(photos);
}

export async function clearDataKeepSettingsWithCleanup(): Promise<void> {
  const photos = listStoredPhotoUris();
  await clearDataKeepSettings();
  await deletePhotoUris(photos);
}
