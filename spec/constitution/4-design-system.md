# Design System

## Colors

### ColorPalette Interface
```typescript
interface ColorPalette {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  accent: string;
  green: string;
  red: string;
  border: string;
}
```

### Dark Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#0F172A` | Page background |
| `surface` | `#1E293B` | Cards, headers, elevations |
| `text` | `#E2E8F0` | Primary text |
| `textSecondary` | `#94A3B8` | Secondary text, labels |
| `primary` | `#22D3EE` | Accents, buttons, links, charts |
| `accent` | `#A78BFA` | Details, highlights, hover |
| `green` | `#34D399` | Positive values, income |
| `red` | `#F87171` | Negative values, errors, delete |
| `border` | `#334155` | Input borders, dividers |
| `switchTrackOff` | `#475569` | Off-state switch track |
| `switchThumb` | `#F8FAFC` | Switch thumb (both states) |

### Light Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#FFFFFF` | Page background |
| `surface` | `#F1F5F9` | Cards, headers, elevations |
| `text` | `#1E293B` | Primary text |
| `textSecondary` | `#64748B` | Secondary text, labels |
| `primary` | `#0891B2` | Accents, buttons, links, charts |
| `accent` | `#7C3AED` | Details, highlights, hover |
| `green` | `#059669` | Positive values, income |
| `red` | `#DC2626` | Negative values, errors, delete |
| `border` | `#E2E8F0` | Input borders, dividers |
| `switchTrackOff` | `#94A3B8` | Off-state switch track |
| `switchThumb` | `#FFFFFF` | Switch thumb (both states) |

### Usage Rules
- Always use tokens via `useConfig()` → `activeColors` (`c.background`, `c.primary`, etc.).
- Never hardcode hex values in components.
- Theme switchable from Settings (Dark / Light / System) with real-time switching.
- Every React Native `Switch` uses the shared `switchColors(c)` helper (`componentStyles.ts`): off track = `c.switchTrackOff`, on track = `c.primary`, thumb = `c.switchThumb` — so all toggles look the same in both themes.

## Typography

### Scaling System
- `useFontSize()` hook returns `fs(size)` that scales based on user preference.
- Factors: Small = x0.85, Medium = x1.0, Large = x1.15.
- All font sizes in the app must use `fs()` — never hardcoded values.
- The function rounds to the nearest integer to avoid sub-pixels.

### Font Sizes by Element

| fs(N) | Usage | Examples |
|-------|-------|----------|
| `fs(11)` | Auxiliary text, chart labels | BarChart labels, tag chips |
| `fs(12)` | Badges, metadata, secondary labels | AccountSelector balance, TransactionGroup date, error messages, summary labels |
| `fs(13)` | Period tabs, sort labels, tag chips | PeriodTabs, SortToggle, TagSection |
| `fs(14)` | **Standard** — body text, names, buttons, summary amounts | AccountSelector trigger, CategoryList, modals, HomeScreen income/expenses |
| `fs(15)` | List item names, search input | AccountScreen names, SearchBar, TypeTabs |
| `fs(16)` | Screen titles, modal titles | Modal titles, TransactionsScreen header |
| `fs(17)` | Stack navigator header titles | All `headerTitle` in AppNavigator.tsx |
| `fs(18)` | Modal totals, chart center text | DonutChart total, BarChart total, CalculatorModal display |
| `fs(20)` | Calculator display (result) | CalculatorModal result |
| `fs(22)` | Screen totals (balance, category total) | AccountsScreen total, TransactionsScreen categoryTotal |
| `fs(24)` | Large screen titles | AddTransactionScreen title |
| `fs(28)` | HomeScreen main total | HomeScreen totalText |

### Font Weights

Every `fontWeight` uses `FONT_WEIGHTS` (`src/constants/fontWeights.ts`) — never a raw string literal (guard: `tests/tooling/fontWeights.test.ts`):

| Token | Value | Usage | Examples |
|-------|-------|-------|----------|
| `FONT_WEIGHTS.regular` | `'400'` | Plain settings rows | `SettingsRow` label |
| `FONT_WEIGHTS.medium` | `'500'` | Normal body text, item names | AccountSelector modal names, CategoryList |
| `FONT_WEIGHTS.semibold` | `'600'` | **Most used** — names, buttons, trigger text, headers | AccountSelector trigger, SortToggle, TypeTabs, headerTitle |
| `FONT_WEIGHTS.bold` | `'700'` | Monetary totals, modal titles, active labels, HomeScreen total | Modal titles, categoryTotal, DayPicker selected, HomeScreen totalText |

### Line Heights & Letter Spacing

`LINE_HEIGHTS` and `LETTER_SPACING` (`src/constants/typography.ts`) — never a raw number (guard: `tests/tooling/geometryTokens.test.ts`):

| Token | Value | Usage |
|-------|-------|-------|
| `LINE_HEIGHTS.compact` | 18 | Dense note / explanation text (`BulkCategoryTransferModal`) |
| `LINE_HEIGHTS.body` | 20 | Body copy and confirmation text (`ConfirmationModal`, `AppearanceScreen`) |
| `LINE_HEIGHTS.title` | 24 | Drawer item labels (`AppNavigator`) |
| `LETTER_SPACING.section` | 1 | Uppercase settings section headers (`settingsStyles`) |

### Currency Format Conventions
- All totals and balances show a `+` (positive) or `-` (negative) prefix.
- Color: green (`c.green`) for positive, red (`c.red`) for negative.
- Format: `formatCurrency()` with max 2 decimals.
- Exception: individual transaction amounts use type (`income` -> `+`, `expense` -> `-`) instead of the value sign.

### Account Name Conventions
- **HomeScreen header:** `fs(14)`, `'600'`, color `textSecondary`, circular icon 24x24 + chevron-down.
- **AccountSelector trigger:** `fs(14)`, `'600'`, color `text`, circular icon 28x28 + chevron-down.
- **AccountScreen list:** `fs(15)`, `'600'`, color `text`, circular icon 44x44.

## Icons
- **Library:** `@expo/vector-icons` (Ionicons)
- **Usage:** `Ionicons` used throughout the app.
- **Category icons:** defined in `components/IconGrid.tsx` (`CATEGORY_ICONS`).
- **Account icons:** defined in `constants/accountIcons.ts` (`ACCOUNT_ICONS`).

### Close / clear affordances
Three distinct patterns — never mix them:
- **Inline clear** (clearing a value in a field/input): shared `ClearButton` (`components/ClearButton.tsx`) — `close-circle`, size `CLEAR_ICON_SIZE` (20), `textSecondary`. It always occupies the same 20×20 box (pass `visible={false}` to reserve the space when empty), so a field's width never changes when the value appears or clears.
- **Modal / overlay close** (dismissing a modal header): shared `HeaderCloseButton` (`components/HeaderCloseButton.tsx`) — line `close`, size `MODAL_CLOSE_ICON_SIZE` (24), `text`, with a comfortable hit target.
- **Remove-item badge** (destructive, e.g. removing a photo): a line `close` on a `red` circular badge — see `PhotoSection`.
- Variants: the full-bleed photo viewer uses a white `close` (28) on its always-dark overlay (`PhotoViewer`); `SelectToggleButton`'s `close-outline` is a select-mode toggle, not a clear.

## Layout & Spacing
- **Spacing scale:** `SPACING` (`src/constants/spacing.ts`) mirrors Listly's vocabulary — `xxs 2`, `xs 4`, `xsMid 6`, `sm 8`, `smMid 10`, `md 12`, `mdMid 14`, `lg 16`, `xl 20`, `xxl 24`, `xxxl 32`. Every `padding*`, `margin*`, `gap`, `rowGap` and `columnGap` uses a token, never a raw number (guard: `tests/tooling/spacingTokens.test.ts`). Layout insets that are not shared tokens (e.g. `112` scroll content bottom) stay literal on purpose.
- **Screen padding:** `paddingHorizontal: SPACING.lg` (16)
- **Section spacing:** `marginTop: SPACING.lg` (16) between sections
- **Corner radius:** `THIN_BORDER_RADIUS` (2, progress bars and flag glyphs), `SMALL_BORDER_RADIUS` (4, day-range highlight), `CONTROL_BORDER_RADIUS` (8, small controls and badges), `BUTTON_BORDER_RADIUS` (10, inputs/buttons), `CARD_BORDER_RADIUS` (12, cards), `CHIP_BORDER_RADIUS` / `MODAL_BORDER_RADIUS` (16), `LARGE_BORDER_RADIUS` (20, splash logo), `PILL_RADIUS` (999, pills and circles — every square circle uses it). `DAY_CELL_RADIUS` (20) lives in `constants/calendar.ts`. Every `borderRadius` uses a token, never a raw number (guard: `tests/tooling/visualTokens.test.ts`).
- **Geometry sizes:** shared tokens live in `constants/layout.ts` (`FAB_SIZE` 56, `FAB_BOTTOM_OFFSET` 56, `DRAWER_WIDTH` 260, `SPLASH_LOGO_SIZE` 80, `LIST_MODAL_MAX_HEIGHT` 300, `CHIP_TEXT_MAX_WIDTH` 160, `CHIP_TEXT_COMPACT_MAX_WIDTH` 120, `HAIRLINE_THICKNESS` 1, `Z_INDEX_RAISED` 1) and `componentStyles.ts` (`SMALL_CONTROL_SIZE` 36, `DETAIL_PHOTO_SIZE` 48, `PHOTO_TILE_SIZE` 80, `PHOTO_REMOVE_BADGE_SIZE` 22, `SELECTION_BADGE_SIZE` 18, `COUNT_BADGE_MIN_SIZE` 16, `LEGEND_DOT_SIZE` 10). One-off geometry stays a local named constant in the owning file (e.g. `KEY_WIDTH`/`KEY_HEIGHT` in `CalculatorModal`, `HEADER_MIN_HEIGHT` in the modal headers, `STEPPER_VALUE_MIN_WIDTH` in `RepeatSection`). Every numeric `width`/`height`/`min*`/`max*` uses a token or a local named constant — never a raw number; `0` is allowed for layout resets (`minWidth: 0`). Guard: `tests/tooling/geometryTokens.test.ts`.
- **Offsets:** `top`/`right`/`bottom`/`left` use `SPACING` tokens (including negative overlaps such as `-SPACING.xsMid`), layout tokens (`FAB_BOTTOM_OFFSET`) or a local named constant (`CLOSE_TOP_OFFSET` in `PhotoViewer`); `0` stays literal.
- **Alpha tints:** `ALPHA_*` (`src/constants/alpha.ts`) are the percentage steps passed as the second argument to `withAlpha` and to `IconBadge`'s `backgroundAlpha` / `badgeAlpha` props — never a raw number: `ALPHA_FAINT` 8, `ALPHA_SUBTLE` 10, `ALPHA_CHIP` 13, `ALPHA_SOFT` 14, `ALPHA_SELECTED` 15, `ALPHA_RANGE` 16, `ALPHA_BADGE` 19, `ALPHA_HIGHLIGHT` 20, `ALPHA_STRONG` 25, `ALPHA_BORDER` 30, `ALPHA_DISABLED` 38, `ALPHA_HOVER` 50, `ALPHA_SPECIAL` 80.
- **Border widths:** `BORDER_WIDTH` (`none` 0, `hairline` 1, `thin` 1.5, `thick` 2, `heavy` 3) on `borderWidth` and its side variants — never a raw number.
- **Hit slop:** `HIT_SLOP` (8), `HIT_SLOP_MEDIUM` (10), `HIT_SLOP_LARGE` (12) from `componentStyles.ts`.
- **Opacity:** `PRESSED_OPACITY` (0.7), `DISABLED_CONTROL_OPACITY` (0.5) and `MUTED_OPACITY` (0.4, unavailable sign/calculator buttons).
- **Shadows and overlays:** `OVERLAY_BG` (modal scrim), `VIEWER_BG` (photo viewer), `MODAL_SHADOW_COLOR` / `MODAL_WEB_SHADOW` / `MODAL_ELEVATION`, and `FAB_SHADOW_COLOR` / `FAB_WEB_SHADOW` / `FAB_ELEVATION` / `FAB_SHADOW_OFFSET` / `FAB_SHADOW_OPACITY` / `FAB_SHADOW_RADIUS`; `Fab` and `ModalShell` read them from `componentStyles.ts`.
- **Flag palette:** `flagColors` (`src/constants/flagColors.ts`) holds every colour of the language flags drawn in `RegionalScreen`; no `#hex` or `rgba()` literal lives outside the palettes, token files and seed data.
- **Grid gap:** `SPACING.md` (12) for icon/color grids
- **Horizontal chip/filter rows** (e.g., `TagFilterBar`, the transaction controls row) scroll horizontally when they don't fit; on web show the scrollbar (`showsHorizontalScrollIndicator={isWeb}` + a web-only content `paddingBottom`) so overflow stays reachable with a mouse — see `spec/constitution/7-platform-differences.md`.

## Buttons
- **Full-width action buttons** (Save / Delete / Edit on screens): `paddingVertical: SPACING.mdMid` (14), `borderRadius: BUTTON_BORDER_RADIUS` (10), `fontWeight: FONT_WEIGHTS.semibold`, `fontSize: fs(15)`; outlined variants add `borderWidth: BORDER_WIDTH.hairline`.
- Use the shared components `components/form/PrimaryButton.tsx` (filled) and `components/form/DeleteButton.tsx` (outlined, red) — never override their `borderRadius`/`paddingVertical` per screen, so a Save and a Delete next to each other always match.
- **Compact buttons** (modal footers, calendar/period pickers) are a separate, smaller variant (`paddingVertical` ~`SPACING.smMid`–`SPACING.md`, radius 8–10).

## Header
- All stack navigator header titles are centered (`headerTitleAlign: 'center'` in `screenOptions`).
- Custom `headerTitle` renderers use an icon + text row.

## No External UI Library
- Styles using React Native's `StyleSheet.create()`.
- No Tailwind, no NativeBase, no React Native Paper.
