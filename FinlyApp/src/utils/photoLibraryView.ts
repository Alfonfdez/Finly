import type { PhotoCategoryGroup, PhotoLibrary, PhotoSummary } from './photoLibrary';
import {
  filterPhotoLibrary,
  missingPhotoUris,
  photoRefKey,
  visiblePhotoRefs,
  type PhotoRef,
} from './photoQueries';

export interface PhotoLibraryView {
  summary: PhotoSummary | undefined;
  photoCount: number;
  missingCount: number;
  visibleGroups: PhotoCategoryGroup[];
  visibleKeys: string[];
  refsByKey: Map<string, PhotoRef>;
  missingUris: string[];
}

/** Derived photo-library view: summary counts, filtered groups and selectable references. */
export function buildPhotoLibraryView({
  library,
  query,
  missingOnly,
  categoryNameFor,
}: {
  library: PhotoLibrary | null;
  query: string;
  missingOnly: boolean;
  categoryNameFor: (group: PhotoCategoryGroup) => string;
}): PhotoLibraryView {
  const groups = library?.groups ?? [];
  const summary = library?.summary;
  const visibleGroups = filterPhotoLibrary(groups, query, missingOnly, categoryNameFor);
  const visibleRefs = visiblePhotoRefs(visibleGroups);
  const visibleKeys = visibleRefs.map(photoRefKey);
  const refsByKey = new Map(visibleRefs.map(ref => [photoRefKey(ref), ref]));
  return {
    summary,
    photoCount: summary?.photoCount ?? 0,
    missingCount: summary?.missingCount ?? 0,
    visibleGroups,
    visibleKeys,
    refsByKey,
    missingUris: missingPhotoUris(groups),
  };
}
