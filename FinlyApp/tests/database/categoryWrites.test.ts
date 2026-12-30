import { beforeEach, describe, expect, it, vi } from 'vitest';

import { categoryRepo } from '../../src/database/repositories/categoryRepo';

const mocks = vi.hoisted(() => {
  const calls: string[] = [];
  let selectedRows: { photo: string | null }[] = [];
  let releasedResult: string[] = [];
  const run = () => {
    calls.push('run');
    return Promise.resolve({});
  };
  const fakeDb = {
    delete: vi.fn(() => {
      calls.push('delete');
      return { where: vi.fn(() => ({ run })) };
    }),
    update: vi.fn(() => {
      calls.push('update');
      return { set: vi.fn(() => ({ where: vi.fn(() => ({ run })) })) };
    }),
    select: vi.fn(() => {
      calls.push('select');
      const rows = selectedRows;
      return {
        from: vi.fn(() => ({
          where: vi.fn(() => ({ all: vi.fn(async () => rows) })),
        })),
      };
    }),
  };
  return {
    calls,
    fakeDb,
    setSelectedRows: (rows: { photo: string | null }[]) => {
      selectedRows = rows;
    },
    setReleased: (uris: string[]) => {
      releasedResult = uris;
    },
    photoUrisFromRows: vi.fn((rows: { photo: string | null }[]) => {
      calls.push(`photos:${rows.length}`);
      return rows.flatMap(row => (row.photo ? JSON.parse(row.photo) as string[] : []));
    }),
    releasedPhotoUris: vi.fn(async (_db: unknown, candidates: Iterable<string>) => {
      calls.push(`releaseScan:${[...candidates].join(',')}`);
      return releasedResult;
    }),
    deletePhotoUris: vi.fn(async (uris: string[]) => {
      calls.push(`cleanup:${uris.join(',')}`);
    }),
    withTransaction: vi.fn(async (task: (db: unknown) => Promise<unknown>) => {
      calls.push('withTransaction');
      return task(fakeDb);
    }),
  };
});

vi.mock('../../src/database/drizzle/engine', () => ({
  getDrizzle: vi.fn(async () => mocks.fakeDb),
  withTransaction: mocks.withTransaction,
}));

vi.mock('../../src/database/photoCleanup', () => ({
  photoUrisFromRows: mocks.photoUrisFromRows,
  releasedPhotoUris: mocks.releasedPhotoUris,
  deletePhotoUris: mocks.deletePhotoUris,
}));

describe('category mutation ordering', () => {
  beforeEach(() => {
    mocks.calls.length = 0;
    mocks.setSelectedRows([]);
    mocks.setReleased([]);
    mocks.photoUrisFromRows.mockClear();
    mocks.releasedPhotoUris.mockClear();
    mocks.deletePhotoUris.mockClear();
    mocks.withTransaction.mockReset().mockImplementation(async (task) => {
      mocks.calls.push('withTransaction');
      return task(mocks.fakeDb);
    });
    mocks.fakeDb.delete.mockClear();
    mocks.fakeDb.update.mockClear();
    mocks.fakeDb.select.mockClear();
  });

  it('delete captures category transaction photos, deletes rows, scans remaining refs and cleans after commit', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['a.jpg']) }]);
    mocks.setReleased(['a.jpg']);

    await categoryRepo.delete(7);

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'delete', 'run', 'delete', 'run', 'releaseScan:a.jpg', 'cleanup:a.jpg',
    ]);
  });

  it('deleteMany handles all ids in one transaction', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['a.jpg', 'b.jpg']) }]);
    mocks.setReleased(['a.jpg', 'b.jpg']);

    await categoryRepo.deleteMany([1, 2]);

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'delete', 'run', 'delete', 'run',
      'releaseScan:a.jpg,b.jpg', 'cleanup:a.jpg,b.jpg',
    ]);
  });

  it('reassignAndDelete updates transactions and recurring rules before deleting the category', async () => {
    await categoryRepo.reassignAndDelete(1, 2);

    expect(mocks.calls).toEqual([
      'withTransaction', 'update', 'run', 'update', 'run', 'delete', 'run',
    ]);
    expect(mocks.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('reassignManyAndDelete updates once for the whole batch', async () => {
    await categoryRepo.reassignManyAndDelete([1, 2], 3);

    expect(mocks.calls).toEqual([
      'withTransaction', 'update', 'run', 'update', 'run', 'delete', 'run',
    ]);
  });

  it('bulkDeleteWithTargets collects photos only for categories being deleted', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['deleted.jpg']) }]);
    mocks.setReleased(['deleted.jpg']);

    await categoryRepo.bulkDeleteWithTargets([
      { id: 1, targetId: 9 },
      { id: 2, targetId: null },
    ]);

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'update', 'run', 'update', 'run', 'delete', 'run',
      'releaseScan:deleted.jpg', 'cleanup:deleted.jpg',
    ]);
  });

  it('bulkDeleteWithTargets skips photo collection when every category is moved', async () => {
    await categoryRepo.bulkDeleteWithTargets([{ id: 1, targetId: 9 }]);

    expect(mocks.calls).toEqual([
      'withTransaction', 'update', 'run', 'update', 'run', 'delete', 'run',
    ]);
    expect(mocks.photoUrisFromRows).not.toHaveBeenCalled();
    expect(mocks.releasedPhotoUris).not.toHaveBeenCalled();
    expect(mocks.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('skips everything for an empty batch', async () => {
    await categoryRepo.deleteMany([]);

    expect(mocks.calls).toEqual([]);
  });

  it('never cleans photos when the transaction fails', async () => {
    mocks.withTransaction.mockRejectedValueOnce(new Error('db boom'));

    await expect(categoryRepo.delete(3)).rejects.toThrow('db boom');

    expect(mocks.deletePhotoUris).not.toHaveBeenCalled();
  });
});
