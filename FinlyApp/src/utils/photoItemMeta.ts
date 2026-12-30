import type { Language } from '../i18n/en';
import type { PhotoEntry, PhotoOwner } from './photoLibrary';
import { photoRefKey } from './photoQueries';

export interface PhotoCellMeta {
  selected: boolean;
  sharedCaption: string | null;
}

/** Display title of an owner: its comment or the category name fallback. */
export function photoOwnerTitle(owner: PhotoOwner, categoryFallback: string): string {
  return owner.description?.trim() || categoryFallback;
}

/** Selection state and shared-owner caption for one photo cell. */
export function photoCellMeta({
  transactionId,
  photo,
  selectedIds,
  labels,
  ownerTitle,
}: {
  transactionId: number;
  photo: PhotoEntry;
  selectedIds: ReadonlySet<string>;
  labels: Pick<Language, 'photos_also_in' | 'photos_also_in_count'>;
  ownerTitle: (owner: PhotoOwner) => string;
}): PhotoCellMeta {
  const refKey = photoRefKey({ transactionId, uri: photo.uri });
  const selected = selectedIds.has(refKey);
  const others = photo.owners.filter(owner => owner.transactionId !== transactionId);
  const sharedCaption = others.length === 0
    ? null
    : others.length === 1
      ? labels.photos_also_in(ownerTitle(others[0]))
      : labels.photos_also_in_count(others.length);
  return { selected, sharedCaption };
}
