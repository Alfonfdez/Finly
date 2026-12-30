import type { PhotoCategoryGroup, PhotoLibrary, PhotoSummary } from './photoLibrary';
import { filterPhotoLibrary, missingPhotoUris, visiblePhotoUris } from './photoQueries';

export interface PhotoLibraryView {
  summary: PhotoSummary | undefined;
  photoCount: number;
  missingCount: number;
  visibleGroups: PhotoCategoryGroup[];
  visibleUris: string[];
  missingUris: string[];
}

/** Derived photo-library view: summary counts, filtered groups and selectable refs. */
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
  return {
    summary,
    photoCount: summary?.photoCount ?? 0,
    missingCount: summary?.missingCount ?? 0,
    visibleGroups,
    visibleUris: visiblePhotoUris(visibleGroups),
    missingUris: missingPhotoUris(groups),
  };
}
