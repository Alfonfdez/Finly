import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';
import { isWeb } from './platform';
import { MAX_PHOTO_DIMENSION } from '../constants/types';
import {
  PHOTO_DIRECTORY,
  PHOTO_FILE_EXTENSION,
  PHOTO_FILE_PREFIX,
  PHOTO_QUALITY,
} from '../constants/photo';
import { JPEG_DATA_URI_PREFIX } from './photoUri';

let photoCounter = 0;

export interface PickedPhoto {
  uri: string;
  width?: number;
  height?: number;
}

/**
 * Re-encodes a picked/taken photo as JPEG, downscales it to
 * `MAX_PHOTO_DIMENSION` on the longest side and stores it: a file in the
 * canonical `photos/` directory on native (deleting the cache copy), or an
 * inline JPEG data URI on web.
 */
export async function savePickedPhoto(asset: PickedPhoto): Promise<string> {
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
    return `${JPEG_DATA_URI_PREFIX}${saved.base64}`;
  }
  try {
    const photosDir = new Directory(Paths.document, PHOTO_DIRECTORY);
    photosDir.create({ idempotent: true, intermediates: true });
    const destFile = new File(photosDir, `${PHOTO_FILE_PREFIX}${Date.now()}_${photoCounter}${PHOTO_FILE_EXTENSION}`);
    photoCounter += 1;
    await new File(saved.uri).copy(destFile);
    return destFile.uri;
  } finally {
    try {
      const cache = new File(saved.uri);
      if (cache.exists) cache.delete();
    } catch {
      // The cache copy is disposable; a failed cleanup must not lose the photo.
    }
  }
}
