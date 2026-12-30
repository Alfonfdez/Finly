import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  appPhotoUri,
  canonicalPhotoExists,
  contentPhotoFileName,
  legacyPhotoUri,
  listStoredPhotoFiles,
  listStoredPhotoUris,
  readStoredPhotoBase64,
  storedPhotoExists,
  storedPhotoUri,
  writeStoredPhotoBase64,
} from '../../src/utils/photoStorage';

const fs = vi.hoisted(() => ({
  files: new Map<string, { size: number; base64: string }>(),
  listThrowsFor: new Set<string>(),
  createdDirs: [] as string[],
}));

vi.mock('expo-file-system', () => {
  class MockDirectory {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      const [first, ...rest] = parts;
      const base = typeof first === 'string' ? first : first.uri;
      this.uri = `${base.replace(/\/$/, '')}/${rest.join('/')}${rest.length > 0 ? '/' : ''}`;
    }
    create() {
      fs.createdDirs.push(this.uri);
    }
    list() {
      if (fs.listThrowsFor.has(this.uri)) throw new Error('missing dir');
      const entries: { name: string; size: number | null }[] = [];
      for (const [uri, file] of fs.files.entries()) {
        if (!uri.startsWith(this.uri)) continue;
        const rest = uri.slice(this.uri.length);
        if (rest.includes('/')) continue;
        entries.push({ name: rest, size: file.size });
      }
      return entries;
    }
  }
  class MockFile {
    uri: string;
    constructor(base: string | { uri: string }, name?: string) {
      if (typeof base === 'string') {
        this.uri = name === undefined ? base : `${base}${name}`;
      } else {
        this.uri = name === undefined ? base.uri : `${base.uri}${name}`;
      }
    }
    get exists(): boolean {
      return fs.files.has(this.uri);
    }
    async base64(): Promise<string> {
      const file = fs.files.get(this.uri);
      if (!file) throw new Error('missing file');
      return file.base64;
    }
    write(base64: string) {
      fs.files.set(this.uri, { size: base64.length, base64 });
    }
  }
  return {
    Paths: { document: { uri: 'file:///doc/' } },
    Directory: MockDirectory,
    File: MockFile,
  };
});

const ROOT = 'file:///doc/';
const PHOTOS = 'file:///doc/photos/';

function put(uri: string, base64 = 'QUJD', size = 3) {
  fs.files.set(uri, { size, base64 });
}

describe('photoStorage', () => {
  beforeEach(() => {
    fs.files.clear();
    fs.listThrowsFor.clear();
    fs.createdDirs.length = 0;
  });

  it('builds the canonical photos directory URI and content-addressed file name', () => {
    expect(appPhotoUri('photo_1_0.jpg')).toBe('file:///doc/photos/photo_1_0.jpg');
    expect(legacyPhotoUri('photo_1_0.jpg')).toBe('file:///doc/photo_1_0.jpg');
    expect(contentPhotoFileName('a'.repeat(64))).toBe(`photo_${'a'.repeat(64)}.jpg`);
  });

  it('lists actual legacy root URIs when a photo only exists at the legacy location', () => {
    put(`${ROOT}photo_1_0.jpg`);
    expect(listStoredPhotoUris()).toEqual(['file:///doc/photo_1_0.jpg']);
  });

  it('lists app photo files from the photos dir and the legacy root, deduped and sorted', () => {
    put(`${PHOTOS}photo_2_0.jpg`, 'QQ==', 1);
    put(`${PHOTOS}photo_1_0.jpg`, 'QUI=', 2);
    put(`${ROOT}photo_1_0.jpg`, 'QUJD', 3);
    put(`${ROOT}photo_0_0.png`, 'QUJD', 3);
    put(`${ROOT}other.jpg`, 'QUJD', 3);
    put(`${ROOT}photo_3_0.jpg`, 'QUJD', 3);

    expect(listStoredPhotoFiles()).toEqual([
      { name: 'photo_0_0.png', size: 3 },
      { name: 'photo_1_0.jpg', size: 2 },
      { name: 'photo_2_0.jpg', size: 1 },
      { name: 'photo_3_0.jpg', size: 3 },
    ]);
    expect(listStoredPhotoUris()).toContain('file:///doc/photos/photo_1_0.jpg');
  });

  it('treats unreadable or missing directories as empty', () => {
    fs.listThrowsFor.add(PHOTOS);
    put(`${ROOT}photo_1_0.jpg`);
    expect(listStoredPhotoFiles()).toEqual([{ name: 'photo_1_0.jpg', size: 3 }]);
  });

  it('prefers the canonical photos file and falls back to the legacy root', () => {
    put(`${ROOT}photo_1_0.jpg`, 'ROOT');
    expect(storedPhotoUri('photo_1_0.jpg')).toBe(`${ROOT}photo_1_0.jpg`);
    expect(storedPhotoUri('photo_2_0.jpg')).toBeNull();
    expect(storedPhotoExists('photo_1_0.jpg')).toBe(true);

    put(`${PHOTOS}photo_1_0.jpg`, 'CANON');
    expect(storedPhotoUri('photo_1_0.jpg')).toBe(`${PHOTOS}photo_1_0.jpg`);
    expect(canonicalPhotoExists('photo_1_0.jpg')).toBe(true);
    expect(canonicalPhotoExists('photo_2_0.jpg')).toBe(false);
  });

  it('reads the canonical file when present and the legacy root otherwise', async () => {
    put(`${ROOT}photo_1_0.jpg`, 'ROOT');
    expect(await readStoredPhotoBase64('photo_1_0.jpg')).toBe('ROOT');

    put(`${PHOTOS}photo_1_0.jpg`, 'CANON');
    expect(await readStoredPhotoBase64('photo_1_0.jpg')).toBe('CANON');
  });

  it('writes base64 to the canonical photos file and creates its directory', () => {
    const uri = writeStoredPhotoBase64('photo_4_0.jpg', 'QUJD');

    expect(uri).toBe(`${PHOTOS}photo_4_0.jpg`);
    expect(fs.createdDirs).toEqual([PHOTOS]);
    expect(fs.files.get(`${PHOTOS}photo_4_0.jpg`)).toEqual({ size: 4, base64: 'QUJD' });
  });
});
