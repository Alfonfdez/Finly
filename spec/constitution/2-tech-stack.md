# Tech Stack

## Languages and tools
- **React Native** (Expo managed workflow, SDK 57) — main framework for iOS and Android.
- **TypeScript** — static typing for the codebase.
- **React Navigation** (native-stack + drawer) — screen navigation.
- **SQLite** (expo-sqlite) — local persistence on native. Versioned migrations (`PRAGMA user_version`, `SCHEMA_VERSION 5`): initial schema (`001_initial`), seed (`002_seed`), config defaults (`003_config`), recurring rules (`004_recurring`) and the transaction date index (`005_transaction_date_index`), each applied once inside a transaction.
- **Drizzle ORM** (`drizzle-orm/sqlite-proxy` over the shared `DatabaseHandle`) — repository query layer on native and web; migrations stay on `PRAGMA user_version` (no `drizzle-kit`).
  - **Migration policy:** adding a feature creates a new **additive** migration (next available number) and bumps `SCHEMA_VERSION`; existing user data is never rewritten or deleted. Schema changes must use only SQLite-safe forms (new tables; `ALTER TABLE ... ADD COLUMN` nullable or with a constant default; new indexes). Every schema surface is updated in lockstep — `schemas.ts` (Zod), `types.ts` (`z.infer`), `drizzle/schema.ts` — and the drift tests (`dbDrift`/`drizzleDrift`) plus `backup.ts` and `resetDatabase`/`clearDataKeepSettings` are updated in the same change. Feature **028-recurring-transactions** applied this policy with `004_recurring` (raising `SCHEMA_VERSION` to 4); the paged transaction lists added `005_transaction_date_index` (raising it to 5).
- **@expo/vector-icons** (Ionicons) — icon library used throughout the app.
- **react-native-svg** — custom donut chart and bar chart.
- **reanimated-color-picker** - dynamic color picker (CreateCategoryScreen).
- **expo-image-manipulator** - JPEG re-encode and 1600 px downscale for photos and portable backups (029).
- **expo-crypto** - SHA-256 hex digest for content-addressed photo file names (031).
- **React Context** — global app state (AppContext + ConfigContext).
- **react-native-reanimated** — animations and worklets.
- **react-native-gesture-handler** — gesture support (required by navigation and drawer).
- **react-native-screens** — native screen optimization.
- **react-native-safe-area-context** — safe area management.

## File structure (React Native with Expo project)

```
FinlyApp/
+-- app.json                          <- Expo config (name, version 2.3.0, package com.finly.app)
+-- App.tsx                           <- main entry: DB init + splash + providers
+-- tsconfig.json
+-- package.json
|
+-- src/
|   +-- navigation/
|   |   +-- AppNavigator.tsx          <- NavigationContainer + Drawer shell
|   |   +-- HomeStack.tsx             <- Stack.Navigator + HomeNavCapture
|   |   +-- HeaderTitle.tsx           <- stack header title with width-aware truncation
|   |   +-- CustomDrawerContent.tsx   <- drawer items/header/footer
|   |   +-- stackNavigation.ts        <- module-level stack navigation ref
|   |   +-- drawerNavigation.ts       <- drawer screen reset/navigation helpers
|   |
|   +-- screens/
|   |   +-- HomeScreen.tsx            <- home screen (dashboard)
|   |   +-- AllTransactionsScreen.tsx <- all transactions (015)
|   |   +-- TransactionsScreen.tsx    <- transactions by category (014)
|   |   +-- TransactionDetailsScreen.tsx <- transaction details (016)
|   |   +-- AddTransactionScreen.tsx  <- add expense/income
|   |   +-- ModifyTransactionScreen.tsx <- modify transaction (017)
|   |   +-- CommentsScreen.tsx        <- comments list (027)
|   |   +-- ModifyCommentScreen.tsx   <- edit/delete comment
|   |   +-- PhotosScreen.tsx          <- photo library grouped by category and transaction (030)
|   |   +-- AccountsScreen.tsx        <- account list
|   |   +-- CreateAccountScreen.tsx   <- create account
|   |   +-- ModifyAccountScreen.tsx   <- edit account
|   |   +-- CategoriesScreen.tsx      <- category list
|   |   +-- AddCategoryScreen.tsx     <- category section of the transaction form
|   |   +-- CreateCategoryScreen.tsx  <- create category
|   |   +-- ModifyCategoryScreen.tsx  <- edit category
|   |   +-- TagsScreen.tsx            <- tags list
|   |   +-- CreateTagScreen.tsx       <- create tag
|   |   +-- ModifyTagScreen.tsx       <- edit tag
|   |   +-- RecurringScreen.tsx        <- recurring rules list (028)
|   |   +-- CreateRecurringScreen.tsx  <- create a recurring rule
|   |   +-- ModifyRecurringScreen.tsx  <- edit a recurring rule
|   |   +-- settings/                 <- settings sub-screens
|   |       +-- SettingsScreen.tsx    <- settings root
|   |       +-- AppearanceScreen.tsx  <- theme, text size, icon shapes
|   |       +-- RegionalScreen.tsx    <- language, currency, calendar
|   |       +-- PersonalizationScreen.tsx <- home + add-transaction defaults, hide balances
|   |       +-- DataScreen.tsx        <- backup / restore / delete all
|   |
|   +-- components/
|   |   +-- AccountModal.tsx          <- account selection modal
|   |   +-- AccountTrigger.tsx        <- account selection trigger
|   |   +-- AmountInput.tsx           <- amount field with currency
|   |   +-- BarChart.tsx              <- horizontal stacked bar chart
|   |   +-- CalculatorModal.tsx       <- calculator popup
|   |   +-- CalendarModal.tsx         <- calendar container modal
|   |   +-- CalendarPicker.tsx        <- text-based date selector
|   |   +-- CategoryGrid.tsx (+ CategoryTile.tsx) <- 4xN category grid with corner checkbox chip / primary border in multi-select
|   |   +-- CategoryList.tsx          <- category breakdown list
|   |   +-- ColorGrid.tsx             <- color grid for categories
|   |   +-- ColorPickerModal.tsx      <- color picker modal
|   |   +-- CommentInput.tsx          <- comment input with counter
|   |   +-- DaySelector.tsx           <- day selector (Today / Yesterday / Dynamic)
|   |   +-- DonutChart.tsx            <- SVG donut chart
|   |   +-- Fab.tsx                   <- floating action button
|   |   +-- IconGrid.tsx              <- icon grid for categories
|   |   +-- PeriodTabs.tsx            <- Day / Week / Month / Year / Period tabs
|   |   +-- ProgressBar.tsx           <- thin progress track (photo backup estimate)
|   |   +-- PhotoSection.tsx          <- photo section (camera / gallery)
|   |   +-- SearchBar.tsx             <- reusable search bar
|   |   +-- SelectionCheckbox.tsx     <- standard leading checkbox glyph (optional chip glyph size)
|   |   +-- SelectionChip.tsx         <- corner checkbox chip overlaid on selectable tiles
|   |   +-- SelectAllRow.tsx          <- adaptive Select all / Deselect all row (stacks above 1.5 effective text scale)
|   |   +-- ListItemRow.tsx           <- shared row with button or checkbox accessibility semantics
|   |   +-- SortToggle.tsx            <- date / amount sort toggle
|   |   +-- TabBar.tsx                <- expense / income segmented control
|   |   +-- TagChip.tsx               <- tag chip
|   |   +-- TagSection.tsx            <- tags section
|   |   +-- TransactionForm.tsx       <- shared expense/income form container (047)
|   |   +-- RepeatSection.tsx         <- recurring-rule form section (028)
|   |   +-- transactionForm/          <- transaction form view pieces
|   |   |   +-- TransactionCoreFields.tsx  <- type tabs, amount, account trigger, category grid, day selector
|   |   |   +-- TransactionSubmitButton.tsx <- submit button with disabled/busy state
|   |   |   +-- TransactionFormModals.tsx   <- account, date, repeat-end and calculator modals
|   |   +-- repeat/                   <- recurring form controls
|   |   |   +-- RepeatNameField.tsx   <- name label, counter and input
|   |   |   +-- RepeatFrequencyChips.tsx <- frequency label and chips
|   |   |   +-- RepeatIntervalStepper.tsx <- interval label and stepper
|   |   |   +-- RepeatEndDateField.tsx <- end-date field and clear button
|   |   |   +-- RepeatScopeToggle.tsx <- future / future-and-past segmented control
|   |   +-- TransactionGroup.tsx      <- facade re-exporting transaction row + date header
|   |   +-- form/                     <- form building blocks (048)
|   |   |   +-- AmountSignButton.tsx  <- positive/negative sign toggle
|   |   |   +-- DeleteButton.tsx      <- destructive action row
|   |   |   +-- FormScrollView.tsx    <- scrollable form wrapper
|   |   |   +-- LabeledTextField.tsx  <- label + TextInput + counter
|   |   |   +-- PrimaryButton.tsx     <- primary CTA
|   |   |   +-- SectionTitle.tsx      <- form section heading
|   |   +-- photos/                   <- photo section pieces
|   |   |   +-- PhotoThumbnailGrid.tsx <- thumbnails, remove badges, add button
|   |   |   +-- PhotoSourceModal.tsx  <- camera/gallery source sheet
|   |   +-- categoryTransfer/         <- category move/delete modal pieces
|   |   |   +-- CategoryTransferBody.tsx <- reusable category/delete target list
|   |   |   +-- BulkCategoryDecisionList.tsx <- per-category decision list
|   |   |   +-- BulkCategoryPickerView.tsx <- target picker for one category
|   |   +-- calendars/                <- date pickers
|   |   |   +-- CalendarModalPickers.tsx <- per-period picker switch
|   |   |   +-- DayPicker.tsx         <- monthly day grid (year + month navigation)
|   |   |   +-- MonthGrid.tsx         <- 12-month grid
|   |   |   +-- MonthNav.tsx          <- previous/next month navigation (bounds-aware)
|   |   |   +-- PeriodPicker.tsx      <- date range selector
|   |   |   +-- WeekPicker.tsx        <- week selector
|   |   |   +-- YearGrid.tsx          <- 12-year grid
|   |   |   +-- YearNav.tsx           <- previous/next year navigation (bounds-aware)
|   |   +-- settings/                 <- settings rows and toggles
|   |       +-- SettingsRow.tsx       <- labelled row
|   |       +-- SettingsSelectRow.tsx <- selector row
|   |       +-- ToggleRow.tsx         <- switch row
|   |   +-- accounts/                  <- accounts screen pieces
|   |   +-- calculator/                <- calculator modal pieces
|   |   |   +-- CalculatorDisplay.tsx  <- expression/result display
|   |   |   +-- CalculatorKeypad.tsx   <- keypad grid + key tones
|   |   +-- categoryFilter/            <- category filter modal pieces
|   |   |   +-- CategoryFilterPresets.tsx <- one-tap preset chips
|   |   |   +-- CategoryFilterSections.tsx <- sectioned category grid
|   |   +-- categoryList/             <- home category list pieces
|   |   |   +-- CategoryListRow.tsx    <- category row with progress bar and total
|   |   |   +-- CategoryTagChips.tsx   <- tag chips with expand/collapse
|   |   +-- comments/                  <- comment input pieces
|   |   |   +-- CommentSuggestionsPanel.tsx <- suggestion list panel
|   |   +-- modal/                     <- shared modal footer pieces
|   |   |   +-- FooterButton.tsx       <- footer button with loading/aria
|   |   |   +-- ModalFooterLayouts.tsx <- single/stacked/compact/row footers
|   |   +-- tags/                      <- tag section pieces
|   |   |   +-- TagCreateModal.tsx     <- create-tag modal shell/content
|   |   |   +-- TagSectionChips.tsx    <- tag search + chips
|   |   +-- transactionList/           <- shared transaction list pieces
|   |   |   +-- TransactionListContent.tsx <- loading/empty/list/pagination
|   |   |   +-- TransactionRow.tsx      <- memoized transaction row
|   |   |   +-- TransactionDateHeader.tsx <- date section header
|   |   |   +-- formatTransactionDateHeader.ts <- pure date header formatter
|   |   |   +-- AccountsTotalHeader.tsx <- total card with amount + visibility toggle
|   |   |   +-- AccountListRow.tsx    <- account row + total separator
|   |   +-- allTransactions/          <- all-transactions screen pieces
|   |   |   +-- AllTransactionsControls.tsx <- account trigger, balance, filters, sort row
|   |   |   +-- AllTransactionsPeriod.tsx <- period tabs + calendar picker
|   |   +-- categories/               <- category screen pieces
|   |   |   +-- CategoryDeleteModals.tsx <- delete + move-target modals
|   |   +-- recurring/                <- recurring screen pieces
|   |   |   +-- RecurringControls.tsx <- account trigger, status chip, sort row
|   |   |   +-- RecurringRowInfo.tsx  <- row info column: badge, title, dates
|   |   |   +-- RecurringRowSide.tsx  <- row amount + active/paused switch
|   |   +-- transactionDetails/       <- transaction details pieces
|   |   |   +-- TransactionDetailsData.tsx <- data rows + entity badge + photo grid
|   |   |   +-- TransactionDetailsActions.tsx <- delete/edit actions + timestamps
|   |   +-- photos/                   <- photos library screen pieces
|   |       +-- PhotosHeader.tsx      <- summary, missing card and search bar
|   |       +-- PhotoSummaryCard.tsx  <- count, size, backup estimate bar, unlinked size
|   |       +-- MissingPhotosCard.tsx + MissingPhotosActions.tsx <- missing explanation + centred filter/remove buttons
|   |       +-- PhotoCategorySection.tsx + PhotoCategoryHeader.tsx <- category header and cards
|   |       +-- PhotoTransactionCard.tsx <- transaction header + photo cells
|   |       +-- PhotoCell.tsx + PhotoCellThumbnail.tsx + PhotoSharedCaption.tsx <- tile, missing placeholder, selection, shared badge/caption, size
|   |       +-- PhotoOwnersSheet.tsx + PhotoOwnerRow.tsx <- "Used in" owner list with navigation
|   |       +-- PhotosEmptyState.tsx  <- empty and no-results states
|   |       +-- PhotosScreenModals.tsx <- delete/missing confirmations + owners sheet + viewer
|   |
|   +-- context/
|   |   +-- AppContext.tsx            <- business state facade (composition + provider)
|   |   +-- useAppHomeSelection.ts    <- home selection, defaults, account reconciliation, tag filter
|   |   +-- useAppReferenceData.ts    <- reference data load/refresh + initial load
|   |   +-- useAppLifecycle.ts        <- transaction version, refresh/data-refreshing state, recurring materialization and post-load photo dedupe
|   |   +-- useAppReset.ts            <- resetAll reload/filter/version sequencing + error alert
|   |   +-- useAppFilters.ts          <- home chart aggregates for the active type
|   |   +-- useTransactionWindow.ts   <- home period/account/tag aggregate queries
|   |   +-- useRecurringMaterialization.ts <- foreground/midnight recurrence catch-up
|   |   +-- ConfigContext.tsx         <- user preferences facade (store + theme)
|   |   +-- useConfigStore.ts         <- config load/optimistic update/save queue/rollback
|   |   +-- useConfigTheme.ts         <- active palette, system appearance listener, web scrollbar style
|   |   +-- configTheme.ts            <- resolveTheme/resolveColors helpers
|   |
|   +-- database/
|   |   +-- database.ts               <- shared init: applies migrations (PRAGMA user_version, SCHEMA_VERSION 5)
|   |   +-- engine.ts                 <- native engine: opens the expo-sqlite database
|   |   +-- engine.web.ts             <- web engine: sql.js (WASM) + IndexedDB persistence
|   |   +-- sqliteWeb.ts              <- sql.js engine with autocommit + export/import
|   |   +-- storage/indexedDb.ts      <- IndexedDB persistence for the exported SQLite bytes
|   |   +-- types.ts                 <- TypeScript entity interfaces
|   |   +-- index.ts                  <- exports repositories for all platforms (single DatabaseHandle)
|   |   +-- schemas.ts                <- Zod row schemas (types derived with z.infer)
|   |   +-- seedData.ts               <- seed entities (accounts, categories, tags)
|   |   +-- configDefaults.ts         <- default config values
|   |   +-- backup.ts (public facade) + backupFormat.ts / backupValidate.ts / backupBuild.ts / backupApply.ts + backupService.ts <- backup / restore logic (format 2 embeds photos)
|   |   +-- backupPhotos.ts           <- embed stored photos on export, restore/rewrite them on import, rollback cleanup
|   |   +-- photoCleanup.ts           <- transactional reference-aware photo release + file deletion for deleted transactions/accounts/categories
|   |   +-- photoDedupe.ts            <- silent legacy duplicate merge on startup/after import via content-addressed repointing
|   |   +-- maintenance.ts            <- destructive wipes: collect every stored photo before wipe, delete after commit
|   |   +-- transactionQueue.ts       <- one queue for every explicit SQLite transaction
|   |   +-- drizzle/
|   |   |   +-- schema.ts             <- Drizzle schema over DatabaseHandle
|   |   |   +-- proxy.ts              <- sqlite-proxy adapter
|   |   |   +-- engine.ts             <- Drizzle engine
|   |   +-- migrations/
|   |   |   +-- 001_initial.ts        <- CREATE TABLE (users, accounts, categories, transactions, tags, transaction_tags, config) + indexes
|   |   |   +-- 002_seed.ts           <- default user, 2 accounts (My Wallet + Total), 31 categories
|   |   |   +-- 003_config.ts         <- config default values (table created in 001)
|   |   |   +-- 004_recurring.ts      <- recurring_rules + recurring_rule_tags; transactions.recurring_rule_id / recurrence_date + unique occurrence index
|   |   |   +-- 005_transaction_date_index.ts <- idx_transactions_date for the paged date-sorted lists
|   |   +-- repositories/
|   |       +-- accountRepo.ts        <- account CRUD + balance calculation + deleteAll()
|   |       +-- categoryRepo.ts       <- category CRUD + deleteAll()
|   |       +-- tagRepo.ts            <- tag CRUD + deleteAll()
|   |       +-- configRepo.ts         <- config persistence
|   |       +-- transactionRepo.ts (+ .reads.ts / .filters.ts / .stats.ts / .comments.ts / .writes.ts) <- transaction CRUD + queries + aggregations + deleteAll() + listWithPhotos/removePhotoUris/removePhotoRefs/replacePhotoUris
|   |       +-- recurringRepo.ts (+ .types.ts) + recurringOccurrenceRepo.ts <- recurring rule CRUD + tags + due query + occurrence queries/materialisation
|   |   +-- recurringService.ts (+ recurringQueue.ts / recurringMaterialize.ts / recurringRuleEditService.ts) <- reconciliation + rule create/edit/pause flows
|   |
|   +-- i18n/
|   |   +-- index.ts                 <- language selector + getCategoryName helper
|   |   +-- en.ts                    <- English translations
|   |   +-- es.ts                    <- Spanish translations
|   |   +-- ca.ts                    <- Catalan translations
|   |   +-- fr.ts                    <- French translations
|   |   +-- de.ts                    <- German translations
|   |   +-- pt.ts                    <- Portuguese translations
|   |   +-- it.ts                    <- Italian translations
|   |   +-- gl.ts                    <- Galician translations
|   |   +-- eu.ts                    <- Basque translations
|   |
|   +-- hooks/
|   |   +-- useFontSize.ts           <- text scaling hook
|   |   +-- useStackedLayout.ts      <- app text size x OS font scale stacked-control threshold
|   |   +-- useTransactionFilters.ts <- transaction filtering, sorting, and grouping
|   |   +-- useFocusLoad.ts          <- load-on-focus data hook
|   |   +-- useTransactionListScreen.tsx <- shared list-screen logic
|   |   +-- useTransactionForm.ts    <- transaction form facade (recurring draft, dirty, submit)
|   |   +-- useTransactionFields.ts <- field state, pending category, usage, category grid
|   |   +-- useTransactionFormStatus.ts <- form visibility, repeat preview/backlog guard, hints
|   |   +-- useTransactionFormReveal.ts <- keyboard reveal wiring for the form
|   |   +-- usePhotos.ts             <- camera / gallery photo handling
|   |   +-- useNameDuplicateCheck.ts <- debounced duplicate-name guard
|   |   +-- useBalanceVisibility.ts  <- balance show/hide
|   |   +-- useBulkDelete.ts         <- bulk delete state
|   |   +-- usePeriodNavigation.ts   <- period navigation (Week / Month / Year)
|   |   +-- useTransactionDetails.ts <- transaction details data/derivations
|   |   +-- useAccountsList.ts        <- accounts list data/filter/delete flow
|   |   +-- useAllTransactionsCategoryFilter.ts <- per-tab category filter persistence
|   |   +-- useRecurringListScreen.ts <- recurring list data/filter/toggle/delete flow
|   |   +-- useModifyCategoryForm.ts  <- category form fields/save flow
|   |   +-- useCategoryDeleteFlow.ts  <- category delete/move flow
|   |   +-- useDataScreenActions.ts   <- backup/import/reset actions
|   |   +-- useCalculator.ts          <- calculator expression state machine
|   |   +-- useCategoryFilterSelection.ts <- category filter selection/presets/sections
|   |   +-- useCommentSuggestions.ts  <- debounced comment suggestions
|   |   +-- useTagSection.ts          <- tag search/create/duplicate state
|   |   +-- useCalendarPicker.ts      <- calendar picker display text + period navigation
|   |   +-- useCalendarModalState.ts  <- calendar modal temp date/range + confirm/cancel
|   |   +-- usePhotoSection.ts        <- photo source/delete modal state
|   |   +-- useFormatBytes.ts         <- byte formatter bound to the configured decimal separator
|   |   +-- usePhotoLibrary.ts        <- photo library load/build + stale-load guard + reload
|   |   +-- usePhotoScreenInteractions.ts <- missing filter, viewer, owners sheet and photos navigation
|   |   +-- usePhotoDeleteFlow.ts     <- per-reference selected/missing photo deletion + refresh/reload
|   |   +-- useAmountInput.ts         <- amount input focus, sign toggle, validation display
|   |   +-- useBulkCategoryTransfer.ts <- bulk category move decisions + picker state
|   |
|   +-- constants/
|   |   +-- themes.ts                <- dark + light palettes (ColorPalette incl. warning)
|   |   +-- colors.ts                <- legacy palette (dark only)
|   |   +-- types.ts                 <- barrel re-exporting domainTokens / uiTokens / limits / routes
|   |   +-- domainTokens.ts          <- domain vocabularies, IconName, IDs, drafts (Period, TransactionType)
|   |   +-- uiTokens.ts              <- presentation vocabularies (badge shapes, chart types, footer layouts)
|   |   +-- limits.ts                <- MAX_* limits, counts, intervals, timings, byte/percent/backup thresholds
|   |   +-- routes.ts                <- RootStackParamList (incl. Photos) + NavigationProp
|   |   +-- accountIcons.ts          <- available account icons list
|   |   +-- languages.ts             <- language map + type (9 languages)
|   |   +-- currencies.ts            <- currency list + symbols
|   |   +-- calendar.ts              <- calendar / period helpers
|   |   +-- layout.ts                <- layout constants
|   |
|   +-- utils/
|       +-- currencyFormat.ts       <- formatCurrency / formatAmount / formatPercentage, signs + hidden marker
|       +-- dateMath.ts             <- date-only strings, day/week/period math, bounds, dayAfter
|       +-- dateFormat.ts           <- localized date and period formatting
|       +-- dbDates.ts              <- DB date/timestamp formatting, parsing and compare boundaries
|       +-- textScale.ts            <- font scaling, effective text scale / stacked-layout threshold + text fitting
|       +-- backupFileName.ts       <- local-date backup file name
|       +-- calendarBounds.ts        <- shared min/max calendar date-bound convention
|       +-- recurrence.ts            <- recurrence schedule core (advance / catch-up / status)
|       +-- recurrenceEdit.ts        <- recurrence edit anchor / preview / planEdit
|       +-- recurrenceSummary.ts     <- recurrence human-readable summary
|       +-- calculator.ts            <- calculator logic
|       +-- platform.ts              <- centralized platform checks
|       +-- language.ts              <- language re-exports + isCatalan() / isGalician() / isBasque()
|       +-- amountInput.ts           <- amount input parsing / formatting
|       +-- transactionFormDirty.ts  <- transaction baseline + rule draft dirty comparisons
|       +-- search.ts                <- accent-insensitive search helpers + SQL LIKE escaping
|       +-- photoUtils.ts            <- photo file deletion + app photo URI allowlist
|       +-- photoUri.ts              <- photo filename/data-URI helpers (legacy timestamp + content-addressed names) + importable photo check
|       +-- photoData.ts             <- JSON photo column parse/serialize
|       +-- photoStorage.ts          <- stored photo listing (photos/ + legacy root), actual URI resolution, content-addressed file names, read/write base64
|       +-- photoSave.ts             <- JPEG re-encode/downscale + SHA-256 content-addressed native storage (reuse existing file), web data URI
|       +-- photoHash.ts             <- lazy expo-crypto lowercase SHA-256 of stored base64
|       +-- photoMerge.ts            <- duplicate scan by size/SHA-256 + canonical merge preparation
|       +-- byteSize.ts              <- UTF-8/base64 byte helpers + backup and snapshot base estimates
|       +-- formatBytes.ts           <- B/KB/MB/GB formatter for photo sizes
|       +-- photoLibrary.ts          <- photo library types (owners/sharedWith), backup percent and counts
|       +-- photoLibraryBuild.ts     <- category -> transaction library build, owners, sizes/missing/unlinked/estimate
|       +-- photoLibraryView.ts      <- derived filtered photo-library view + per-reference selection keys
|       +-- photoQueries.ts          <- accent-insensitive photo search, missing URIs and visible photo references
|       +-- photoItemMeta.ts         <- photo owner titles + shared caption/selection metadata
|       +-- photoDeleteTargets.ts    <- selected-reference vs missing-URI delete target resolver
|       +-- photoSummary.ts          <- backup bar thresholds, sliver and tone
|       +-- backupIO.ts (+ .web.ts)  <- platform backup import/export (temp export cleanup, size cap)
|
+-- assets/
    +-- (icons, fonts, etc.)
```

## Design
See **`4-design-system.md`** for colors, typography, icons, and layout conventions.

## Code conventions
- English content, English code.
- Naming: camelCase for variables and functions, PascalCase for components and types.
- Mobile-first: all components designed for touch screens.
- Clean code with single-responsibility components.
- i18n: all user-facing strings go through the translation system (i18n/).
- Persistence: one SQLite engine on all platforms — expo-sqlite on native, sql.js (WASM) + IndexedDB on web — selected per platform by `engine.ts` / `engine.web.ts`.
- **String unions are named constants, never raw literals** (and never a TS `enum`):
  ```ts
  export const TRANSACTION_TYPES = { expense: 'expense', income: 'income' } as const;
  export type TransactionType = keyof typeof TRANSACTION_TYPES;
  ```
  Domain-wide vocabularies live in `constants/domainTokens.ts` (re-exported through the `constants/types.ts` barrel; UI shapes in `constants/uiTokens.ts`, limits in `constants/limits.ts`, routes in `constants/routes.ts`) (`TRANSACTION_TYPES`, `RECURRENCE_SCOPES`, `RECURRING_NAME_ERRORS`, `SORT_BY`, …); a union owned by one component is colocated with it (`PICKING_PHASE` in `calendars/PeriodPicker.tsx`, `HINT_TONES` in `components/form/FormHintSlot.tsx`, `ShareResult` in `utils/shareResult.ts`). Limits (max lengths, max counts) follow the same rule: define the constant once, consume it — never a literal at the call site.
