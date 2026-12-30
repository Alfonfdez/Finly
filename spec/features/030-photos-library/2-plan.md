# 030 - Plan

## Data and utils
- `utils/formatBytes.ts` + `hooks/useFormatBytes.ts`: B/KB/MB/GB with the
  configured decimal separator.
- `utils/byteSize.ts`: `jsonEscapedByteLength` and
  `estimateBackupSnapshotBaseBytes` (strips transaction photo payloads and adds
  their escaped byte lengths without copying).
- `utils/photoLibrary*.ts` / `photoQueries.ts` / `photoSummary.ts`:
  category -> transaction library build, distinct URI totals, missing and
  unlinked bytes, backup estimate, accent-insensitive filtering via
  `utils/search.ts`, visible selectable URIs, missing URIs and 80/95 thresholds.
- `database/repositories/transactionRepo.reads.ts`: `listWithPhotos()` (newest
  first, non-empty photo column).
- `database/repositories/transactionRepo.writes.ts`: `removePhotoUris()` removes
  URIs from every referencing transaction in one transaction, updates
  `updated_at`, and calls `deleteUnreferencedPhotoUris` after commit only when
  file deletion is enabled.
- `database/backupService.ts`: `getBackupBaseBytes()` uses `buildBackup` +
  `estimateBackupSnapshotBaseBytes` for the summary estimate.

## Tokens and constants
- `constants/limits.ts`: byte units, `PERCENT_MAX`,
  `BACKUP_FILL_SLIVER_PERCENT`, `BACKUP_WARN_PERCENT`, `BACKUP_DANGER_PERCENT`.
- `constants/uiTokens.ts`: `PHOTO_BACKUP_TONES`, `PHOTO_CONFIRM`.
- `constants/themes.ts`: `warning` palette token (dark amber, light yellow).
- `constants/layout.ts`: `PHOTO_LIBRARY_METRICS` (tile/cell sizes, gaps, badge
  offsets, progress bar geometry, empty min height).

## UI, hooks and navigation
- `screens/PhotosScreen.tsx` + `components/photos/*`:
  `PhotosHeader`, `PhotoSummaryCard`, `MissingPhotosBanner`,
  `PhotoCategorySection`, `PhotoCategoryHeader`, `PhotoTransactionCard`,
  `PhotoCell`, `PhotosEmptyState`, `PhotosScreenModals`; `components/ProgressBar`.
- Hooks: `usePhotoLibrary` (listWithPhotos + base bytes + stored files + build,
  stale-load guard, app-loading guard, reload on transactionsVersion),
  `usePhotoScreenInteractions` (missing filter, viewer, navigation),
  `usePhotoDeleteFlow` (delete/missing confirmations, busy guard, refresh/reload).
- Screen reuses `useSelectAndSearch`, `useSelectableList`, `SelectSearchHeader`,
  `SearchBar`, `SelectAllRow`, `SelectionActionBar`, `PhotoViewer`,
  `DeleteConfirmationModal`, `LoadErrorState`.
- Navigation: `Photos` route, drawer entry between Comments and separator,
  HomeStack screen with `ICONS.gallery` and `nav_photos`; root drawer screen.
- i18n: 21 photo-library keys added to all 9 packs through `scripts/i18n.mjs`.

## Tests
- `formatBytes`, `byteSize` snapshot estimate, `photoLibrary` build/queries/view/
  summary, `transactionPhotos` repository, `usePhotoLibrary` (stale/error/app
  loading), `usePhotoDeleteFlow`, `PhotoSummaryCard` thresholds, `PhotosScreen`
  (summary/groups/search/missing/select-all/delete/viewer/navigation/error) and
  `drawerNavigation` Photos entry.
