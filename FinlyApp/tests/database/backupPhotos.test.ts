import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { BackupSnapshot } from '../../src/database/backupFormat';
import { MAX_PHOTO_URI_LENGTH } from '../../src/constants/types';
import {
  deleteUnreferencedImportPhotos,
  embedBackupPhotos,
  prepareImportedPhotos,
  restorePhotosWrittenByImport,
  type WrittenPhoto,
} from '../../src/database/backupPhotos';

const mocks = vi.hoisted(() => ({
  files: new Map<string, string>(),
  canonical: new Set<string>(),
  writes: [] as { name: string; base64: string }[],
  deletes: [] as string[],
  failWriteOnce: false,
  deleteThrows: false,
  platform: { isWeb: false },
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

vi.mock('../../src/utils/photoStorage', () => ({
  appPhotoUri: (name: string) => `file:///local/photos/${name}`,
  canonicalPhotoExists: (name: string) => mocks.canonical.has(name),
  readStoredPhotoBase64: async (name: string) => {
    const value = mocks.files.get(name);
    if (value === undefined) throw new Error('missing photo');
    return value;
  },
  storedPhotoUri: (name: string) => (mocks.files.has(name) ? `file:///local/photos/${name}` : null),
  writeStoredPhotoBase64: (name: string, base64: string) => {
    if (mocks.failWriteOnce) {
      mocks.failWriteOnce = false;
      throw new Error('write failed');
    }
    mocks.files.set(name, base64);
    mocks.writes.push({ name, base64 });
    return `file:///local/photos/${name}`;
  },
}));

vi.mock('../../src/utils/photoUtils', () => ({
  deletePhotoFile: async (uri: string) => {
    if (mocks.deleteThrows) throw new Error('delete failed');
    mocks.deletes.push(uri);
  },
}));

function snapshot(
  photos: Record<string, string> = {},
  transactionPhotos: (string | null)[] = [],
): BackupSnapshot {
  return {
    app: 'Finly',
    kind: 'backup',
    formatVersion: 2,
    exportedAt: '2026-12-30T00:00:00.000Z',
    schema: 5,
    data: {
      users: [],
      accounts: [],
      categories: [],
      tags: [],
      transaction_tags: [],
      recurring_rules: [],
      recurring_rule_tags: [],
      config: [],
      photos,
      transactions: transactionPhotos.map((photo, index) => ({
        id: index + 1,
        account_id: 1,
        category_id: 3,
        type: 'expense',
        amount: 1,
        description: null,
        photo,
        date: '2026-12-30 00:00:00',
        updated_at: null,
        created_at: '2026-12-30 00:00:00',
        recurring_rule_id: null,
        recurrence_date: null,
      })),
    },
  } as unknown as BackupSnapshot;
}

function photo(uri: string): string {
  return JSON.stringify([uri]);
}

describe('embedBackupPhotos', () => {
  beforeEach(() => {
    mocks.files.clear();
    mocks.canonical.clear();
    mocks.writes.length = 0;
    mocks.deletes.length = 0;
    mocks.failWriteOnce = false;
    mocks.deleteThrows = false;
    mocks.platform.isWeb = false;
  });

  it('embeds every stored photo file as a JPEG base64 data URI', async () => {
    mocks.files.set('photo_1_0.jpg', 'QUJD');
    mocks.files.set('photo_2_0.jpg', 'REVG');
    const snap = snapshot();

    await embedBackupPhotos(snap, [
      { name: 'photo_1_0.jpg', size: 3 },
      { name: 'photo_2_0.jpg', size: 3 },
    ]);

    expect(snap.data.photos).toEqual({
      'photo_1_0.jpg': 'data:image/jpeg;base64,QUJD',
      'photo_2_0.jpg': 'data:image/jpeg;base64,REVG',
    });
  });

  it('skips an unreadable file without failing the rest of the backup', async () => {
    mocks.files.set('photo_2_0.jpg', 'REVG');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const snap = snapshot();

    await embedBackupPhotos(snap, [
      { name: 'photo_1_0.jpg', size: 3 },
      { name: 'photo_2_0.jpg', size: 3 },
    ]);

    expect(snap.data.photos).toEqual({ 'photo_2_0.jpg': 'data:image/jpeg;base64,REVG' });
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('skips a file whose embedded data URI exceeds the import cap', async () => {
    const huge = 'A'.repeat(MAX_PHOTO_URI_LENGTH);
    mocks.files.set('photo_1_0.jpg', huge);
    mocks.files.set('photo_2_0.jpg', 'REVG');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const snap = snapshot();

    await embedBackupPhotos(snap, [
      { name: 'photo_1_0.jpg', size: huge.length },
      { name: 'photo_2_0.jpg', size: 3 },
    ]);

    expect(snap.data.photos).toEqual({ 'photo_2_0.jpg': 'data:image/jpeg;base64,REVG' });
    consoleErrorSpy.mockRestore();
  });
});

describe('prepareImportedPhotos', () => {
  beforeEach(() => {
    mocks.files.clear();
    mocks.canonical.clear();
    mocks.writes.length = 0;
    mocks.deletes.length = 0;
    mocks.failWriteOnce = false;
    mocks.deleteThrows = false;
    mocks.platform.isWeb = false;
  });

  it('writes embedded photos locally and rewrites transaction references', async () => {
    const snap = snapshot(
      { 'photo_1_0.jpg': 'data:image/jpeg;base64,QUJD' },
      [photo('file:///foreign/app/photos/photo_1_0.jpg')],
    );

    const prepared = await prepareImportedPhotos(snap);

    expect(mocks.writes).toEqual([{ name: 'photo_1_0.jpg', base64: 'QUJD' }]);
    expect(prepared.written).toEqual([
      { name: 'photo_1_0.jpg', uri: 'file:///local/photos/photo_1_0.jpg', previousBase64: null },
    ]);
    expect(snap.data.transactions[0].photo).toBe(photo('file:///local/photos/photo_1_0.jpg'));
    expect(prepared.missingPhotos).toBe(0);
  });

  it('records the previous bytes when overwriting an existing canonical file', async () => {
    mocks.files.set('photo_1_0.jpg', 'T0xE');
    mocks.canonical.add('photo_1_0.jpg');
    const snap = snapshot({ 'photo_1_0.jpg': 'data:image/jpeg;base64,TkVX' });

    const prepared = await prepareImportedPhotos(snap);

    expect(prepared.written).toEqual([
      { name: 'photo_1_0.jpg', uri: 'file:///local/photos/photo_1_0.jpg', previousBase64: 'T0xE' },
    ]);
    expect(mocks.files.get('photo_1_0.jpg')).toBe('TkVX');

    await restorePhotosWrittenByImport(prepared.written);
    expect(mocks.files.get('photo_1_0.jpg')).toBe('T0xE');
    expect(mocks.deletes).toEqual([]);
  });

  it('keeps data URI photos untouched', async () => {
    const dataUri = 'data:image/png;base64,AAAA';
    const snap = snapshot({}, [photo(dataUri)]);

    const prepared = await prepareImportedPhotos(snap);

    expect(snap.data.transactions[0].photo).toBe(photo(dataUri));
    expect(prepared.missingPhotos).toBe(0);
    expect(mocks.writes).toEqual([]);
  });

  it('counts distinct missing photo references for format-1 backups and rewrites them to a local location', async () => {
    const snap = snapshot({}, [
      photo('file:///other/photo_9_0.jpg'),
      photo('file:///another/photo_9_0.jpg'),
    ]);

    const prepared = await prepareImportedPhotos(snap);

    expect(prepared.missingPhotos).toBe(1);
    expect(snap.data.transactions[0].photo).toBe(photo('file:///local/photos/photo_9_0.jpg'));
    expect(snap.data.transactions[1].photo).toBe(photo('file:///local/photos/photo_9_0.jpg'));
    expect(mocks.writes).toEqual([]);
  });

  it('reuses a file that still exists locally when no embedded payload is present', async () => {
    mocks.files.set('photo_7_0.jpg', 'QUJD');
    const snap = snapshot({}, [photo('file:///elsewhere/photo_7_0.jpg')]);

    const prepared = await prepareImportedPhotos(snap);

    expect(prepared.missingPhotos).toBe(1);
    expect(snap.data.transactions[0].photo).toBe(photo('file:///local/photos/photo_7_0.jpg'));
  });

  it('rewrites file references to embedded data URIs on web without writing files', async () => {
    mocks.platform.isWeb = true;
    const embedded = 'data:image/jpeg;base64,QUJD';
    const snap = snapshot({ 'photo_1_0.jpg': embedded }, [photo('file:///foreign/photo_1_0.jpg')]);

    const prepared = await prepareImportedPhotos(snap);

    expect(snap.data.transactions[0].photo).toBe(photo(embedded));
    expect(prepared.missingPhotos).toBe(0);
    expect(mocks.writes).toEqual([]);
  });

  it('counts missing file references on web when the backup has no embedded photo', async () => {
    mocks.platform.isWeb = true;
    const foreign = 'file:///foreign/photo_1_0.jpg';
    const snap = snapshot({}, [photo(foreign)]);

    const prepared = await prepareImportedPhotos(snap);

    expect(prepared.missingPhotos).toBe(1);
    expect(snap.data.transactions[0].photo).toBe(photo(foreign));
  });

  it('restores overwritten files and deletes only created files on prepare failure', async () => {
    mocks.files.set('photo_1_0.jpg', 'T0xE');
    mocks.canonical.add('photo_1_0.jpg');
    mocks.failWriteOnce = true;
    const snap = snapshot({
      'photo_1_0.jpg': 'data:image/jpeg;base64,TkVX',
      'photo_2_0.jpg': 'data:image/jpeg;base64,TkVXMg==',
    });
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(prepareImportedPhotos(snap)).rejects.toThrow('write failed');

    expect(mocks.files.get('photo_1_0.jpg')).toBe('T0xE');
    expect(mocks.files.has('photo_2_0.jpg')).toBe(false);
    expect(mocks.deletes).toEqual([]);
    consoleErrorSpy.mockRestore();
  });

  it('deletes a newly created file when its write throws partway', async () => {
    mocks.failWriteOnce = true;
    const snap = snapshot({ 'photo_1_0.jpg': 'data:image/jpeg;base64,TkVX' });
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(prepareImportedPhotos(snap)).rejects.toThrow('write failed');

    expect(mocks.deletes).toEqual(['file:///local/photos/photo_1_0.jpg']);
    consoleErrorSpy.mockRestore();
  });
});

describe('restorePhotosWrittenByImport', () => {
  beforeEach(() => {
    mocks.files.clear();
    mocks.writes.length = 0;
    mocks.deletes.length = 0;
    mocks.deleteThrows = false;
  });

  it('restores overwritten bytes and deletes newly created files', async () => {
    const written: WrittenPhoto[] = [
      { name: 'photo_1_0.jpg', uri: 'file:///local/photos/photo_1_0.jpg', previousBase64: 'T0xE' },
      { name: 'photo_2_0.jpg', uri: 'file:///local/photos/photo_2_0.jpg', previousBase64: null },
    ];

    await restorePhotosWrittenByImport(written);

    expect(mocks.files.get('photo_1_0.jpg')).toBe('T0xE');
    expect(mocks.deletes).toEqual(['file:///local/photos/photo_2_0.jpg']);
  });

  it('logs restore failures without throwing', async () => {
    mocks.deleteThrows = true;
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await restorePhotosWrittenByImport([
      { name: 'photo_2_0.jpg', uri: 'file:///local/photos/photo_2_0.jpg', previousBase64: null },
    ]);

    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});

describe('deleteUnreferencedImportPhotos', () => {
  beforeEach(() => {
    mocks.deletes.length = 0;
    mocks.deleteThrows = false;
  });

  it('deletes only previous files not used by the snapshot and keeps restored payload files', async () => {
    const snap = snapshot({}, [photo('file:///local/photos/photo_shared.jpg')]);
    const written: WrittenPhoto[] = [
      { name: 'photo_restored.jpg', uri: 'file:///local/photos/photo_restored.jpg', previousBase64: null },
    ];

    await deleteUnreferencedImportPhotos(
      [
        'file:///local/photos/photo_old.jpg',
        'file:///local/photos/photo_shared.jpg',
        'data:image/jpeg;base64,AAAA',
        'file:///local/photos/photo_restored.jpg',
      ],
      snap,
      written,
    );

    expect(mocks.deletes).toEqual(['file:///local/photos/photo_old.jpg']);
  });

  it('does nothing when there are no previous photos', async () => {
    await deleteUnreferencedImportPhotos([], snapshot(), []);
    expect(mocks.deletes).toEqual([]);
  });

  it('logs deletion failures without failing the import', async () => {
    mocks.deleteThrows = true;
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await deleteUnreferencedImportPhotos(['file:///local/photos/photo_old.jpg'], snapshot(), []);

    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
