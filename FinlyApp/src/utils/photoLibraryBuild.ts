import { parsePhotos } from './photoData';
import { DATA_URI_PREFIX, dataUriPayload, parsePhotoFilePath } from './photoUri';
import { base64DecodedBytes, estimateBackupBytes } from './byteSize';
import { getDisplayCategoryName } from '../i18n';
import type {
  BuildPhotoLibraryInput,
  PhotoCategoryGroup,
  PhotoEntry,
  PhotoLibrary,
  PhotoOwner,
  PhotoTransaction,
} from './photoLibrary';

/** Decoded byte size of a base64 `data:` URI (0 when it is not one). */
export function dataUriBytes(uri: string): number {
  const payload = dataUriPayload(uri);
  return payload === null ? 0 : base64DecodedBytes(payload.replace(/\s/g, ''));
}

function photoEntry(
  uri: string,
  filesByName: ReadonlyMap<string, number>,
  web: boolean,
  owners: PhotoOwner[],
): PhotoEntry {
  if (uri.startsWith(DATA_URI_PREFIX)) {
    return { uri, bytes: dataUriBytes(uri), missing: false, sharedWith: owners.length, owners };
  }
  const parsed = parsePhotoFilePath(uri);
  if (!parsed || web) {
    return { uri, bytes: 0, missing: true, sharedWith: owners.length, owners };
  }
  const size = filesByName.get(parsed.name);
  return { uri, bytes: size ?? 0, missing: size === undefined, sharedWith: owners.length, owners };
}

/**
 * Distinct files behind these photos: a shared URI counts once, a missing file
 * weighs 0 bytes and is not counted as a photo.
 */
export function uniquePhotoTotals(photos: readonly PhotoEntry[]): { bytes: number; photoCount: number } {
  const seen = new Set<string>();
  let bytes = 0;
  let photoCount = 0;
  for (const photo of photos) {
    if (seen.has(photo.uri)) continue;
    seen.add(photo.uri);
    bytes += photo.bytes;
    if (!photo.missing) photoCount += 1;
  }
  return { bytes, photoCount };
}

function compareTransactions(a: PhotoTransaction, b: PhotoTransaction): number {
  const byDate = b.date.localeCompare(a.date);
  return byDate !== 0 ? byDate : b.id - a.id;
}

/**
 * Builds the photo library grouped by category then transaction: per-photo
 * sizes, missing references, the size with no visible owner (orphan files) and
 * the estimated embedded-backup size.
 */
export function buildPhotoLibrary({
  transactions,
  categories,
  files,
  web,
  baseBytes = 0,
}: BuildPhotoLibraryInput): PhotoLibrary {
  const filesByName = new Map(files.map(file => [file.name, file.size]));
  const categoryById = new Map(categories.map(category => [category.id, category]));
  const groupsById = new Map<number, PhotoCategoryGroup>();
  const ownersByUri = new Map<string, PhotoOwner[]>();

  for (const transaction of transactions) {
    const category = categoryById.get(transaction.category_id);
    if (!category) continue;
    for (const uri of parsePhotos(transaction.photo)) {
      let owners = ownersByUri.get(uri);
      if (!owners) {
        owners = [];
        ownersByUri.set(uri, owners);
      }
      if (!owners.some(owner => owner.transactionId === transaction.id)) {
        owners.push({
          categoryId: category.id,
          categoryName: category.name,
          transactionId: transaction.id,
          description: transaction.description,
        });
      }
    }
  }

  for (const transaction of transactions) {
    const uris = parsePhotos(transaction.photo);
    if (uris.length === 0) continue;
    const category = categoryById.get(transaction.category_id);
    if (!category) continue;
    const photos = uris.map(uri => photoEntry(uri, filesByName, web, ownersByUri.get(uri) ?? []));
    const bytes = photos.reduce((sum, photo) => sum + photo.bytes, 0);
    let group = groupsById.get(category.id);
    if (!group) {
      group = {
        id: category.id,
        name: category.name,
        icon: category.icon,
        color: category.color,
        type: category.type,
        bytes: 0,
        photoCount: 0,
        transactions: [],
      };
      groupsById.set(category.id, group);
    }
    group.transactions.push({
      id: transaction.id,
      categoryId: category.id,
      description: transaction.description,
      type: transaction.type,
      amount: transaction.amount,
      date: transaction.date,
      bytes,
      photos,
    });
  }

  const groups = categories
    .map(category => groupsById.get(category.id))
    .filter((group): group is PhotoCategoryGroup => group !== undefined)
    .map(group => {
      const sortedTransactions = [...group.transactions].sort(compareTransactions);
      const totals = uniquePhotoTotals(sortedTransactions.flatMap(transaction => transaction.photos));
      return {
        ...group,
        transactions: sortedTransactions,
        bytes: totals.bytes,
        photoCount: totals.photoCount,
      };
    })
    .sort((a, b) => getDisplayCategoryName({ id: a.id, name: a.name })
      .localeCompare(getDisplayCategoryName({ id: b.id, name: b.name }), undefined, { sensitivity: 'base' }));

  const unique = new Map<string, PhotoEntry>();
  for (const group of groups) {
    for (const transaction of group.transactions) {
      for (const photo of transaction.photos) {
        if (!unique.has(photo.uri)) unique.set(photo.uri, photo);
      }
    }
  }
  const uniquePhotos = [...unique.values()];
  const visibleBytes = uniquePhotos.reduce((sum, photo) => sum + photo.bytes, 0);
  const missingCount = uniquePhotos.filter(photo => photo.missing).length;
  const storedBytes = web ? visibleBytes : files.reduce((sum, file) => sum + file.size, 0);
  const unlinkedBytes = Math.max(0, storedBytes - visibleBytes);
  const photoCount = uniquePhotos.filter(photo => !photo.missing).length;
  // Native exports embed every stored file; web photos already live (base64)
  // inside the transaction rows, so only the JSON base counts.
  const backupEstimate = estimateBackupBytes(baseBytes, web ? [] : files);

  return {
    groups,
    summary: {
      photoCount,
      bytes: visibleBytes,
      missingCount,
      storedBytes,
      unlinkedBytes,
      backupEstimate,
    },
  };
}
