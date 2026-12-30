# 033 - Plan

## Responsive select-all row
- Move `TEXT_SIZE_SCALE` to `constants/typography.ts`; add
  `STACKED_LAYOUT_FONT_SCALE = 1.5`.
- `utils/textScale.ts`: `effectiveTextScale`, `isStackedTextScale`,
  `usesStackedLayout` with invalid `fontScale` falling back to 1.
- New `hooks/useStackedLayout.ts` reading `config.textSize` and
  `useWindowDimensions().fontScale`.
- `componentStyles.ts`: `STACKED_COLUMN`, `STACKED_CONTROL`.
- `SelectAllRow`: checkbox + content wrapper; stacked column with 2-line label
  when `useStackedLayout()` is true, inline row otherwise; keep disabled state
  and checkbox accessibility.

## Shared checkbox chip
- `componentStyles.ts`: `SELECTION_CHIP_SIZE`, `SELECTION_CHIP_RADIUS`,
  `SELECTION_CHIP_BORDER_WIDTH`, `TILE_CORNER_INSET`; remove unused
  `SELECTION_BADGE_SIZE` and photo-specific chip size metric.
- `SelectionCheckbox`: optional glyph `size` prop (default list-row size).
- New `SelectionChip` component (theme background/border, checkbox glyph,
  pointerEvents in style) reused by `PhotoCellThumbnail` and `CategoryTile`.
- `CategoryTile`: add `selectMode`; multi-select tiles show the corner chip on
  every tile, primary border + stronger tint when selected, neutral border when
  unselected; drop icon checkmark; checkbox role/checked state. Single-select
  behavior unchanged.
- `CategoryGrid` / `CategoryFilterSections`: pass `selectMode` instead of
  `checkmark`.

## Checkbox semantics
- `ListItemRow`: optional `accessibilityRole`; when checkbox, pass `checked`
  through `ariaStateFrom` (web `aria-checked`) and skip `ariaPressed`; default
  remains button.
- Select-mode callers pass role `checkbox` + `{ checked }`:
  `TransactionRow`, `AccountListRow` (Total stays button), Comments rows, Tags
  rows, `RecurringRowInfo`; `CategoryTile` multi-select likewise.
- `PhotoCellThumbnail` already uses checkbox role/checked state; `SelectAllRow`
  unchanged semantics.

## Test coverage
- `textScale` effective-scale/threshold tests, `useStackedLayout` hook tests.
- `SelectionChip`, `SelectionCheckbox` glyph size, `SelectAllRow` stacked vs
  inline, `ListItemRow` checkbox role, `SelectableRowRoles` for transaction/
  account/recurring rows.
- `CategoryTile`/`CategoryGrid` multi-select chip, primary border and tint;
  update `CategoryFilterModal` checked-state expectations.
- Screen selection tests assert checkbox checked states and search-in-select
  behavior; existing select-all/delete suites stay green.
