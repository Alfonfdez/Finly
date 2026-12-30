# 031 - Plan

## Content addressing
- Add `expo-crypto` (`npx expo install expo-crypto`).
- `utils/photoUri.ts`: accept `photo_<timestamp>_<counter>.<ext>` and
  `photo_<64hex>.<ext>` in `isPhotoFileName` (used by storage, deletion,
  backup validation/import/export and Photos library).
- `utils/photoStorage.ts`: `contentPhotoFileName(hash)`; `listStoredPhotoUris`
  returns the actual existing URI (legacy root or canonical `photos/`) so wipes
  remove legacy files too.
- `utils/photoSave.ts`: `savePickedPhoto` returns `SavedPhoto { uri, created }`;
  native reads stored base64, hashes it with SHA-256 hex, reuses
  `photos/photo_<hash>.jpg` or writes it once, deletes the cache copy in
  `finally`; web returns the data URI with `created: false`.
- `hooks/usePhotos.ts`: track created files only when `created`; dedupe same URI
  in draft; immediate delete of unsaved created file on remove; unmount deletes
  only unsaved created files; finalize clears tracking.

## Reference-aware deletion
- `database/photoCleanup.ts`: add `photoUrisFromRows` and
  `releasedPhotoUris(db, candidates)` scanning remaining transaction photo refs
  through the current transaction's Drizzle `db`.
- `transactionRepo.writes.ts`: `delete`, `deleteMany`, `deleteAllTransactions`,
  `update`, `updateWithTags`, `removePhotoUris` collect candidates inside the
  transaction, mutate rows, scan remaining refs, and delete released files only
  after commit.
- `categoryRepo.ts` (`delete`, `deleteMany`, `bulkDeleteWithTargets`) and
  `accountRepo.ts` (`delete`, `deleteMany`): same in-transaction scan/after-commit
  cleanup; moved/reassigned rows keep their photos.
- `maintenance.ts`: wipe collects every stored app photo URI
  (`listStoredPhotoUris`, including orphans and legacy root files) before the
  wipe and deletes after commit; failed wipe leaves files.
- `backupService`/`backupPhotos`: unchanged format; imported embedded/written
  files remain referenced for cleanup; both name formats accepted.

## Tests
- `photoSave`: SHA-256 (mock expo-crypto), content name, reuse (`created:false`,
  no write), cache cleanup on success/failure, web `created:false`.
- `usePhotos`: duplicate draft dedupe, created remove/delete, reused/shared
  non-deletion, unmount discard, finalize.
- `photoUri`/`photoStorage`: content names accepted/rejected, content filename
  helper, legacy actual URI listing.
- `photoCleanup`: `photoUrisFromRows`, `releasedPhotoUris` shared/data URI rules.
- Repository/DB: transaction writes ordering/release, category writes,
  transactionPhotos real DB with shared content-addressed files across
  transactions/categories/accounts and form update removal; maintenance wipe
  collects all stored files and keeps them on failure; mock updates across DB
  tests.
- Backups/Photos library: content-addressed keys and transaction refs accepted,
  shared file exported once/imported both formats, shared content file counted
  once in library summary.
