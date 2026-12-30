# 029 - Portable photo backups

Transaction photos currently leave the app only as native file URIs, so a
backup imported after an uninstall/reinstall (or on another device) points at
files that no longer exist. Make a backup self-contained and keep newly added
photos small.

## Requirements

1. **Photo storage**
   - A picked/taken photo is re-encoded as JPEG (`PHOTO_QUALITY` 0.7) and
     downscaled to `MAX_PHOTO_DIMENSION` (1600 px) on its longest side, on
     native and web (`expo-image-manipulator`); images within the limit are
     not upscaled.
   - Native keeps a file in the document directory's `photos/` folder; new
     saves use content-addressed `photo_<64hex>.jpg` names since
     031-content-addressed-photos (legacy `photo_<timestamp>_<counter>.jpg`
     names stay valid). The cache copy is deleted, even when copying fails.
     Web keeps an inline `data:image/jpeg;base64,...` URI.
   - Legacy root and `photos/` files remain valid for reads, deletion, backup
     export and import.
2. **Self-contained format**
   - `BACKUP_FORMAT_VERSION = 2`; `data.photos` maps an app photo file name to
     a base64 image data URI. Format 1 (no `photos`) still imports.
   - `data.photos` keys must be app photo names and values valid image data
     URIs within `MAX_PHOTO_URI_LENGTH`.
   - Export embeds every app photo file in the document directory (legacy root
     and `photos/` folder, including unreferenced files) that fits the import
     URI cap. A larger legacy file is skipped and reported as missing on
     import; the rest of the backup still exports.
   - The temporary export file is removed even when sharing is unavailable.
   - `MAX_BACKUP_BYTES` becomes 100 MB. Export estimates the embedded size
     before reading bytes and refuses a result above the cap
     (`BackupTooLargeError`), instead of creating an unusable file. Both the
     estimate and the final check use UTF-8 bytes, not JS string length.
3. **Import**
   - Embedded photos are written back into the local document directory;
     transaction photo URIs are rewritten to this device's path (native) or to
     the embedded data URI (web, when present).
   - Existing local photo files are reused when an older format-1 backup has
     no embedded bytes for them.
   - Photos restored from the payload are kept during orphan cleanup; previous
     files the snapshot does not use are deleted after the commit.
   - A `transactions[].photo` array is valid only when every entry is an app
     photo string; `null`/numbers reject the backup as invalid format instead
     of throwing.
   - A failed import restores any existing file it overwrote and deletes only
     the files it created.
   - `importBackup` reports `missingPhotos`; the Data screen warns when an
     older backup could not carry them.
4. **UX and i18n**
   - Data screen alerts: export too large, import file too large (100 MB
     limit), and a partial import ("N photos were not in the backup").
   - The import limit message says 100 MB; new keys in all 9 language packs.

## Acceptance criteria

- [x] A newly added photo is JPEG and at most 1600 px on its longest side
      (native and web), not upscaled, and the temporary cache copy is removed.
- [x] Exporting produces format 2 with `data.photos` entries; a backup under
      the cap includes every app photo file, including unreferenced files.
- [x] Importing on a fresh install/wiped app restores the photos and rewrites
      the transaction references to the new document directory.
- [x] A format-1 backup still imports, and the Data screen reports how many
      photos it could not restore.
- [x] A stored photo too large for the embedded URI cap is skipped without
      invalidating the backup, and the temporary export file is cleaned up
      when sharing is unavailable.
- [x] Export refuses a backup that would exceed 100 MB with a clear alert.
- [x] A malformed photo array (for example `[null]`) or malformed `data.photos`
      map is rejected as invalid format, the size cap counts UTF-8 bytes, and a
      failed import restores any overwritten photo file.
- [x] `npm run test:all` is green and the flow is checked on the web and phone.

Spec: spec/features/029-portable-photo-backups/.
