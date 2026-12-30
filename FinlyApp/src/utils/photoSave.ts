import * as Crypto from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';
import { isWeb } from './platform';
import { MAX_PHOTO_DIMENSION } from '../constants/types';
import {
  PHOTO_DIRECTORY,
  PHOTO_QUALITY,
} from '../constants/photo';
import { JPEG_DATA_URI_PREFIX } from './photoUri';
import { appPhotoUri, contentPhotoFileName } from './photoStorage';

export interface PickedPhoto {
  uri: string;
  width?: number;
  height?: number;
}

export interface SavedPhoto {
  uri: string;
  /** False when an identical photo already existed and was reused. */
  created: boolean;
}

/**
 * Re-encodes a picked/taken photo as JPEG, downscales it to
 * `MAX_PHOTO_DIMENSION` on the longest side and stores it: a content-addressed
 * file on native (SHA-256 of the stored base64) or an inline JPEG data URI on
 * web. The cache copy is always removed.
 */
export async function savePickedPhoto(asset: PickedPhoto): Promise<SavedPhoto> {
  const context = ImageManipulator.manipulate(asset.uri);
  const width = asset.width ?? 0;
  const height = asset.height ?? 0;
  const longSide = Math.max(width, height);
  if (longSide > MAX_PHOTO_DIMENSION) {
    const scale = MAX_PHOTO_DIMENSION / longSide;
    context.resize({
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    compress: PHOTO_QUALITY,
    format: SaveFormat.JPEG,
    base64: isWeb,
  });
  if (isWeb) {
    if (!saved.base64) throw new Error('Photo encoding produced no base64 payload');
    return { uri: `${JPEG_DATA_URI_PREFIX}${saved.base64}`, created: false };
  }
  const cache = new File(saved.uri);
  try {
    const base64 = await cache.base64();
    if (!base64) throw new Error('Photo encoding produced no base64 payload');
    const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, base64);
    const name = contentPhotoFileName(digest.toLowerCase());
    const destUri = appPhotoUri(name);
    const destination = new File(destUri);
    const created = !destination.exists;
    if (created) {
      new Directory(Paths.document, PHOTO_DIRECTORY).create({ idempotent: true, intermediates: true });
      await cache.copy(destination);
    }
    return { uri: destUri, created };
  } finally {
    try {
      if (cache.exists) cache.delete();
    } catch {
      // The cache copy is disposable; a failed cleanup must not lose the photo.
    }
  }
}
