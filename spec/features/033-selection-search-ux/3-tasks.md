# 033 - Tasks

- [x] Text-scale helpers (`effectiveTextScale`, `isStackedTextScale`,
      `usesStackedLayout`) and `useStackedLayout` hook.
- [x] Adaptive `SelectAllRow` with stacked label/count above 1.5 effective
      scale and two-line label cap.
- [x] Shared `SelectionChip` + chip/corner tokens; reuse in photo and category
      tiles.
- [x] Multi-select `CategoryTile` chip + primary border/tint; single-select
      unchanged.
- [x] Checkbox role/checked semantics for selectable rows and tiles.
- [x] Tests (textScale, useStackedLayout, SelectAllRow, SelectionChip,
      SelectionCheckbox, ListItemRow, SelectableRowRoles, CategoryTile,
      CategoryGrid, CategoryFilterModal, screen assertions).
- [x] Web 375 px check across all selection surfaces, including search in
      select mode and accessible roles.
- [x] Phone check across all selection surfaces and stacked select-all row at
      large text scale; regression flows and logcat clean.
- [x] Spec 033, roadmap, tech-stack, changelog, CRLF normalization.
