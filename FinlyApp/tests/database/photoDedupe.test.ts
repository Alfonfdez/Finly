import { describe, it, expect, beforeEach, vi } from 'vitest';
import { autoMergeDuplicatePhotos } from '../../src/database/photoDedupe';
import type { DuplicatePhotoGroup, PreparedPhotoMerge } from '../../src/utils/photoMerge';

const mocks = vi.hoisted(() => ({
  scan: vi.fn(async (): Promise<DuplicatePhotoGroup[]> => []),
  prepare: vi.fn(async (_groups: DuplicatePhotoGroup[]): Promise<PreparedPhotoMerge> => ({
    mapping: new Map(),
    files: 0,
    freedBytes: 0,
  })),
  replacePhotoUris: vi.fn(async (_mapping: Map<string, string>) => ({
    refsUpdated: 0,
    filesReleased: 0,
  })),
}));

vi.mock('../../src/utils/photoMerge', () => ({
  scanPhotoDuplicates: () => mocks.scan(),
  preparePhotoMerge: (groups: DuplicatePhotoGroup[]) => mocks.prepare(groups),
}));

vi.mock('../../src/database/repositories/transactionRepo', () => ({
  transactionRepo: {
    replacePhotoUris: (mapping: Map<string, string>) => mocks.replacePhotoUris(mapping),
  },
}));

const group: DuplicatePhotoGroup = {
  hash: 'a'.repeat(64),
  canonicalName: `photo_${'a'.repeat(64)}.jpg`,
  names: ['old.jpg'],
  freedBytes: 5,
};

describe('autoMergeDuplicatePhotos', () => {
  beforeEach(() => {
    mocks.scan.mockReset().mockResolvedValue([]);
    mocks.prepare.mockReset().mockResolvedValue({ mapping: new Map(), files: 0, freedBytes: 0 });
    mocks.replacePhotoUris.mockReset().mockResolvedValue({ refsUpdated: 0, filesReleased: 0 });
  });

  it('does nothing when there are no duplicate groups', async () => {
    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 0, freedBytes: 0 });
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.replacePhotoUris).not.toHaveBeenCalled();
  });

  it('does nothing when no old URI could be mapped', async () => {
    mocks.scan.mockResolvedValue([group]);
    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 0, freedBytes: 0 });
    expect(mocks.prepare).toHaveBeenCalledWith([group]);
    expect(mocks.replacePhotoUris).not.toHaveBeenCalled();
  });

  it('repoints the mapping, deletes old files and returns freed stats', async () => {
    const mapping = new Map([['file:///doc/old.jpg', 'file:///doc/photos/canonical.jpg']]);
    mocks.scan.mockResolvedValue([group]);
    mocks.prepare.mockResolvedValue({ mapping, files: 1, freedBytes: 5 });

    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 1, freedBytes: 5 });
    expect(mocks.replacePhotoUris).toHaveBeenCalledWith(mapping);
  });

  it('logs failures and returns zero stats', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.scan.mockRejectedValue(new Error('scan failed'));

    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 0, freedBytes: 0 });
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
