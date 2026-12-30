import type { BackupSnapshot } from './backupFormat';
import type { StoredPhotoFile } from '../utils/photoStorage';
import { ERROR_PREFIXES, logError } from '../utils/errors';
import { parsePhotos, serializePhotos } from '../utils/photoData';
import { isWeb } from '../utils/platform';
import { MAX_PHOTO_URI_LENGTH } from '../constants/types';
import {
  DATA_URI_PREFIX,
  JPEG_DATA_URI_PREFIX,
  dataUriPayload,
  isPhotoFileName,
  parsePhotoFilePath,
} from '../utils/photoUri';

type PhotoStorage = typeof import('../utils/photoStorage');

export interface WrittenPhoto {
  name: string;
  uri: string;
  /** Payload to put back when the import fails; null for a newly created file. */
  previousBase64: string | null;
}

export interface PreparedImport {
  snapshot: BackupSnapshot;
  missingPhotos: number;
  written: WrittenPhoto[];
}

/** Embeds every stored photo file in the backup payload. */
export async function embedBackupPhotos(
  snapshot: BackupSnapshot,
  files: readonly StoredPhotoFile[],
): Promise<void> {
  if (files.length === 0) return;
  const { readStoredPhotoBase64 } = await import('../utils/photoStorage');
  for (const file of files) {
    try {
      const base64 = await readStoredPhotoBase64(file.name);
      const dataUri = `${JPEG_DATA_URI_PREFIX}${base64}`;
      if (dataUri.length > MAX_PHOTO_URI_LENGTH) {
        // The backup format cannot carry this legacy file; omit it and let the
        // importer report it through the existing missing-photos path.
        logError(ERROR_PREFIXES.photoBackup, new Error(`Photo ${file.name} exceeds the embeddable size`));
        continue;
      }
      snapshot.data.photos[file.name] = dataUri;
    } catch (error) {
      // A missing file must not block the whole export; import reports it.
      logError(ERROR_PREFIXES.photoBackup, error);
    }
  }
}

/**
 * Writes the embedded photo bytes into this device's document directory and
 * rewrites every stored photo URI to the local path (native) or the embedded
 * data URI (web). Format-1 backups without embedded bytes still import and
 * count the missing photo references.
 */
export async function prepareImportedPhotos(snapshot: BackupSnapshot): Promise<PreparedImport> {
  const photos = snapshot.data.photos ?? {};
  const written: WrittenPhoto[] = [];
  const missing = new Set<string>();
  const hasFileRefs = snapshot.data.transactions.some(transaction =>
    parsePhotos(transaction.photo).some(uri => !uri.startsWith(DATA_URI_PREFIX)));
  let storage: PhotoStorage | null = null;

  try {
    if (!isWeb && (Object.keys(photos).length > 0 || hasFileRefs)) {
      storage = await import('../utils/photoStorage');
    }

    const localUriFor = (uri: string): string => {
      const parsed = parsePhotoFilePath(uri);
      if (!parsed) return uri;
      const embedded = photos[parsed.name];
      if (!embedded) missing.add(parsed.name);
      if (isWeb) return embedded ?? uri;
      // Reuse an existing local file (legacy root or canonical) when no embedded
      // payload was written, then fall back to the canonical path so the missing
      // reference is still a valid app photo location.
      return storage?.storedPhotoUri(parsed.name) ?? storage?.appPhotoUri(parsed.name) ?? uri;
    };

    if (!isWeb && storage) {
      for (const [name, dataUri] of Object.entries(photos)) {
        if (!isPhotoFileName(name)) continue;
        const payload = dataUriPayload(dataUri);
        if (payload === null) continue;
        const previousBase64 = storage.canonicalPhotoExists(name)
          ? await storage.readStoredPhotoBase64(name)
          : null;
        const uri = storage.appPhotoUri(name);
        // Record before writing so a partially written file is restored too.
        written.push({ name, uri, previousBase64 });
        storage.writeStoredPhotoBase64(name, payload);
      }
    }
    for (const transaction of snapshot.data.transactions) {
      const uris = parsePhotos(transaction.photo);
      if (uris.length === 0) continue;
      transaction.photo = serializePhotos(
        uris.map(uri => (uri.startsWith(DATA_URI_PREFIX) ? uri : localUriFor(uri))),
      );
    }
    return { snapshot, missingPhotos: missing.size, written };
  } catch (error) {
    await restorePhotosWrittenByImport(written);
    throw error;
  }
}

/** Restores the files an import overwrote and deletes only the ones it created. */
export async function restorePhotosWrittenByImport(written: WrittenPhoto[]): Promise<void> {
  if (written.length === 0) return;
  const { writeStoredPhotoBase64 } = await import('../utils/photoStorage');
  const { deletePhotoFile } = await import('../utils/photoUtils');
  for (const photo of written) {
    if (photo.previousBase64 !== null) {
      try {
        writeStoredPhotoBase64(photo.name, photo.previousBase64);
      } catch (error) {
        logError(ERROR_PREFIXES.photoBackup, error);
      }
    } else {
      try {
        await deletePhotoFile(photo.uri);
      } catch (error) {
        logError(ERROR_PREFIXES.photoBackup, error);
      }
    }
  }
}

/** Removes the previous photo files that the imported snapshot does not use. */
export async function deleteUnreferencedImportPhotos(
  previousPhotos: string[],
  snapshot: BackupSnapshot,
  written: WrittenPhoto[],
): Promise<void> {
  if (previousPhotos.length === 0) return;
  const imported = new Set<string>();
  for (const transaction of snapshot.data.transactions) {
    for (const uri of parsePhotos(transaction.photo)) {
      imported.add(uri);
    }
  }
  // Files restored from the embedded payload are kept even when no row points
  // at them, so an import never deletes bytes it just wrote.
  for (const photo of written) {
    imported.add(photo.uri);
  }
  const orphans = previousPhotos.filter(
    uri => !uri.startsWith(DATA_URI_PREFIX) && !imported.has(uri),
  );
  if (orphans.length === 0) return;
  const { deletePhotoFile } = await import('../utils/photoUtils');
  for (const uri of orphans) {
    try {
      await deletePhotoFile(uri);
    } catch (error) {
      logError(ERROR_PREFIXES.photoBackup, error);
    }
  }
}
