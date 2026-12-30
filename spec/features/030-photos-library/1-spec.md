# 030 - Photos library

Give transaction photos a home across the app: where they are, how much they
cost, how close the data is to the 100 MB backup cap, which references are
broken, and the tools to delete or clean them. Finly groups the library by
category and then by transaction.

## Requirements

1. **Entry**
   - New drawer item **Photos** (between Comments and the separator), opening a
     screen with the drawer menu and a select/search header.
2. **Summary**
   - Total photos and local size.
   - A bar with the estimated embedded-backup size vs `MAX_BACKUP_BYTES`
     (100 MB), amber at 80% and red at 95%; a 1% sliver keeps a small library
     visible. The estimate combines the backup JSON base (UTF-8 bytes) with
     the embedded photo files; on web the base already contains the base64
     data URIs. Photo payload lengths are measured without copying them.
   - A missing-photos banner that filters the list, with a *Remove missing*
     action.
   - The size of stored files that are not referenced by any transaction
     (unlinked/orphan files on native; zero on web).
3. **Content**
   - Photos grouped by **category** (icon, localized name, photo count and
     size), then by **transaction** (comment or category fallback, date/amount,
     count/size, up to 3 thumbnails with their own size).
   - Category and transaction headers use shared tokens; category header opens
     the category's transaction list, transaction header opens transaction
     details.
   - Tap a thumbnail -> fullscreen viewer.
   - Search by category or transaction comment (accent-insensitive multi-term);
     empty and no-results states.
   - The search bar stays visible and functional in select mode, so select-all
     applies to the filtered visible photos.
   - Native sizes come from the stored files; web sizes come from the inline
     data URIs.
4. **Select and delete**
   - Select mode picks individual photos (selection overlay on the thumbnails).
   - **Select all / Deselect all** applies to the currently visible photos
     (respecting search and the missing filter), with a visible count, pinned
     above the list.
   - Deleting asks for confirmation, removes the selected URIs from every
     transaction that references them in one transaction, and deletes the
     app-owned files only after the commit.
5. **Missing references**
   - Broken file references are shown with a warning placeholder and counted in
     the summary and missing banner.
   - *Remove missing* drops the broken references without touching files;
     missing references are not selectable as photos.
6. **No schema or backup format change**
   - Uses the existing transaction photo column and stored files; no DB
     migration and no backup format bump.

## Acceptance criteria

- [x] Photos opens from the drawer and lists every transaction photo grouped by
      category, with per-photo, per-group and per-transaction sizes.
- [x] The summary shows the total size, the backup estimate against 100 MB and
      the unlinked size; the bar turns amber/red at the 80%/95% thresholds.
- [x] The backup estimate includes the JSON base without copying payloads and
      uses encoded data on web; a stale library load never overwrites a newer
      one.
- [x] Missing references are counted, filterable and removable without touching
      files.
- [x] Tapping a photo opens the viewer and tapping a transaction/category
      header opens details / the category's transactions.
- [x] Select mode offers select all/deselect all for the visible photos and
      deletes the selected references + unreferenced files after confirmation.
- [x] Search by category/comment and the empty/no-results states work.
- [x] Search stays visible and functional in select mode, with select-all
      acting on the filtered visible photos.
- [x] `npm run test:all` is green and the flow is checked on the web and phone.

Spec: spec/features/030-photos-library/.
