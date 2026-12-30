import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  duplicatePhotoGroups,
  preparePhotoMerge,
  scanPhotoDuplicates,
  type DuplicatePhotoGroup,
  type HashedPhotoFile,
} from '../../src/utils/photoMerge';

const mocks = vi.hoisted(() => ({
  files: [] as { name: string; size: number }[],
  contents: new Map<string, string>(),
  canonical: new Set<string>(),
  reads: [] as string[],
  writes: [] as { name: string; base64: string }[],
  hash: vi.fn(async (base64: string): Promise<string> => `hash_${base64}`),
  platform: { isWeb: false },
}));

vi.mock('../../src/utils/photoStorage', () => ({
  appPhotoUri: (name: string) => `file:///doc/photos/${name}`,
  legacyPhotoUri: (name: string) => `file:///doc/${name}`,
  canonicalPhotoExists: (name: string) => mocks.canonical.has(name),
  contentPhotoFileName: (hash: string) => `photo_${hash}.jpg`,
  listStoredPhotoFiles: () => mocks.files,
  readStoredPhotoBase64: async (name: string) => {
    mocks.reads.push(name);
    const base64 = mocks.contents.get(name);
    if (base64 === undefined) throw new Error('missing file');
    return base64;
  },
  writeStoredPhotoBase64: (name: string, base64: string) => {
    mocks.writes.push({ name, base64 });
    mocks.contents.set(name, base64);
    mocks.canonical.add(name);
    return `file:///doc/photos/${name}`;
  },
}));

vi.mock('../../src/utils/photoHash', () => ({
  sha256Base64: (base64: string) => mocks.hash(base64),
}));

vi.mock('../../src/utils/platform', () => ({
  get isWeb() {
    return mocks.platform.isWeb;
  },
  get isNative() {
    return !mocks.platform.isWeb;
  },
  isAndroid: false,
  isAndroidPlatform: () => false,
}));

const file = (name: string, hash: string, size = 10): HashedPhotoFile => ({ name, hash, size });

describe('photoMerge', () => {
  beforeEach(() => {
    mocks.files = [];
    mocks.contents.clear();
    mocks.canonical.clear();
    mocks.reads.length = 0;
    mocks.writes.length = 0;
    mocks.hash.mockReset().mockImplementation(async (base64: string) => `hash_${base64}`);
    mocks.platform.isWeb = false;
  });

  it('groups files by hash and computes canonical names and freed bytes', () => {
    const hashA = 'a'.repeat(64);
    const canonical = `photo_${hashA}.jpg`;
    const groups = duplicatePhotoGroups([
      file('b.jpg', 'bbb', 2),
      file('a1.jpg', hashA, 5),
      file('a2.jpg', hashA, 7),
      file('unique.jpg', 'ccc', 4),
      file(canonical, hashA, 3),
    ]);

    expect(groups).toEqual([{
      hash: hashA,
      canonicalName: canonical,
      names: ['a1.jpg', 'a2.jpg', canonical],
      freedBytes: 5 + 7,
    }]);
  });

  it('keeps canonical groups sorted and prefers the canonical file as source', () => {
    const canonical = `photo_${'a'.repeat(64)}.jpg`;
    const groups = duplicatePhotoGroups([
      file('old.jpg', 'a'.repeat(64), 6),
      file(canonical, 'a'.repeat(64), 6),
    ]);

    expect(groups).toEqual([{
      hash: 'a'.repeat(64),
      canonicalName: canonical,
      names: ['old.jpg', canonical],
      freedBytes: 6,
    }]);
  });

  it('is a no-op on web and for fewer than two stored files', async () => {
    mocks.platform.isWeb = true;
    mocks.files = [{ name: 'a.jpg', size: 10 }, { name: 'b.jpg', size: 10 }];
    await expect(scanPhotoDuplicates()).resolves.toEqual([]);
    expect(mocks.reads).toEqual([]);

    mocks.platform.isWeb = false;
    mocks.files = [{ name: 'a.jpg', size: 10 }];
    await expect(scanPhotoDuplicates()).resolves.toEqual([]);
  });

  it('hashes only same-size candidates and skips unreadable files', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.files = [
      { name: 'a.jpg', size: 10 },
      { name: 'b.jpg', size: 10 },
      { name: 'unique-size.jpg', size: 99 },
      { name: 'unreadable.jpg', size: 10 },
    ];
    mocks.contents.set('a.jpg', 'QUJD');
    mocks.contents.set('b.jpg', 'QUJD');
    mocks.contents.set('unique-size.jpg', 'OTHER');
    mocks.hash.mockImplementation(async base64 => `hash_${base64}`);

    const groups = await scanPhotoDuplicates();

    expect(mocks.reads).toEqual(['a.jpg', 'b.jpg', 'unreadable.jpg']);
    expect(mocks.hash).toHaveBeenCalledTimes(2);
    expect(groups).toEqual([{
      hash: 'hash_QUJD',
      canonicalName: 'photo_hash_QUJD.jpg',
      names: ['a.jpg', 'b.jpg'],
      freedBytes: 10,
    }]);
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('creates the canonical file when missing and maps canonical and legacy URIs', async () => {
    const hash = 'a'.repeat(64);
    const canonicalName = `photo_${hash}.jpg`;
    const group: DuplicatePhotoGroup = {
      hash,
      canonicalName,
      names: ['photo_1_0.jpg', 'photo_2_0.jpg'],
      freedBytes: 20,
    };
    mocks.contents.set('photo_1_0.jpg', 'QUJD');

    const prepared = await preparePhotoMerge([group]);

    expect(mocks.writes).toEqual([{ name: canonicalName, base64: 'QUJD' }]);
    expect(prepared).toEqual({
      mapping: new Map([
        ['file:///doc/photo_1_0.jpg', `file:///doc/photos/${canonicalName}`],
        ['file:///doc/photos/photo_1_0.jpg', `file:///doc/photos/${canonicalName}`],
        ['file:///doc/photo_2_0.jpg', `file:///doc/photos/${canonicalName}`],
        ['file:///doc/photos/photo_2_0.jpg', `file:///doc/photos/${canonicalName}`],
      ]),
      files: 2,
      freedBytes: 20,
    });
  });

  it('reuses an existing canonical file and logs failures per group', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const hash = 'b'.repeat(64);
    const canonicalName = `photo_${hash}.jpg`;
    mocks.canonical.add(canonicalName);
    const okGroup: DuplicatePhotoGroup = {
      hash,
      canonicalName,
      names: ['old.jpg'],
      freedBytes: 5,
    };
    const failingGroup: DuplicatePhotoGroup = {
      hash: 'c'.repeat(64),
      canonicalName: `photo_${'c'.repeat(64)}.jpg`,
      names: ['gone.jpg'],
      freedBytes: 7,
    };

    const prepared = await preparePhotoMerge([okGroup, failingGroup]);

    expect(mocks.writes).toEqual([]);
    expect(prepared.files).toBe(1);
    expect(prepared.freedBytes).toBe(5);
    expect([...prepared.mapping.keys()]).toEqual([
      'file:///doc/old.jpg',
      'file:///doc/photos/old.jpg',
    ]);
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
