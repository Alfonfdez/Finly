# 031 - Content-addressed photos

Store each photo once, named by the SHA-256 of its stored bytes, so identical
photos share one file. File deletion must never remove a file another
transaction still uses. This is the storage half of dedupe; shared owner badges,
per-reference deletion UI and legacy duplicate auto-merge belong to 032.

## Requirements

1. **Content-addressed save**
   - After the existing JPEG re-encode/downscale, hash the stored base64
     (`expo-crypto` SHA-256 hex) and write `photo_<64hex>.jpg` in the document
     directory's `photos/` folder.
   - If that file already exists, reuse it (`created = false`) and never write a
     second copy. The temporary cache copy is deleted.
   - Web keeps the inline JPEG data URI (same bytes -> same string) and reports
     `created = false`.
   - Legacy `photo_<timestamp>_<counter>.<ext>` names stay valid for reads,
     Photos library, deletion, backups and wipes.
2. **Draft behavior**
   - Adding the same photo twice to one draft keeps a single occurrence.
   - Form photo state tracks created files only when the save created one:
     removing an unsaved created file deletes it immediately; reused/shared
     existing files are never deleted by the form; unmounting discards only
     unsaved created files; `finalizePhotos` clears tracking after a successful
     row write.
3. **Reference-aware deletion**
   - Deleting transactions, selected transactions or all transactions; deleting
     categories, selected categories or bulk category deletion; deleting
     accounts/selected accounts; updating a transaction or removing a photo from
     the add/edit form; and Photos library deletion must only delete app-owned
     files that no remaining transaction references.
   - The reference scan runs inside the row-mutation transaction, after the
     mutation; files are deleted only after commit, so a rollback deletes
     nothing. A shared content-addressed file stays until its last owner is
     removed.
   - Wipe (delete all data/factory reset) removes every stored app photo file -
     including orphan files and legacy root files - after the row wipe commits.
   - Backup import cleanup treats every embedded or written file as referenced.
4. **Backups**
   - `data.photos` keeps one entry per file name; both naming formats are
     importable. No backup format bump and no schema change.
5. **No UI change**
   - The Photos library still lists references as today. Shared badges,
     per-reference deletion and legacy duplicate merge are feature 032.

## Acceptance criteria

- [x] Saving the same image twice stores one file and reuses it.
- [x] Adding the same photo twice in one draft keeps one occurrence; removing
      an unsaved created file deletes it while shared/reused files stay.
- [x] Shared files survive deleting one referencing transaction/category/account
      or removing the photo from one transaction, and are deleted when the last
      reference is removed.
- [x] Legacy timestamp names still list, display, delete and import correctly.
- [x] Backups export a shared file once and import both name formats.
- [x] Delete-all and factory reset delete every stored app photo file
      (references, orphans and legacy root files) only after the wipe commits.
- [x] `npm run test:all` is green and the flows are checked on the web and phone.

Spec: spec/features/031-content-addressed-photos/.
