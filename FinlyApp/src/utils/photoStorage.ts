import { Directory, File, Paths } from 'expo-file-system';
import { isWeb } from './platform';
import { PHOTO_FILE_EXTENSION, PHOTO_FILE_PREFIX } from '../constants/photo';
import { isPhotoFileName, PHOTO_DIRECTORY } from './photoUri';

export interface StoredPhotoFile {
  name: string;
  size: number;
}

function documentRootUri(): string {
  const root = Paths.document.uri;
  return root.endsWith('/') ? root : `${root}/`;
}

/** Absolute URI of an app photo stored in the canonical `photos/` directory. */
export function appPhotoUri(name: string): string {
  return `${documentRootUri()}${PHOTO_DIRECTORY}/${name}`;
}

/** Content-addressed photo file name: identical bytes always share one file. */
export function contentPhotoFileName(hash: string): string {
  return `${PHOTO_FILE_PREFIX}${hash}${PHOTO_FILE_EXTENSION}`;
}

/** Legacy Finly builds stored photos directly in the document directory. */
export function legacyPhotoUri(name: string): string {
  return `${documentRootUri()}${name}`;
}

function fileExists(uri: string): boolean {
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}

/** Whether a file already exists at the canonical `photos/` location. */
export function canonicalPhotoExists(name: string): boolean {
  if (isWeb) return false;
  return fileExists(appPhotoUri(name));
}

/**
 * Absolute URI of an existing app photo: canonical `photos/` first, then the
 * legacy document root. Null when neither file exists (or on web).
 */
export function storedPhotoUri(name: string): string | null {
  if (isWeb) return null;
  if (fileExists(appPhotoUri(name))) return appPhotoUri(name);
  if (fileExists(legacyPhotoUri(name))) return legacyPhotoUri(name);
  return null;
}

/** Whether a stored app photo file already exists in either location. */
export function storedPhotoExists(name: string): boolean {
  return storedPhotoUri(name) !== null;
}

/** Every app photo file in the document directory (canonical `photos/` + legacy root), empty on web. */
export function listStoredPhotoFiles(): StoredPhotoFile[] {
  if (isWeb) return [];
  const seen = new Map<string, StoredPhotoFile>();
  const readDir = (dir: Directory) => {
    try {
      for (const entry of dir.list()) {
        if (!isPhotoFileName(entry.name) || seen.has(entry.name)) continue;
        seen.set(entry.name, { name: entry.name, size: entry.size ?? 0 });
      }
    } catch {
      // A missing or unreadable directory simply has no photo files.
    }
  };
  readDir(new Directory(Paths.document, PHOTO_DIRECTORY));
  readDir(new Directory(Paths.document));
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Absolute URIs of every stored app photo file (empty on web). */
export function listStoredPhotoUris(): string[] {
  return listStoredPhotoFiles().map(file => storedPhotoUri(file.name) ?? appPhotoUri(file.name));
}

export async function readStoredPhotoBase64(name: string): Promise<string> {
  const uri = storedPhotoUri(name) ?? appPhotoUri(name);
  return new File(uri).base64();
}

/**
 * Writes base64 bytes to the canonical `photos/` file for `name` (creating the
 * directory when needed). Returns the written URI.
 */
export function writeStoredPhotoBase64(name: string, base64: string): string {
  const uri = appPhotoUri(name);
  new Directory(Paths.document, PHOTO_DIRECTORY).create({ idempotent: true, intermediates: true });
  new File(uri).write(base64, { encoding: 'base64' });
  return uri;
}
