import { describe, expect, it } from 'vitest';
import { chunkArray } from '../../src/utils/chunks';
import { MAX_SQL_PARAM_BATCH } from '../../src/constants/types';

describe('chunkArray', () => {
  it('splits items into consecutive batches', () => {
    expect(chunkArray([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('handles an exact multiple and empty input', () => {
    expect(chunkArray([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);
    expect(chunkArray([], MAX_SQL_PARAM_BATCH)).toEqual([]);
  });

  it('rejects invalid batch sizes', () => {
    expect(() => chunkArray([1], 0)).toThrow();
    expect(() => chunkArray([1], -1)).toThrow();
    expect(() => chunkArray([1], 1.5)).toThrow();
  });

  it('keeps a 1200-id history inside the SQL batch size', () => {
    const ids = Array.from({ length: 1200 }, (_, index) => index);
    const batches = chunkArray(ids, MAX_SQL_PARAM_BATCH);
    expect(batches.map(batch => batch.length)).toEqual([500, 500, 200]);
    expect(batches.flat()).toEqual(ids);
  });
});
