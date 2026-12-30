import { describe, expect, it } from 'vitest';
import {
  DATA_URI_PREFIX,
  JPEG_DATA_URI_PREFIX,
  dataUriPayload,
  isDataPhotoUri,
  isFilePhotoUri,
  isImportablePhotoUri,
  isPhotoFileName,
  parsePhotoFilePath,
} from '../../src/utils/photoUri';

describe('photoUri', () => {
  it('accepts app photo filenames only', () => {
    expect(isPhotoFileName('photo_123_0.jpg')).toBe(true);
    expect(isPhotoFileName('photo_123_0.PNG')).toBe(true);
    expect(isPhotoFileName(`photo_${'a'.repeat(64)}.jpg`)).toBe(true);
    expect(isPhotoFileName(`photo_${'A'.repeat(64)}.png`)).toBe(true);
    expect(isPhotoFileName(`photo_${'a'.repeat(63)}.jpg`)).toBe(false);
    expect(isPhotoFileName(`photo_${'g'.repeat(64)}.jpg`)).toBe(false);
    expect(isPhotoFileName('photo_123.jpg')).toBe(false);
    expect(isPhotoFileName('Finly.db')).toBe(false);
    expect(isPhotoFileName('finly-backup-2026-10-28.json')).toBe(false);
  });

  it('accepts base64 image data URIs broadly', () => {
    expect(isDataPhotoUri('data:image/jpeg;base64,AAAA')).toBe(true);
    expect(isDataPhotoUri('data:image/png;base64,BBBB')).toBe(true);
    expect(isDataPhotoUri('data:image/heic;base64,CCCC')).toBe(true);
    expect(isDataPhotoUri('data:image/svg+xml;base64,DDDD')).toBe(true);
  });

  it('rejects non-image or non-base64 data URIs', () => {
    expect(isDataPhotoUri('data:text/plain;base64,AAAA')).toBe(false);
    expect(isDataPhotoUri('data:image/svg+xml,<svg/>')).toBe(false);
    expect(isDataPhotoUri('https://example.com/photo.jpg')).toBe(false);
  });

  it('parses safe photo file paths', () => {
    expect(parsePhotoFilePath('file:///data/user/0/app/files/photo_1_0.jpg')).toEqual({
      path: '/data/user/0/app/files/photo_1_0.jpg',
      name: 'photo_1_0.jpg',
    });
    expect(parsePhotoFilePath('file:///data/user/0/app/files/photos/photo_1_0.jpg')).toEqual({
      path: '/data/user/0/app/files/photos/photo_1_0.jpg',
      name: 'photo_1_0.jpg',
    });
    const hashName = `photo_${'b'.repeat(64)}.jpg`;
    expect(parsePhotoFilePath(`file:///data/user/0/app/files/photos/${hashName}`)).toEqual({
      path: `/data/user/0/app/files/photos/${hashName}`,
      name: hashName,
    });
  });

  it('rejects unsafe or non-photo file paths', () => {
    expect(parsePhotoFilePath('file:///data/user/0/app/files/SQLite/Finly.db')).toBeNull();
    expect(parsePhotoFilePath('file:///data/user/0/app/files/photos/../SQLite/Finly.db')).toBeNull();
    expect(parsePhotoFilePath('file:///data/user/0/app/files/photo_1_0.jpg%00')).toBeNull();
    expect(parsePhotoFilePath('file:///%E0%A4%A')).toBeNull();
    expect(parsePhotoFilePath('https://example.com/photo_1_0.jpg')).toBeNull();
  });

  it('accepts legacy root and new photos/ file URIs', () => {
    expect(isFilePhotoUri('file:///data/user/0/app/files/photo_1_0.jpg')).toBe(true);
    expect(isFilePhotoUri('file:///data/user/0/app/files/photos/photo_1_0.jpg')).toBe(true);
  });

  it('rejects DB, backup, traversal, and non-photo file URIs', () => {
    expect(isFilePhotoUri('file:///data/user/0/app/files/SQLite/Finly.db')).toBe(false);
    expect(isFilePhotoUri('file:///data/user/0/app/files/finly-backup-2026-10-28.json')).toBe(false);
    expect(isFilePhotoUri('file:///data/user/0/app/files/photos/../SQLite/Finly.db')).toBe(false);
    expect(isFilePhotoUri('file:///data/user/0/app/files/secret.jpg')).toBe(false);
    expect(isFilePhotoUri('https://example.com/photo_1_0.jpg')).toBe(false);
  });

  it('combines both importable photo forms', () => {
    expect(isImportablePhotoUri('data:image/heic;base64,CCCC')).toBe(true);
    expect(isImportablePhotoUri('file:///data/user/0/app/files/photo_1_0.jpg')).toBe(true);
    expect(isImportablePhotoUri('https://example.com/photo.jpg')).toBe(false);
    expect(isImportablePhotoUri('file:///data/user/0/app/files/SQLite/Finly.db')).toBe(false);
  });

  it('extracts the base64 payload of a data URI', () => {
    expect(DATA_URI_PREFIX).toBe('data:');
    expect(JPEG_DATA_URI_PREFIX).toBe('data:image/jpeg;base64,');
    expect(dataUriPayload('data:image/jpeg;base64,QUJD')).toBe('QUJD');
    expect(dataUriPayload('data:image/png;base64,QUJD')).toBe('QUJD');
    expect(dataUriPayload('file:///data/photo_1_0.jpg')).toBeNull();
    expect(dataUriPayload('data:image/svg+xml,<svg/>')).toBeNull();
  });
});
