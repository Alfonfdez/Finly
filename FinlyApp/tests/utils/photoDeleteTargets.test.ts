import { describe, it, expect } from 'vitest';
import { resolvePhotoDeleteTargets } from '../../src/utils/photoDeleteTargets';
import { photoRefKey, type PhotoRef } from '../../src/utils/photoQueries';
import { PHOTO_CONFIRM, PHOTO_DELETE_TARGET_KINDS } from '../../src/constants/types';

const refs: PhotoRef[] = [
  { transactionId: 1, uri: 'a' },
  { transactionId: 2, uri: 'a' },
];
const refsByKey = new Map(refs.map(ref => [photoRefKey(ref), ref]));

describe('resolvePhotoDeleteTargets', () => {
  it('resolves selected reference keys to refs', () => {
    const target = resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.delete,
      selectedIds: new Set([photoRefKey(refs[1])]),
      refsByKey,
      missingUris: ['missing'],
    });
    expect(target).toEqual({ kind: PHOTO_DELETE_TARGET_KINDS.refs, refs: [refs[1]] });
  });

  it('returns empty when no selected key exists in the visible refs map', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.delete,
      selectedIds: new Set(['999:a']),
      refsByKey,
      missingUris: ['missing'],
    })).toEqual({ kind: PHOTO_DELETE_TARGET_KINDS.empty });
  });

  it('resolves missing cleanup to URIs regardless of selection', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.missing,
      selectedIds: new Set(['1:a']),
      refsByKey,
      missingUris: ['missing-1', 'missing-2'],
    })).toEqual({ kind: PHOTO_DELETE_TARGET_KINDS.uris, uris: ['missing-1', 'missing-2'] });
  });

  it('returns empty when there are no missing URIs', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.missing,
      selectedIds: new Set(),
      refsByKey,
      missingUris: [],
    })).toEqual({ kind: PHOTO_DELETE_TARGET_KINDS.empty });
  });
});
