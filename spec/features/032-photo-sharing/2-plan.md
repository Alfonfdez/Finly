# 032 - Plan

## Library and queries
- `utils/photoLibrary.ts`: `PhotoOwner` (`categoryId`, `categoryName`,
  `transactionId`, `description`), `PhotoEntry.sharedWith`/`owners` and
  `PhotoOwnersTarget`.
- `utils/photoLibraryBuild.ts`: pre-scan transactions into `uri -> owners`
  (one entry per transaction), keep distinct-file totals.
- `utils/photoQueries.ts`: `PhotoRef`, `photoRefKey` (`transactionId:uri`) and
  `visiblePhotoRefs`; missing URIs stay URI-level.
- `utils/photoLibraryView.ts`: returns `visibleKeys` and `refsByKey`.
- `utils/photoItemMeta.ts`: `photoOwnerTitle` (comment or category fallback)
  and `photoCellMeta` (selection + "Also in ..." caption).
- `utils/photoDeleteTargets.ts`: pure selection/missing delete target resolver
  with `PHOTO_DELETE_TARGET_KINDS`.
- `utils/photoHash.ts`: shared lowercase SHA-256 base64 helper (lazy
  `expo-crypto` import).

## Screen and components
- `PhotoCellThumbnail`: tile with missing placeholder, selection chip and
  shared-count badge.
- `PhotoSharedCaption`: 3-line tappable caption under the cell.
- `PhotoOwnersSheet` + `PhotoOwnerRow`: "Used in" modal; current transaction
  highlighted; row navigates to `TransactionDetails`.
- `PhotoCell`, `PhotoTransactionCard`, `PhotoCategorySection`, `PhotosScreen`
  and `PhotosScreenModals`: wire owners, per-reference selection and the sheet.
- `MissingPhotosCard` + `MissingPhotosActions`: warning card under the summary
  with explanation and centred wrapping filter/remove buttons; replaces
  `MissingPhotosBanner`.
- `PhotosScreen` selects reference keys and uses `usePhotoDeleteFlow` with
  `selectedIds` + `refsByKey`.

## Repository
- `transactionRepo.writes.removePhotoRefs(refs)`: groups by transaction, removes
  only those references in one transaction (stamps `updated_at`), scans
  remaining references with `releasedPhotoUris`, deletes files after commit.
- `transactionRepo.writes.replacePhotoUris(mapping)`: repoints all references,
  dedupes each photo array, preserves `updated_at`, deletes old files after
  commit.
- `usePhotoDeleteFlow`: selected refs go through `removePhotoRefs`; missing
  cleanup stays `removePhotoUris(..., { deleteFiles: false })`.

## Automatic dedupe
- `utils/photoMerge.ts`: `duplicatePhotoGroups`, `scanPhotoDuplicates` (web
  no-op, group by size, hash same-size candidates) and `preparePhotoMerge`
  (writes canonical `photos/photo_<hash>.jpg` if needed, maps canonical and
  legacy-root URIs of old names).
- `database/photoDedupe.ts`: `autoMergeDuplicatePhotos()` wraps scan + prepare +
  `replacePhotoUris`; logs failures and returns `{ files, freedBytes }`.
- `AppContext` runs it once after initial loading and refreshes when files
  merged; `backupService.importBackup` runs it after import cleanup.
- `photoStorage.legacyPhotoUri` is exported for legacy-root mapping.

## i18n
- Add `photos_also_in`, `photos_also_in_count`, `photos_used_in`,
  `photos_missing_message` in all 9 packs.
- Update `photos_delete_title`, `photos_delete_message`,
  `photo_delete_message` to reference-based wording.

## Tests
- Library owners/shared counts, visible refs and view keys.
- `photoItemMeta`, `photoDeleteTargets`, `photoMerge`, `photoDedupe`.
- `usePhotoDeleteFlow`, `PhotosScreen` shared captions/sheet/per-ref selection,
  `PhotoSection` removal copy.
- `transactionPhotos` for `removePhotoRefs` / `replacePhotoUris` sharing,
  dedupe/updated_at/rollback; `backupCleanup` import trigger; `AppContext`
  startup trigger; `errors` prefix vocabulary.
