import { matchesAllTerms } from './search';
import type { PhotoCategoryGroup, PhotoEntry, PhotoTransaction } from './photoLibrary';
import { uniquePhotoTotals } from './photoLibraryBuild';

/** One selectable reference: a photo under a specific transaction. */
export interface PhotoRef {
  transactionId: number;
  uri: string;
}

export function photoRefKey(ref: PhotoRef): string {
  return `${ref.transactionId}:${ref.uri}`;
}

/** Visible selectable references in display order; a duplicated URI in one transaction counts once. */
export function visiblePhotoRefs(groups: readonly PhotoCategoryGroup[]): PhotoRef[] {
  const refs: PhotoRef[] = [];
  const seen = new Set<string>();
  for (const group of groups) {
    for (const transaction of group.transactions) {
      for (const photo of transaction.photos) {
        if (photo.missing) continue;
        const ref = { transactionId: transaction.id, uri: photo.uri };
        const key = photoRefKey(ref);
        if (seen.has(key)) continue;
        seen.add(key);
        refs.push(ref);
      }
    }
  }
  return refs;
}

/** Distinct missing photo URIs across the given groups. */
export function missingPhotoUris(groups: readonly PhotoCategoryGroup[]): string[] {
  const uris = new Set<string>();
  for (const group of groups) {
    for (const transaction of group.transactions) {
      for (const photo of transaction.photos) {
        if (photo.missing) uris.add(photo.uri);
      }
    }
  }
  return [...uris];
}

/**
 * Filters categories by localized category name or transaction comment and
 * optionally keeps only missing references. A matching category keeps all its
 * transactions (subject to the missing filter).
 */
export function filterPhotoLibrary(
  groups: readonly PhotoCategoryGroup[],
  query: string,
  missingOnly: boolean,
  categoryNameFor: (group: PhotoCategoryGroup) => string,
): PhotoCategoryGroup[] {
  return groups.flatMap(group => {
    const categoryName = categoryNameFor(group);
    const categoryMatches = matchesAllTerms(query, categoryName);
    const transactions: PhotoTransaction[] = [];
    for (const transaction of group.transactions) {
      const photos: PhotoEntry[] = missingOnly
        ? transaction.photos.filter(photo => photo.missing)
        : transaction.photos;
      if (photos.length === 0) continue;
      if (!categoryMatches && !matchesAllTerms(query, categoryName, transaction.description ?? '')) {
        continue;
      }
      transactions.push({
        ...transaction,
        photos,
        bytes: photos.reduce((sum, photo) => sum + photo.bytes, 0),
      });
    }
    if (transactions.length === 0) return [];
    const totals = uniquePhotoTotals(transactions.flatMap(transaction => transaction.photos));
    return [{
      ...group,
      transactions,
      bytes: totals.bytes,
      photoCount: totals.photoCount,
    }];
  });
}
