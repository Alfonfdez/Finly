import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  clearDataKeepSettingsWithCleanup,
  resetDatabaseWithCleanup,
} from '../../src/database/maintenance';

const resetDatabase = vi.fn(async () => {});
const clearDataKeepSettings = vi.fn(async () => {});
const listStoredPhotoUris = vi.fn(() => [] as string[]);
const deletePhotoUris = vi.fn(async (_uris: string[]) => {});

vi.mock('../../src/database/database', () => ({
  resetDatabase: () => resetDatabase(),
  clearDataKeepSettings: () => clearDataKeepSettings(),
}));

vi.mock('../../src/database/photoCleanup', () => ({
  deletePhotoUris: (uris: string[]) => deletePhotoUris(uris),
}));

vi.mock('../../src/utils/photoStorage', () => ({
  listStoredPhotoUris: () => listStoredPhotoUris(),
}));

describe('data maintenance photo cleanup', () => {
  beforeEach(() => {
    resetDatabase.mockClear();
    clearDataKeepSettings.mockClear();
    listStoredPhotoUris.mockReset().mockReturnValue([]);
    deletePhotoUris.mockClear();
  });

  it('collects every stored photo (including orphans) before a factory reset and deletes after commit', async () => {
    const events: string[] = [];
    listStoredPhotoUris.mockImplementation(() => {
      events.push('collect');
      return ['file:///photo-a.jpg', 'file:///doc/photo_legacy.jpg'];
    });
    resetDatabase.mockImplementation(async () => { events.push('reset'); });
    deletePhotoUris.mockImplementation(async () => { events.push('delete'); });

    await resetDatabaseWithCleanup();

    expect(events).toEqual(['collect', 'reset', 'delete']);
    expect(deletePhotoUris).toHaveBeenCalledWith(['file:///photo-a.jpg', 'file:///doc/photo_legacy.jpg']);
  });

  it('keeps photos when the factory reset fails', async () => {
    listStoredPhotoUris.mockReturnValue(['file:///photo-a.jpg']);
    resetDatabase.mockRejectedValueOnce(new Error('reset failed'));

    await expect(resetDatabaseWithCleanup()).rejects.toThrow('reset failed');
    expect(deletePhotoUris).not.toHaveBeenCalled();
  });

  it('cleans photos for delete-all-data after the wipe commits', async () => {
    listStoredPhotoUris.mockReturnValue(['file:///photo-b.jpg']);

    await clearDataKeepSettingsWithCleanup();

    expect(clearDataKeepSettings).toHaveBeenCalledTimes(1);
    expect(deletePhotoUris).toHaveBeenCalledWith(['file:///photo-b.jpg']);
  });
});
