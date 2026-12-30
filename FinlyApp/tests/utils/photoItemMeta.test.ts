import { describe, it, expect } from 'vitest';
import { photoCellMeta, photoOwnerTitle } from '../../src/utils/photoItemMeta';
import type { PhotoEntry, PhotoOwner } from '../../src/utils/photoLibrary';
import { photoRefKey } from '../../src/utils/photoQueries';

const owners: PhotoOwner[] = [
  { categoryId: 3, categoryName: 'Groceries', transactionId: 1, description: 'Weekly shop' },
  { categoryId: 19, categoryName: 'Restaurants', transactionId: 2, description: 'Dinner' },
  { categoryId: 3, categoryName: 'Groceries', transactionId: 3, description: null },
];
const labels = {
  photos_also_in: (item: string) => `Also in ${item}`,
  photos_also_in_count: (count: number) => `Also in ${count} transactions`,
};
const photo: PhotoEntry = {
  uri: 'data:image/jpeg;base64,QUJD',
  bytes: 3,
  missing: false,
  sharedWith: 3,
  owners,
};
const ownerTitle = (owner: PhotoOwner) => photoOwnerTitle(owner, owner.categoryName);

describe('photoItemMeta', () => {
  it('uses the comment or category fallback as an owner title', () => {
    expect(photoOwnerTitle(owners[0], 'Groceries')).toBe('Weekly shop');
    expect(photoOwnerTitle({ ...owners[0], description: '  ' }, 'Groceries')).toBe('Groceries');
    expect(photoOwnerTitle(owners[2], 'Groceries')).toBe('Groceries');
  });

  it('selects a reference by transaction id and uri', () => {
    const selectedIds = new Set([photoRefKey({ transactionId: 1, uri: photo.uri })]);
    const meta = photoCellMeta({ transactionId: 1, photo, selectedIds, labels, ownerTitle });
    expect(meta.selected).toBe(true);
    expect(photoCellMeta({ transactionId: 2, photo, selectedIds, labels, ownerTitle }).selected).toBe(false);
  });

  it('names the other single owner or counts multiple other owners', () => {
    expect(photoCellMeta({ transactionId: 1, photo, selectedIds: new Set(), labels, ownerTitle }).sharedCaption)
      .toBe('Also in 2 transactions');
    expect(photoCellMeta({ transactionId: 2, photo, selectedIds: new Set(), labels, ownerTitle }).sharedCaption)
      .toBe('Also in 2 transactions');
    const twoOwners = { ...photo, owners: owners.slice(0, 2), sharedWith: 2 };
    expect(photoCellMeta({ transactionId: 1, photo: twoOwners, selectedIds: new Set(), labels, ownerTitle }).sharedCaption)
      .toBe('Also in Dinner');
  });

  it('has no shared caption when only the current transaction owns the photo', () => {
    const single = { ...photo, owners: [owners[0]], sharedWith: 1 };
    expect(photoCellMeta({ transactionId: 1, photo: single, selectedIds: new Set(), labels, ownerTitle }).sharedCaption)
      .toBeNull();
  });
});
