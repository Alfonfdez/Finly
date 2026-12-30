# 029 - Plan

## Photo pipeline
- `constants/limits`: `MAX_PHOTO_DIMENSION = 1600`; `MAX_BACKUP_BYTES` 50 -> 100 MB.
- `utils/photoSave.savePickedPhoto`: `ImageManipulator.manipulate(uri)` ->
  optional `resize` (only above 1600 px) -> `renderAsync` ->
  `saveAsync({ compress: PHOTO_QUALITY, format: JPEG, base64: isWeb })`;
  native copies to `documents/photos/photo_<timestamp>_<counter>.jpg` and
  deletes the cache copy in `finally`; web returns the JPEG data URI.
- `utils/photoStorage`: `appPhotoUri`, `storedPhotoUri`, `canonicalPhotoExists`,
  `storedPhotoExists`, `listStoredPhotoFiles` (canonical `photos/` + legacy
  root, deduped), `readStoredPhotoBase64`, `writeStoredPhotoBase64`.
- `hooks/usePhotos` uses `savePickedPhoto` for both platforms; the old
  `FileReader`/fetch web path is gone; form lifecycle unchanged.

## Backup format
- `BACKUP_FORMAT_VERSION = 2`, `LEGACY_BACKUP_FORMAT_VERSION = 1`;
  `parseBackup` accepts 1 and 2; `data.photos` defaults to `{}`.
- `data.photos` validated as `name -> base64 image data URI` within
  `MAX_PHOTO_URI_LENGTH`; `backupValidate` re-checks entries and excludes the
  `photos` object from the row count.
- `parseBackup` and export checks use `utf8ByteLength`; `too_large` code for
  oversized imports.

## Export
- `backupService.exportBackup`: serialize the rows, estimate
  `base + 4096 + sum(name + 32 + 4*ceil(size/3))`, throw `BackupTooLargeError`
  if over the cap, read each stored file with `base64()`, fill
  `data.photos`, serialize again and re-check UTF-8 bytes.
- Unreadable files and files whose data URI exceeds the import cap are skipped
  with a logged warning (import counts them as missing).
- `backupIO.saveBackupFile` removes its temporary document export file when
  sharing is unavailable and after the share sheet returns.

## Import
- `database/backupPhotos.prepareImportedPhotos`: write every `photos` entry
  into the canonical `photos/` folder (tracking overwritten bytes and files
  created), rewrite transaction photo URIs from foreign paths to local app
  paths (native) or embedded data URIs (web), and count distinct file
  references without embedded bytes as `missingPhotos`.
- `importBackup`: prepare, `applyBackup`, restore written files on transaction
  failure, then delete previous photo files not referenced by the snapshot
  and not restored from the payload. Returns `{ missingPhotos }`.
- `backupIO`/`backupIO.web` reject oversized picked files with the `too_large`
  code before reading.

## UI / i18n
- `useDataScreenActions`: export catches `BackupTooLargeError`; import handles
  `too_large` and shows `settings_import_photos_missing(count)` after a
  successful refresh when photos were missing.
- New keys in the 9 packs: `settings_export_too_large_title/_message`,
  `settings_import_too_large_title/_message`,
  `settings_import_photos_missing`.

## Tests
- `byteSize`: UTF-8 bytes, base64 sizes, backup estimate.
- `photoStorage`: canonical writes, legacy root reads, directory listing dedupe.
- `photoSave`: resize limits, JPEG quality/format, cache cleanup, web data URI.
- `usePhotos`: save pipeline integration, permission/cancel/error/lifecycle.
- `backup`: format 2 round-trip, format 1 import, invalid `data.photos`,
  malformed photo arrays, UTF-8 cap, export estimate cap, missing photo count.
- `backupPhotos`: embed/skip rules, prepare write/rewrite, missing count,
  rollback restore/created cleanup, orphan cleanup, web rewrite.
- `backupIO`/`backupIO.web`: temp export cleanup and `too_large` picker error.
- `DataScreen`: export-too-large, import-too-large and partial-import alerts.
