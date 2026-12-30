# 032 - Photo sharing, per-reference deletion and automatic duplicate cleanup

Make shared photos understandable and the cleanup invisible: name the
transactions that use a shared photo, select and remove each reference
independently, merge legacy duplicate files automatically, and give the
missing-photo actions a proper card.

## Requirements

1. **Shared owners**
   - The photo library returns each photo's owner transactions (with their
     category).
   - A shared thumbnail shows a count badge plus an **"Also in <transaction>"**
     caption (or **"Also in N transactions"** for more than one other owner).
     The caption wraps inside the 64 px photo cell (up to 3 lines) so a long
     comment/category name never widens the cell or shifts the row.
   - Tapping the caption/badge opens a **"Used in"** sheet listing every owner
     (transaction title + category); each row opens that transaction's
     TransactionDetails, and the current transaction is highlighted.
2. **Per-reference selection and deletion**
   - Selection keys are `transactionId:uri`: the same photo under two
     transactions is selected independently. Select all covers the visible
     references.
   - Deleting removes only the selected references in one transaction; a file
     is deleted only when no transaction references it. The confirmation
     explains that files shared with another transaction are kept.
   - Removing a photo from the transaction form confirms with a message that
     says the photo is removed from this transaction and the file is
     permanently deleted only if no other transaction uses it.
   - *Remove missing* stays URI-level (broken references have no files).
3. **Automatic duplicate cleanup (native)**
   - There is no merge button. After the database loads and after a backup
     import, the app groups stored files by size, hashes only same-size
     candidates with SHA-256, repoints every transaction reference to the
     canonical `photo_<hash>.jpg` file (covering both legacy document-root and
     `photos/` URIs) and deletes the old copies after the commit.
   - Silent; failures are logged; web is a no-op (identical data URIs are one
     string). Background repointing keeps each transaction's `updated_at`.
4. **Missing-photo card**
   - When missing references exist, a warning card under the summary shows the
     count, a one-line explanation and two centred buttons: a **Show only
     missing / Show all photos** toggle and a **Remove missing** button. The
     buttons wrap and stack at large text; the confirm modal stays.
5. **Invariants**
   - Rows are written before files are removed (rollback deletes nothing).
   - No schema change and no backup format change; the existing Photos screen
     is reworked in place. Category/card/summary totals keep counting distinct
     photo files once.

## Acceptance criteria

- [x] A shared tile names the other transaction(s) and the "Used in" sheet
      lists and navigates to every owner; the caption wraps under the tile
      (max 3 lines) without widening the photo cell.
- [x] Removing one reference keeps the photo for the other transaction;
      removing both deletes the file; select all covers the visible references.
- [x] Legacy duplicates are cleaned automatically at startup and after import,
      with no manual action (covered by the service/repository tests).
- [x] The missing-photo card shows its explanation and two centred buttons;
      the filter toggles the list and Remove missing stays a proper button.
- [x] `npm run test:all` is green and the flows are checked on the web and
      phone.

Spec: spec/features/032-photo-sharing/.
