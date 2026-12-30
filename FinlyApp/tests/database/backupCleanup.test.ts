import { describe, it, expect, vi, beforeEach } from 'vitest';
import { importBackup } from '../../src/database/backupService';

const parseBackup = vi.fn();
const applyBackup = vi.fn(async (_db: unknown, _snapshot: unknown) => {});
const assertImportableBackup = vi.fn();
const collectAllTransactionPhotos = vi.fn(async () => [] as string[]);
const prepareImportedPhotos = vi.fn();
const restorePhotosWrittenByImport = vi.fn(async (_written: unknown[]) => {});
const deleteUnreferencedImportPhotos = vi.fn(async (_previous: string[], _snapshot: unknown, _written: unknown[]) => {});
const autoMergeDuplicatePhotos = vi.fn(async () => ({ files: 0, freedBytes: 0 }));

vi.mock('../../src/database/backup', () => ({
  applyBackup: (db: unknown, snapshot: unknown) => applyBackup(db, snapshot),
  assertImportableBackup: (snapshot: unknown) => assertImportableBackup(snapshot),
  buildBackup: vi.fn(),
  parseBackup: (json: string) => parseBackup(json),
  serializeBackup: vi.fn(),
  BackupValidationError: class BackupValidationError extends Error {
    code: string;
    constructor(code: string, message: string) {
      super(message);
      this.code = code;
    }
  },
  BACKUP_VALIDATION_CODES: {
    invalidJson: 'invalid_json',
    invalidFormat: 'invalid_format',
    newerVersion: 'newer_version',
    incomplete: 'incomplete',
    tooLarge: 'too_large',
  },
}));

vi.mock('../../src/database/database', () => ({
  initDatabase: async () => ({}),
  SCHEMA_VERSION: 5,
}));

vi.mock('../../src/database/photoCleanup', () => ({
  collectAllTransactionPhotos: () => collectAllTransactionPhotos(),
}));

vi.mock('../../src/database/photoDedupe', () => ({
  autoMergeDuplicatePhotos: () => autoMergeDuplicatePhotos(),
}));

vi.mock('../../src/database/backupPhotos', () => ({
  embedBackupPhotos: vi.fn(),
  prepareImportedPhotos: (snapshot: unknown) => prepareImportedPhotos(snapshot),
  restorePhotosWrittenByImport: (written: unknown[]) => restorePhotosWrittenByImport(written),
  deleteUnreferencedImportPhotos: (
    previous: string[],
    snapshot: unknown,
    written: unknown[],
  ) => deleteUnreferencedImportPhotos(previous, snapshot, written),
}));

describe('importBackup orchestration', () => {
  beforeEach(() => {
    parseBackup.mockReset();
    applyBackup.mockClear();
    applyBackup.mockResolvedValue(undefined);
    assertImportableBackup.mockClear();
    collectAllTransactionPhotos.mockReset().mockResolvedValue([]);
    prepareImportedPhotos.mockReset();
    restorePhotosWrittenByImport.mockClear();
    deleteUnreferencedImportPhotos.mockClear();
    autoMergeDuplicatePhotos.mockClear();
  });

  it('prepares photos, applies the snapshot and cleans old files after the commit', async () => {
    const snapshot = { schema: 4, data: { photos: {}, transactions: [] } };
    const prepared = {
      snapshot: { ...snapshot, data: { photos: {}, transactions: [{ photo: '["file:///new.jpg"]' }] } },
      missingPhotos: 2,
      written: [{ name: 'photo_1_0.jpg', uri: 'file:///local/photos/photo_1_0.jpg', previousBase64: null }],
    };
    parseBackup.mockReturnValue(snapshot);
    collectAllTransactionPhotos.mockResolvedValue(['file:///old.jpg']);
    prepareImportedPhotos.mockResolvedValue(prepared);

    const result = await importBackup('{}');

    expect(result).toEqual({ missingPhotos: 2 });
    expect(assertImportableBackup).toHaveBeenCalledWith(snapshot);
    expect(prepareImportedPhotos).toHaveBeenCalledWith(snapshot);
    expect(applyBackup).toHaveBeenCalledWith({}, prepared.snapshot);
    expect(deleteUnreferencedImportPhotos).toHaveBeenCalledWith(
      ['file:///old.jpg'],
      prepared.snapshot,
      prepared.written,
    );
    expect(restorePhotosWrittenByImport).not.toHaveBeenCalled();
    expect(autoMergeDuplicatePhotos).toHaveBeenCalledTimes(1);
  });

  it('restores written photos and skips old-file cleanup when apply fails', async () => {
    const snapshot = { schema: 4, data: { photos: {}, transactions: [] } };
    const prepared = { snapshot, missingPhotos: 0, written: [{ name: 'a', uri: 'file:///a', previousBase64: null }] };
    parseBackup.mockReturnValue(snapshot);
    collectAllTransactionPhotos.mockResolvedValue(['file:///old.jpg']);
    prepareImportedPhotos.mockResolvedValue(prepared);
    applyBackup.mockRejectedValueOnce(new Error('import failed'));

    await expect(importBackup('{}')).rejects.toThrow('import failed');
    expect(restorePhotosWrittenByImport).toHaveBeenCalledWith(prepared.written);
    expect(deleteUnreferencedImportPhotos).not.toHaveBeenCalled();
  });

  it('skips preparation when the snapshot is rejected', async () => {
    parseBackup.mockReturnValue({ schema: 99, data: { photos: {}, transactions: [] } });
    await expect(importBackup('{}')).rejects.toMatchObject({ code: 'newer_version' });
    expect(prepareImportedPhotos).not.toHaveBeenCalled();
  });
});
