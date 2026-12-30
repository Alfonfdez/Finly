# 033 - Selection and search UX parity

Align every selectable Finly list surface with the standard bulk-selection
language: an adaptive select-all row, corner checkbox chips on grid tiles,
leading checkboxes on rows, checkbox semantics for assistive tech, and search
that stays usable while selecting.

## Requirements

1. **Select-all row**
   - Every selectable list surface (Accounts, Categories, Comments, Recurring,
     Tags, All transactions, Category transactions, Photos) renders a pinned
     **Select all / Deselect all** row above the list when select mode is active
     and there is at least one visible entity.
   - One tap selects or clears every currently visible entity (respecting
     search/filter); selecting everything manually switches the label to
     **Deselect all**.
   - The row shows the visible count on the right and stays hidden when nothing
     is visible.
   - At an effective text scale (app text size x OS font scale) above 1.5, the
     select-all row stacks the label above the count, with the label allowed to
     wrap to two lines; normal scales keep label left and count right on one
     line.
   - The existing list-content gap below the row is preserved so the first
     section never touches its bottom border.

2. **Row indicator**
   - In select mode, rows show a leading checkbox glyph (outline unselected,
     filled primary selected); no small circle overlays the entity icon.
   - Select-mode rows expose the checkbox role with checked state (and
     `aria-checked` on web); accessibility labels stay the entity name/details,
     never a fabricated "N selected" count. Non-selectable rows (e.g. the
     Total account) stay buttons.

3. **Tile indicator**
   - In multi-select category grids (Categories screen and the category filter
     modal), every tile shows a top-right checkbox chip (outline unselected,
     filled primary selected); selected tiles use the theme-primary 2 px border
     and the stronger entity tint. The old checkmark circle over the icon is
     removed in select mode.
   - Single-select category pickers keep their existing entity-colored selected
     border/tint and button semantics.
   - Photos keep the same tile language with a checkbox chip on every selectable
     tile in select mode, a 2 px primary border when selected, and the neutral
     border otherwise. Missing photo placeholders remain non-selectable.
   - Chip size/radius/border, corner inset and selected border widths come from
     named tokens/constants.

4. **Search and behaviour kept**
   - The header select toggle and inline search bar stay visible and functional
     in select mode so the filtered set can be inspected and edited.
   - Bulk delete, move/reassign, recurring pause/edit, confirmations, counts and
     selection reconciliation after filtering are unchanged.
   - No schema, backup or i18n changes (the shared select-all/count strings
     already exist in all nine languages).

## Acceptance criteria

- [x] Every selectable list surface shows a pinned Select-all row that selects/
      deselects all visible entities, reports the visible count and hides when
      nothing is visible.
- [x] At effective text scale > 1.5 the select-all row stacks its label above
      the count with a two-line label cap; normal scale stays on one line.
- [x] Select-mode rows and category/photo tiles use checkbox semantics, and
      rows/tiles keep their entity labels without a fabricated selected count.
- [x] Multi-select category tiles show a corner checkbox chip and primary
      border/stronger tint instead of the icon check circle; single-select
      category pickers are unchanged.
- [x] Photos keep the shared chip and primary selected border; missing photos
      stay unselectable.
- [x] Search filtering stays visible and functional in select mode across
      screens; existing bulk actions and tab/filter reconcile still work.
- [x] `npm run test:all` is green and the flows are checked on the web (375 px)
      and phone, including large text scale for the stacked select-all row.

Spec: spec/features/033-selection-search-ux/.
