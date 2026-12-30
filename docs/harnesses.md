# Finly — Testing & Verification Harnesses

This document describes the harnesses that guarantee the code generated in this project is
correct, tested, and aligned with its specs. It is the single reference for how Finly is
verified, and it is updated as new harnesses land (each phase).

## How to run

All commands run from the `FinlyApp/` directory.

| Harness | Command |
|---------|---------|
| Everything (typecheck + lint + tests) | `npm run test:all` |
| Unit tests (pure-logic + component) | `npm run test` (`npx vitest run`) |
| Component tests | `npx vitest run tests/component/` |
| Dual-storage contract suite | `npx vitest run tests/database/` |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Web E2E (spec criteria) | `npx expo start --web` then run the `verification-loop` skill (Playwright, 375px viewport) |
| Release screenshots | `npm run screenshots` (starts/stops Expo web; see `docs/screenshots.md`) |
| Mobile E2E (Maestro flows) | boot the emulator (`emulator -avd finly_test`), `adb reverse tcp:8081 tcp:8081`, `npx expo start`, then `maestro test .maestro/<flow>.yaml` |

### Windows / PowerShell notes (host is win32, PowerShell 5.1)

- **No ripgrep in the shell** — use the grep/glob/read tools for searching; do not rely on `rg` in a terminal command.
- **Start the web dev server** (background, from `FinlyApp/`):
  ```powershell
  Start-Process cmd.exe -ArgumentList '/c','cd /d C:\path\to\FinlyApp && npx expo start --web --port 8081' -WindowStyle Hidden
  ```
  then poll `http://localhost:8081` with `Invoke-WebRequest` until it returns HTTP 200 (Metro bundling can be slow on first paint). Optionally save the PID to `C:\Users\<user>\AppData\Local\Temp\opencode\finly-expo.pid` for cleanup.
- **Stop the dev server** — always when done:
  ```powershell
  Get-NetTCPConnection -LocalPort 8081 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
  ```
  and remove the PID file if one was written. Confirm the port is free afterwards. Never leave port 8081 occupied between verifications.

### Current suite baseline

Verified 2026-12-30: **232 test files / 1878 tests** (`npm run test:all`, vitest; three projects, ~11-13 s full suite). The count only grows as tests are added - a drop in the baseline is a regression signal. Update this line after any session that adds or removes tests.

Dependency baseline (2026-10-29): `npx expo install --check` reports all dependencies up to date, `npx expo-doctor` passes 21/21 checks, and `npm audit` reports 8 remaining issues (5 low, 3 high), all in Expo CLI/tooling transitive dependencies. The direct high/critical issues in `zod`, `sharp`, `vitest`, `eslint-plugin-boundaries` and `happy-dom` were fixed.

Native E2E baseline (2026-09-09, SDK 57 + v2.0.0 release package): the then-current 10 Maestro flows PASS on the `finly_test` emulator against `com.finly.app` after `expo prebuild` + `assembleDebug`. The suite now has 20 flows + 7 helpers; see the current inventory under Mobile mode.

## Verification loop (what "done" means)

After every code change, the agent runs:

```bash
cd FinlyApp
npm run test:all
```

`test:all` = `npm run typecheck && npm run lint && npm run test`. A change is only "done"
when all three stages pass. For spec features, the `verification-loop` skill then checks the
acceptance criteria in a real browser.

## Harness stack

| Harness | Tooling | Status | Covers |
|---------|---------|--------|--------|
| Pure-logic unit tests | Vitest (unit project, Node) | ✅ Implemented (Phase A) | Calculator, formatters, amount input, category sorting, tag maps, color utils, DB query builders |
| Component unit tests | Vitest + vitest-native + RNTL 14 (app project, Node) | ✅ Implemented (Phase D) | Presentational components + context/hooks/screens suites with ConfigContext stubbed |
| Type-checking | `tsc --noEmit` (strict) | ✅ Implemented | Whole codebase types, `verbatimModuleSyntax` enforced |
| Linting | `expo lint . --max-warnings 0` (eslint-config-expo + `@stylistic` + `eslint-plugin-boundaries`) | ✅ Implemented | Code style, unused imports, React hooks rules, module boundaries; **0 warnings** enforced |
| Deprecated API guard | type-aware `@typescript-eslint/no-deprecated` + `no-restricted-syntax` | ✅ Implemented | API deprecations (e.g. Vitest `toThrowError`, React Navigation's object-form `navigate`) and the `pointerEvents` JSX prop fail the gate |
| Module-boundary linting | `eslint-plugin-boundaries` | ✅ Implemented (Phase E) | `src/` layer DAG — inverted/cyclic imports are lint errors |
| Schema layer + validation | Zod 4 (`src/database/schemas.ts`) | ✅ Implemented (Phase F) | Row types derived via `z.infer`; read-path validation in native + web backends; schema-vs-migration drift test |
| Dual-storage contract suite | Vitest + sql.js (real SQLite in Node) | ✅ Implemented (Phase B) | One shared SQLite engine (native parity via expo-sqlite mock + web via sql.js/IndexedDB), repo contract + DB drift vs types |
| Backup round-trip | Vitest + sql.js (`tests/database/backup.test.ts`) | ✅ Implemented (025) | Snapshot build/parse/apply round-trips (photos + tag links), empty-DB export, invalid / FK / newer-version rejection with rollback, facade round-trip |
| UI / E2E verification | Playwright MCP + `verification-loop` skill | ✅ Implemented (Phase C) | Spec acceptance criteria in a live Expo web app |
| Release screenshots | Playwright Core + installed Chrome | ✅ Implemented | 30-screen `v3.4` README set from the committed fixture (375×812, fixed clock, empty + populated states, manifest order enforced) |
| CI pipeline | GitHub Actions (`.github/workflows/ci.yml`) | ✅ Implemented | `npm run test:all` on every PR to `develop`/`main` and push to those branches |
| SDD alignment | `spec/` + changelog + test mapping | ✅ In use | Every feature spec maps to tests + changelog entries |

No harness is currently deferred: Drizzle ORM landed as the repository query layer (`drizzle-orm/sqlite-proxy` over `DatabaseHandle`).

## Phase A — Pure-logic unit tests (implemented)

Runner: **Vitest projects** (`unit`: Node, `app`: Node + `vitest-native`, `web`: happy-dom for `tests/utils/*.web.test.ts`; tests under `FinlyApp/tests/`).

Pure modules run in the plain Node `unit` project (`react-native` is aliased to a tiny Node stand-in for the transitive `Platform` / `Alert` imports).
Regression seeds come from real bugs previously fixed in this project.

### Vitest projects

| Project | Environment | Tests | Setup |
|---------|-------------|-------|-------|
| `unit` | Node | `constants`, `database`, `i18n`, `tooling`, `utils` (except `*.web.test.ts`) | none; aliases `react-native` to `tests/mocks/react-native-node.ts` |
| `app` | Node | `component`, `context`, `hooks`, `navigation`, `screens` | `vitest-native` native engine + `configStub.ts` |
| `web` | happy-dom | `utils/*.web.test.ts` | none |

`npm test` runs all three (`npm run test:unit` / `test:app` / `test:web` run one). Every project pins `pool: 'forks'`: `vitest-native` defaults to `threads`, and Node 24 + Vite 8/rolldown worker threads can segfault under V8 GC in CI. `vitest.config.mts` is the root orchestrator; its `onConsoleLog` filter hides React Native's import-time deprecation warnings.

| Test file | Module under test |
|-----------|-------------------|
| `tests/utils/calculator.test.ts` | `src/utils/calculator.ts` — precedence, decimals, comma separator, `MAX_VALUE`, division by zero, invalid operator sequences |
| `tests/utils/currencyFormat.test.ts` | `src/utils/currencyFormat.ts` - `formatCurrency` (2-decimal rounding / float artifacts), signed currency, `formatAmount`, percentage, hidden marker |
| `tests/utils/dateMath.test.ts` | `src/utils/dateMath.ts` - date-only strings, day/week/period ranges, month lengths, bounds, `dayAfter`, `isEndAfterStart` |
| `tests/utils/dateFormat.test.ts` | `src/utils/dateFormat.ts` - localized long/short dates, month names, week ranges and period labels |
| `tests/utils/textScale.test.ts` | `src/utils/textScale.ts` - `fitFontSize` and font scaling factors |
| `tests/utils/backupFileName.test.ts` | `src/utils/backupFileName.ts` - local-date backup file name (timezone-safe) |
| `tests/utils/transactionFormDirty.test.ts` | `src/utils/transactionFormDirty.ts` - transaction baseline normalization, dirty comparisons, rule draft change checks |
| `tests/utils/amountInput.test.ts` | `src/utils/amountInput.ts` — 9-integer / 2-decimal rules, separator normalization, display formatting, signed parsing |
| `tests/utils/categoryUtils.test.ts` | `src/utils/categoryUtils.ts` — `Others`/`Other` forced last, alphabetical order, no input mutation |
| `tests/utils/transactionTags.test.ts` | `src/utils/transactionTags.ts` — tag grouping by transaction |
| `tests/utils/color.test.ts` | `src/utils/color.ts` — `withAlpha` clamping and rounding |
| `tests/database/helpers.test.ts` | `src/database/helpers.ts` — `isTotalAccount`, `buildUpdateQuery`, `buildNameExistsQuery` |
| `tests/utils/badgeShape.test.ts` | `src/utils/badgeShape.ts` — `BADGE_SHAPES`-derived shape resolution/color lookup |
| `tests/utils/tagFilter.test.ts` | `src/utils/tagFilter.ts` — tags-by-query filtering |
| `tests/utils/language.test.ts` | `src/utils/language.ts` — `Language` checks, `isSpanish`/`isEnglish`/`isCatalan`/`isLanguage` |
| `tests/utils/platform.test.ts` | `src/utils/platform.ts` — `isWeb`/`isNative`/`isIOS`/`isAndroid` gates |
| `tests/utils/formHints.test.ts` | `src/utils/formHints.ts` — comment/description hint selection |
| `tests/utils/errors.test.ts` | `src/utils/errors.ts` — `showErrorAlert` + `runWithErrorAlert` |
| `tests/utils/pendingCategory.test.ts` | `src/utils/pendingCategory.ts` — pending-category consume/clear |
| `tests/utils/recurrence.test.ts` | `src/utils/recurrence.ts` - recurrence advancement (daily/weekly/monthly/yearly + interval), month-end/Feb-29 clamping, catch-up list, end-date and cap, status, day pattern and probing |
| `tests/utils/recurrenceEdit.test.ts` | `src/utils/recurrenceEdit.ts` - `resolveEditAnchor` / `recurrencePreview` / `planEdit` / skip windows (Future only vs Future + past, today-generated skip, ended-cursor guard, paused rule, backlog limit) |
| `tests/utils/calendarBounds.test.ts` | `src/utils/calendarBounds.ts` — `resolveDateBounds` convention (undefined max → today, null → unbounded, Date → clamp) |

## Phase B — Unified SQLite engine + contract suite (implemented)

Finly stores data in **SQLite on both platforms** through one shared engine: `expo-sqlite`
on native and a **sql.js (WASM)** engine on web persisted to **IndexedDB** (the same DB bytes
are reloaded on each launch). Both expose the same `DatabaseHandle` interface
(`src/database/types.ts`), so `src/database/` holds one set of migrations and repositories
used identically on every platform. The harness guarantees that parity:

- One shared scenario suite (CRUD, `existsByName` + `excludeId`, balances/total-account,
  `reassignAndDelete`, `totalByPeriod`, breakdowns, tag cascade, config defaults, category
  usage counts) executed against the real repos over the shared sql.js engine, asserting
  exact values **and order**.
- **Engine tests**: `sqliteWebEngine.test.ts` asserts the sql.js engine's own semantics —
  `lastInsertRowId`/`changes`, persist-on-commit + reload restore, one persist per committed
  transaction (not per statement), never persisting uncommitted state, and a full schema
  boot with the expected seed counts.
- **Native parity**: the same engine backs the `expo-sqlite` mock (`sqliteMock.ts`), so the
  native repos run against real SQLite semantics in Node (WASM) without a device.
- **Limits of the Node suite**: it runs the shared sql.js engine behind an `expo-sqlite` mock, so it proves the SQL/zod/repository contract, not the native driver itself. The real native engine is exercised on a device by the release APK + the Maestro flows (see Phase C); the drawer navigation is likewise covered by `flow-smoke` (there is no AppNavigator unit test).
- **DB drift test**: after running migrations on sql.js, `PRAGMA table_info` must match
  `src/database/types.ts`; seed row counts must match the seed data, `user_version` must be
  4, config rows must equal `DB_KEY_MAP`, and re-init must be idempotent. This catches a
  column added to a migration that the types forgot.

Test files (under `FinlyApp/tests/database/`):

| Test file | What it verifies |
|-----------|------------------|
| `contractSuite.ts` + `contractTypes.ts` | The shared scenario suite run against a `ContractBackend` (repos over the shared engine) |
| `sqliteContract.test.ts` | The repos (`account/category/tag/transaction/config`) over the sql.js engine pass the suite |
| `sqliteMock.ts` | `expo-sqlite` → shared sql.js engine adapter (`openDatabaseSync` backed by `SqlJsDatabase`) |
| `sqliteWebEngine.test.ts` | Engine semantics: results, persistence, transactions, schema boot + seed counts, persist-failure rejection and queue recovery |
| `indexedDbStorage.test.ts` | IndexedDB storage round-trip, fail-closed reads and corrupt-value rejection |
| `initRetry.test.ts` | Failed database open/init is retried instead of cached |
| `configMetadata.test.ts` | Every config key has metadata, DB keys are unique/valid, and array keys derive from the codec |
| `wipe.test.ts` | Shared FK-safe wipe order and keep-config/keep-users flags |
| `dbDrift.test.ts` | Schema drift: 9 tables' `PRAGMA table_info` vs declared columns, every `types.ts` field covered by a migration column, `user_version` 5 + `idx_transactions_date`, seed counts (1 user / 2 accounts / 31 categories / 0 transactions / 0 recurring rules), config rows == `DB_KEY_MAP`, init idempotence |
| `recurringRepo.test.ts` | `recurringRepo` + `recurringOccurrenceRepo` over sql.js: rule CRUD + tags, `listDue`, occurrence insert + unique-index idempotency, bulk past update, delete keeps generated transactions |
| `recurringService.test.ts` | `materializeDueRecurring` (recurringMaterialize) + `saveRecurringRuleEdit` (recurringRuleEditService) + `resumeRecurringRule`: back-fill/idempotency/paused/end-date, edit scenarios (fresh-rule re-anchor, denser schedule taking effect today, skip recording/recovery), and atomic resume rollback |
| `recurringService.preview.test.ts` | Summary ↔ save invariant: for create/edit scenarios the transactions the save creates equal the `recurrencePreview` the form shows |

Run the suite alone with `npx vitest run tests/database/` (or all harnesses with `npm run
test:all`).

**Drift found and fixed by the contract suite** — native name sorts were binary
(`ORDER BY name`) while web used `localeCompare` (case-insensitive), so `alpha` sorted after
`Beta` on native. Standardized native to case-insensitive collation:
`accountRepo.list` and `categoryRepo.list` → `ORDER BY name COLLATE NOCASE`,
`transactionRepo.searchComments` → `ORDER BY description COLLATE NOCASE`, and
`transactionRepo.getCategoryUsageCounts` → `ORDER BY count DESC, c.name COLLATE NOCASE ASC`.
A mixed-case ordering test in the suite guards this.

## Phase C — Codified loop + E2E (implemented)

Spec acceptance criteria are checked in the **real Expo web app** via the **Playwright MCP**
server and the **`verification-loop`** skill, instead of by reading code.

- `opencode.jsonc` runs the Playwright MCP pinned to `@playwright/mcp@0.0.78` in headless
  system **Chrome** (`--browser chrome`, no browser download) and adds a bash permission
  allowlist for the loop's commands (`npm run test:all`, `npx vitest *`, `npx expo start*`).
- `AGENTS.md` documents that "verified" means `npm run test:all` green and that changes to
  `src/utils/` / `src/database/` logic must include or update tests.
- `verification-loop` skill: runs `test:all`, boots `npx expo start --web` on port 8081,
  opens the app in a fresh browser context (cleared IndexedDB, since web persists there
  through sql.js WASM), and checks each spec's acceptance criteria by real interaction — viewport 375px
  for mobile/responsive criteria, 3-attempt cap per criterion, dev server terminated when
  done. Native-only criteria (camera capture) are reported as not checkable on web, never
  marked done. Since feature 024, web photo *gallery* picking IS checkable on web (file
  picker → base64 data URI persisted via sql.js/IndexedDB); only camera capture remains
  native-only.
- Config changes to `opencode.jsonc` (MCP server, permissions) require restarting opencode
  — config is loaded once at startup.

### Pilot results (2026-08-03)

First two features verified end-to-end through the loop: **022-total-account** (15 criteria)
and **008-categories-screen** (12 criteria). All 27 criteria PASS; 25/27 on the first pass,
2 spec deviations found, fixed, re-verified and documented in `docs/changelog.md`:

- **022 c10**: the Total account name field is shown **disabled/read-only** (grayed out,
  i18n `Total`) instead of hidden — `AccountForm` gained a `nameDisabled` prop and
  `ModifyAccountScreen` passes `showNameField + nameDisabled={isTotal}`.
- **008 c7**: Create is the spec's **dashed "+ Create" tile** in the last grid position
  (`CategoryGrid` `showAddMore` + `addMoreLabel`), replacing the floating `Fab "+"`.

Both features kept `npm run test:all` green (138 tests / 10 files) after each fix. Full
per-criterion evidence is in the changelog entry.

### Mobile mode — Maestro on Android emulator (2026-08-05)

- Keep the emulator at the normal system font scale (`adb shell settings put system font_scale 1.0`) for standard verification. Large-font checks are explicit one-off tests; reset the scale and relaunch the app afterwards.

Native-only criteria (camera capture, native pickers) cannot be checked
on web, so Finly added a **Maestro** harness for the Android emulator:

- Flows live in `FinlyApp/.maestro/` (`flow-smoke`, `flow-004-add-transaction`,
  `flow-007-amount-calculator`, `flow-008-categories`, `flow-015-all-transactions`,
  `flow-016-transaction-details`, `flow-017-modify-transaction`,
  `flow-021-category-filter`, `flow-022-total-account`, `flow-023-photo-attachment`,
  `flow-028-recurring`, `flow-028-recurring-dirty-form`, `flow-028-recurring-hints`,
  `flow-030-all-transactions-pagination`, `flow-031-search-accents`,
  `flow-032-language-relabel`, `flow-033-account-filter-prune`,
  `flow-034-period-arrows`, `flow-035-huge-amount`, `flow-forms-standard`, `flow-debug`)
  plus `helpers/`
  (`state-reset.yaml`, `open-drawer.yaml`, `dismiss-dev-menu.yaml`, `create-daily-rule.yaml`,
  `import-backup.yaml`, `import-fixture.yaml`, `fixture-english.yaml`).
- The app is verified on the **dev-client debug build** (`com.finly.app`, built
  with `npx expo run:android`), not Expo Go — the dev-client does not register the
  `exp://` scheme, so every flow starts with `helpers/state-reset.yaml`
  (`launchApp` + `clearState`) to reset the SQLite DB to the seeded state, then drives the
  activity directly over the `adb reverse tcp:8081 tcp:8081` tunnel to Metro.
- `flow-023` covers PhotoSection visibility, the source modal (Take photo / Add from
  gallery), and the Settings → Personalization "Photo" toggle at the modal/UI level.
  Camera capture and gallery picking open system UIs Maestro cannot drive reliably on an
  emulator, so the full capture path is reported "not automatable on emulator".
- The original ten flows PASS on the emulator (2026-08-05 for smoke/022/008/023,
  2026-08-06 for flow-015-all-transactions and flow-021-category-filter,
  2026-08-07 for flow-004-add-transaction, flow-007-amount-calculator,
  flow-016-transaction-details and flow-017-modify-transaction).
- `flow-015-all-transactions` covers 015's drawer entry, hamburger (Open menu) + title,
  type and period tabs, the "N categories" pill, empty state, account modal, FAB to Add
  Transaction, and the return-to-Home path via the drawer. The old stats-icon entry path
  and the back-arrow header were removed when 015 became drawer-only (see 2026-09-08/09
  entries below). `flow-021-category-filter` covers the
  full-screen modal (header + Close X, All chip, category grid, multi-select Apply
  count, Close without applying) and the type='expense' variant.
- Android note found while writing the 021 flow: on a freshly-opened `Modal` the first
  tap inside its `ScrollView` was swallowed, and the search field's `autoFocus` keyboard
  covered the Apply footer (pruning it from the accessibility tree). Fixed in the app:
  the modal ScrollView sets `keyboardShouldPersistTaps="handled"` and `SearchBar`'s
  `autoFocus` is now a prop defaulting to `false` (the modal search no longer
  auto-focuses; `AddCategoryScreen` passes it explicitly).

### 2.3.0 release flows — pagination / search / language / filters / period (2026-12-07)

Native coverage for what changed between 2.2.1 and 2.3.0, all PASS on the Galaxy S24
Ultra (Android 17) against a local release APK:

- `flow-030-all-transactions-pagination` — imports the legacy fixture (53 rows,
  schema 3 → 5), scopes the list to Total and checks the paging: `Select all` shows
  `50 items` before the second page and `53 items` after scrolling, the oldest row
  (`+2.225,00`) is only reachable through pagination, and the aggregate (`+13.972,50`)
  never changes while more rows load.
- `flow-031-search-accents` — Spanish fixture: `nomina` and `alimentacion` match
  Nómina / Alimentación (accents ignored against the localised names), `zzzz` shows
  "No se encontraron resultados", and closing the search restores the list.
- `flow-032-language-relabel` — English → Spanish → English from Regional: the screen
  titles, drawer entries and list chrome relabel without restarting the app.
- `flow-033-account-filter-prune` — filters the list by Credit Card and deletes the
  account from Accounts: the filter falls back to the default account, the deleted
  account disappears from the picker and the aggregate moves to `14.832,50`.
- `flow-034-period-arrows` — Year tab: no jump control on the current period, it
  appears two periods back and returns to the current one; the year grid pages in
  both directions with Previous/Next years.
- `flow-035-huge-amount` — imports `.maestro/fixtures/huge-amount.json` (schema 5,
  one 13-digit expense) and walks Home, Accounts, All transactions and the details
  screen: the amount keeps a fixed size, a value wider than the row slot moves to
  its own line, and the labels next to it keep their text.
  The typed input caps at `999.999.999,99`, so the import is the only way to reach
  that range.

Notes found while writing them:
- The fixture flows need the file on the device:
  `adb push FinlyApp/scripts/upgrade/fixture-2.1.0.json /sdcard/Download/` (legacy
  fixture) and `adb push FinlyApp/.maestro/fixtures/huge-amount.json /sdcard/Download/`.
  `helpers/import-backup.yaml` takes the file name as `BACKUP_FILE` from the caller;
  `helpers/import-fixture.yaml` delegates to it with the legacy file. The DocumentsUI
  picker is driven by text, scrolling the Downloads list until the file is visible; it
  keeps its own modification date, so it sits among the older files.
- A backup carries its own settings: the fixture restores Spanish + hidden balances, so
  `helpers/fixture-english.yaml` switches back to English and the flows toggle the eye
  (`Show amounts`) whenever they read an amount.
- `scroll` does nothing on All transactions because the summary fills the top half of
  the viewport; the flows `swipe` from 75% to 25% instead. `scrollUntilVisible` stays
  unreliable on the SectionList.
- The fixture's categories are the seeded rows (stored in English) and the UI localises
  them, which is exactly what the accent search has to match.

### Transaction-core flows — 004 / 007 / 016 / 017 (2026-08-07)

Native Maestro coverage for the transaction-core features, all PASS on the emulator:
- `flow-004-add-transaction` — Home "+" → Add transaction; Expenses/Income tabs; default
  account My Wallet; amount input (comma decimal separator, `42,50`); category grid
  (Groceries); 3-day selector; inline tag creation (modal, auto-selected and persisted);
  comment with counter; submit returns Home; row persists in All transactions with the
  tag chip.
- `flow-007-amount-calculator` — calculator modal: `123 + 5 = 128` → Accept pastes "128";
  `C` clears the expression; Cancel leaves the amount unchanged.
- `flow-016-transaction-details` — row tap → details; header back arrow ("Navigate up")
  + title; Amount/Account/Category/Date/Comment rows; Tags row with chip; "Created:"
  footer; Edit → Modify and back; Delete → confirmation modal, "No" keeps, "Yes" deletes
  and returns to an empty list.
- `flow-017-modify-transaction` — Edit from details; amount preloaded (current value) and
  replaced (`42,50` → `99,99`); category switched (Groceries → Games); comment replaced;
  Save updates and returns to details; the list reflects the change.

Android / Maestro notes found and fixed while writing them:
- **`hideKeyboard` is a BACK keyevent.** When the soft keyboard is not actually shown
  (emulator headless text input without Maestro's IME), `hideKeyboard` pops the whole
  screen or closes the open native `Modal` instead of just dismissing the keyboard. The
  flows now never call `hideKeyboard` after typing; a `waitForAnimationToEnd` after
  `inputText` lets the keyboard settle so the next tap (modal "Add", submit "Add"/"Save")
  is reachable.
- **016 c2 back arrow**: the details screen's native-stack back button is exposed to the
  accessibility tree as "Navigate up", not "Back" (All transactions is a drawer screen and
  shows the "Open menu" hamburger, not a back arrow — see the SDK 57 re-run below). The
  flow asserts "Navigate up" on details.
- **017 c5 amount preload**: the amount is stored as a numeric DB value (42.5), so the
  preloaded formatted input shows "42,5" (not "42,50"); the flow asserts the formatted
  current value.
- **App fix — tag auto-select on inline create**: `handleCreateTag` created the tag and
  refreshed the list but never added it to `selectedTags`, so transactions created with an
  inline tag were saved WITHOUT the `transaction_tags` link (details screen showed the
  "no tags" dash). Now the created tag is auto-selected, matching the 019 spec ("On
  create: `tagRepo.create()` → `refreshTags()` → auto-select the new tag → close modal").
  The tag-modal flows only passed on the list screen before because its tag-filter chip
  shows every tag regardless of link.

### Phase D+ — Native E2E re-run on Expo SDK 57 (2026-09-09)

After the upgrade to Expo SDK 57 / RN 0.86.3 (merged via PR #163) the native build and the
then-current ten Maestro flows were re-validated from scratch. Current SDK patch: `expo ~57.0.28`
(applied 2026-10-12; JS-level patches within SDK 57 — no native regeneration needed;
`npx expo install --check` reports "Dependencies are up to date" and `expo-doctor` 21/21).

Re-run on the release package (2026-09-09, required by the Task-3 release pass): the
application id changed to `com.finly.app` (v2.0.0), so `android/` was regenerated with
`expo prebuild`, the debug APK was rebuilt (`versionName 2.0.0`), every `appId` entry
in `.maestro/` was updated, and **all ten then-current flows re-ran PASS on `com.finly.app`**.

- `npx expo prebuild --platform android` regenerated the CNG `android/` folder on SDK 57
  (package stays `com.finly.app`, matching the flows' `appId`); the folder remains
  gitignored.
- `gradlew app:assembleDebug` (5m52s first build — compiles reanimated/screens/
  gesture-handler/expo-modules-core C++ for all 4 ABIs) → `adb install -r` → launched on
  the `finly_test` emulator with Metro over `adb reverse tcp:8081 tcp:8081`.
- **All ten then-current flows PASS** on the SDK 57 build: flow-smoke, flow-004, flow-007,
  flow-008, flow-015, flow-016, flow-017, flow-021, flow-022, flow-023 (plus the 3 helpers
  that existed at the time: state-reset / open-drawer / dismiss-dev-menu).
- **Flow fixes aligned to the current UI (spec 015 is drawer-only):**
  - `flow-015`: removed the stale stats-icon (`c1b` "View transactions") entry that the 015
    spec removed; the header assertion changed from the removed back arrow to the "Open
    menu" hamburger; returning Home now goes via the drawer instead of the back arrow.
  - `flow-004`: end assertion changed from `"Back"` to `"Open menu"` on All transactions.
  - Spec 015 line 13 + acceptance criteria now state the hamburger header (matching the
    other drawer screens, per product decision); the `canGoBack()`-based back-arrow variant
    from the earlier header refactor is reverted in docs.
- Camera capture and gallery picking stay **"not automatable on emulator"**; flow-023 is
  re-verified at the modal/UI level only, as before.

### Phase E — Device pass on the Galaxy S24 Ultra (2026-12-06)

Local release APK built from `develop` (HEAD after PRs 18–22: paged-list hardening, legacy
date-only ranges, localized account search, remaining button roles, period-arrow fit) with
`gradlew assembleRelease` (1m07s, JS bundled fresh) and installed over the previous
debug-signed APK in place via `adb install -r` (`versionCode 4`, 2.2.1; data kept).

- **Screen timeout:** the phone's 30 s display timeout turned the screen off in the middle of
  long flows, producing false "element not found" failures with black screenshots. Test runs
  now use `adb shell settings put system screen_off_timeout 1800000` and
  `adb shell svc power stayon true`, restored to 30 s / off afterwards.
- **Flow hardening (keyboard + stale labels):**
  - `hideKeyboard` added after the amount/tag/comment inputs and before the bottom action in
    `flow-004`, `flow-016`, `flow-017`, `helpers/create-daily-rule` and the recurring section of
    `flow-forms-standard`; `flow-forms-standard` also dismisses the keypad before each `back`
    (a `back` with the keypad open only closes it).
  - `flow-016`: the native back-button label is OS-localized ("Desplazarse hacia arriba" on this
    phone), so it asserts the screen title only; the delete confirmation is `Cancel` / `Delete`
    (not `No` / `Yes`) and the dialog button is matched with `rightOf: "Cancel"`.
  - `flow-021`: the modal shows the scoped presets (`All categories` / `All expenses` /
    `All income`), opens fully selected, and the expense pill is `All expenses`.
  - `flow-023`: the section is `Photos` and the add card is `Add photo` (not `Photo`).
- **Result: 14/14 flows PASS** — flow-smoke, 004, 007, 008, 015, 016, 017, 021, 022, 023,
  028-recurring, 028-recurring-dirty-form, 028-recurring-hints and forms-standard (20m41s).
- **Targeted device checks on the same build:**
  - PR 20: switched the app to Spanish, searched `Cartera` in All transactions — the
    `Alimentación` row stays and there is no empty state (the stored name is `My Wallet`).
  - PR 22: month view two periods back — period box right edge `712`, jump `839–938`, next
    `939–1039` (99 + 100 px = 76 dp, no overlap); jump returns to December, prev re-shows it,
    next steps to November.
- **Observed, not addressed:** after switching language at runtime, the drawer hamburger keeps
  its previous-language label (`Open menu`) until the app restarts; the header search label has
  the same caveat. Left as a follow-up polish item.

### CI pipeline — GitHub Actions (2026-08-05)

The local "done" gate (`npm run test:all`) is now enforced automatically on a server:

- **Workflow:** `.github/workflows/ci.yml` — runs on pull requests targeting
  `develop`/`main` and on pushes to those branches.
- **Steps:** `checkout` -> `setup-node` (Node from `FinlyApp/.nvmrc` = 24.18.0, npm cache via `FinlyApp/package-lock.json`) -> `npm ci` -> `npm run typecheck` -> `npm run lint` -> `npm test`, all with `working-directory: FinlyApp` on an Ubuntu runner. The suite is pure Node (Vitest projects + sql.js WASM; happy-dom only for the web API tests), so no native build or Expo dev server is needed.
  `FinlyApp/package-lock.json`) → `npm ci` → `npm run test:all`, all with
  `working-directory: FinlyApp` on an Ubuntu runner. The suite is pure Node (Vitest +
  happy-dom + sql.js WASM), so no native build or Expo dev server is needed.
- **`concurrency`** cancels superseded runs when a new commit is pushed to the same branch
  (saves runner minutes).
- **Node version** comes from `FinlyApp/.nvmrc` (`24.18.0`, pinned so CI and dev share the exact patch); the workflow reads it with `node-version-file`.
  `FinlyApp/.nvmrc`.
- **Merge gating** (branch protection "require status checks to pass") is a manual GitHub
  settings step and can only be enabled after the `CI` check has run at least once.

## Phase D — Component unit tests (implemented)

Runner: **Vitest `app` project + `vitest-native` + React Native Testing Library 14** (Node environment, tests under `FinlyApp/tests/component/`).
under `FinlyApp/tests/component/`).

`vitest-native`'s `reactNative()` plugin lets RNTL mount real components (babel-preset
transforms) without a device. `@expo/vector-icons` is aliased to a plain-`Text` mock
(`tests/mocks/expo-vector-icons.tsx`, `IconProps = TextProps & { name: string }`) in
`vitest.app.config.mts`, and `ConfigContext` is stubbed via `tests/component/helpers/configStub.ts`,
registered as a vitest **`setupFiles`** entry. The stub's live value lives on
`globalThis.__finlyConfigStub__` (exporting a `vi.hoisted` stub fails with `Cannot export
hoisted variable`), the `vi.mock` factory reads it at call time so components see live state,
and each suite calls `resetStub()` in `beforeEach`. i18n is NOT stubbed — the real `t()` from
`src/i18n` returns English labels by default.

| Test file | Module under test |
|-----------|-------------------|
| `tests/component/IconBadge.test.tsx` | `IconBadge` — shape/color badge, `BADGE_SHAPES` circle/rounded |
| `tests/component/SearchBar.test.tsx` | `SearchBar` — input, clear button, onChangeText |
| `tests/component/TabBar.test.tsx` | `TabBar<T>` — tabs, active styling, font scaling, onChange |
| `tests/component/PeriodTabs.test.tsx` | `PeriodTabs` — period options, active highlight |
| `tests/component/SortToggle.test.tsx` | `SortToggle` — date/amount, ASC/DESC arrow, direction toggle |
| `tests/component/AmountInput.test.tsx` | `AmountInput` — decimal separator, formatting, error, calculator hook, negative sign toggle |
| `tests/component/CategoryGrid.test.tsx` | `CategoryGrid` — selection, dashed add-more tile, onSelect/onAddMore |
| `tests/component/TransactionGroup.test.tsx` | `TransactionRow` + `TransactionDateHeader` — formats, tag chips, divider, press |
| `tests/component/RadioButton.test.tsx` | `RadioButton` — selection dot, custom color |
| `tests/component/EyeToggle.test.tsx` | `EyeToggle` — eye/eye-off toggle, hitSlop |
| `tests/component/EmptyState.test.tsx` | `EmptyState` — icon, title, message |
| `tests/component/Fab.test.tsx` | `Fab` — icon, onPress, a11y label |
| `tests/component/CalculatorModal.test.tsx` | `CalculatorModal` — keypad input, expression evaluation, clear/backspace, trailing-operator rejection, zero/negative Accept guard, accept/cancel |
| `tests/component/CommentInput.test.tsx` | `CommentInput` - debounced suggestions, focus/blur, suggestion selection keeps focus and clears the panel, legacy length and counter |
| `tests/hooks/useKeyboardReveal.test.tsx` | `useKeyboardReveal` - reveal on focus, re-reveal on layout/keyboard, cancel a pending reveal on blur |
| `tests/hooks/useSortPreference.test.tsx` | `useSortPreference` - switch field with its default direction, flip the active field, toggle direction |
| `tests/component/ModalShell.test.tsx` | `ModalShell` - dismisses the underlying keyboard when opened |
| `tests/component/CategoryFilterModal.test.tsx` | `CategoryFilterModal` — type tabs, search, All/category multi-select, `Apply (N)`/`Apply (All)` labels, disabled Apply at 0 selected, close |
| `tests/component/TransactionForm.test.tsx` | `TransactionForm` — type tabs, amount input, account picker, category grid + create tile, day selector, form submit/cancel |
| `tests/component/RepeatSection.test.tsx` | `RepeatSection` — always-rendered options (no toggle), frequency chips, interval stepper, end date, rule-mode re-anchor (denser schedule from today, today not re-counted), start-moved-earlier hint, last-day |
| `tests/component/recurringSummary.test.tsx` | Summary block wording: create (past/future start), edit Future only (today anchor + skipped window), Future + past (back-filled count), start-moved-earlier hint |
| `tests/component/YearNav.test.tsx` | `YearNav` — forward arrow disabled at the current-year default, unbounded when `maxYear` is null, back arrow disabled at `minYear` |
| `tests/component/DayPicker.test.tsx` | `DayPicker` — default no-future (forward year arrow disabled, future days unselectable); `maxDate={null}` enables future years/days; follows the `date` prop on reopen (view-sync) |
| `tests/component/ToggleRow.test.tsx` | `ToggleRow` — renders a `Switch` reflecting `checked`, toggles from the switch and from the label |

Context, hooks, and screens are covered by additional RNTL suites (same mock stack — configStub, `@expo/vector-icons` alias, `@react-navigation/native` mocked per file). Coverage added in the Phase C test-expansion pass:

| Test file | Module under test |
|-----------|-------------------|
| `tests/context/ConfigContext.test.tsx` | `ConfigContext` — provider, `updateConfig`, theme/appearance-listener, language/currency defaults |
| `tests/context/AppContext.test.tsx` | `AppContext` — provider, active account/type/period/tags, refresh + filter actions |
| `tests/hooks/useSelectableScreen.test.tsx` | `useSelectableScreen` — select-mode toggle, header button, grid-to-list switch |
| `tests/screens/CategoriesScreen.test.tsx` | `CategoriesScreen` — expense/income tabs, category list + counter, add tile |
| `tests/screens/AddCategoryScreen.test.tsx` | `AddCategoryScreen` — name search, duplicate check, icon/color pick, create flow |
| `tests/screens/ModifyCommentScreen.test.tsx` | `ModifyCommentScreen` — preload, edit, Save, Delete with confirmation |
| `tests/screens/RecurringScreen.test.tsx` | `RecurringScreen` — rule row summary + Active label, info press navigates to ModifyRecurring, switch toggles active without navigating |

## Phase E — Module-boundary linting (implemented)

`src/` layering is enforced as lint errors by **`eslint-plugin-boundaries`** (dev dep,
`FinlyApp/eslint.config.js`). It guards the architecture from inverted or cyclic imports.

- One element descriptor per `src/` folder (`boundaries/elements`, `partialMatch: false`,
  patterns are the folder path, e.g. `src/components` — the plugin expands them to
  `<pattern>/**/*`, so a trailing `/*` would NOT match files directly in the folder).
- `boundaries/dependencies` with `default: "disallow"` plus an allow-list policy set, and
  `boundaries/no-unknown-files` enabled.

Allowed dependency DAG (each layer may also import its own folder and external packages):

```
constants   (leaf — external only)
utils       → constants, i18n, database (type-only)
i18n        → constants
database    → constants, utils
context     → constants, utils, i18n, database
hooks       → constants, utils, i18n, database, context
components  → + hooks
screens     → + components
navigation  → + screens
```

`utils → database` is restricted to `dependency: { kind: "type" }` (e.g.
`utils/categoryUtils.ts` imports the `Category` type); any value/runtime import from `utils`
into `database` is an error.

The 5 pre-existing violations were resolved by moving the shared type/constant into the
lower layer and re-exporting from the old location (no test changes needed): `IconName` →
`constants/types.ts` (re-exported by `components/IconGrid`), `Config` → `database/types.ts`
(re-exported by `context/ConfigContext`), `Language`/`LANGUAGES` →
`constants/languages.ts` (re-exported by `utils/language`), `QUICK_COLORS` →
`constants/colors.ts`. This also broke the `i18n ⇄ utils` and `database → context` cycles.

Run with `npm run lint` (already part of `npm run test:all`); a violation fails the "done"
gate and CI.

## Phase F — Zod schema layer (implemented)

`src/database/schemas.ts` is the **single source of truth** for every stored row shape, and
data is validated at the storage boundary of both backends (spec
`infrastructure/002-database-schemas`).

- One Zod schema per table (`userSchema`, `accountSchema`, `categorySchema`,
  `transactionSchema`, `tagSchema`, `transactionTagSchema`) plus `configSchema`. Enums are
  built from the existing constant sets in `src/constants/` (types, languages), so the
  schema can't drift from the UI options.
- `src/database/types.ts` now re-exports `z.infer` types under the same names (`User`,
  `Account`, `Category`, `Transaction`, `Tag`, `TransactionTag`, `Config`) — no import-site
  changes were needed anywhere in the app.
- **Read-path validation:** native repos parse `SELECT *` rows (`parseRows`/`parseRowOrNull`
  from `src/database/validate.ts`, throwing a descriptive error on invalid rows); web
  `getStore` validates every entity read. Aggregate/derived queries are left unvalidated.
- **Config:** both `configRepo.get` and `webConfigRepo.get` run stored config through
  `configSchema` via `sanitizeConfig` (`src/database/configDefaults.ts`) and fall back to
  `DEFAULT_CONFIG` on any invalid value (or malformed JSON on web).
- **Drift guard:** `tests/database/dbDrift.test.ts` asserts that the Zod schema keys exactly
  match the migration columns for all entity tables — a column added to a migration without
  the schema (or vice versa) fails the suite. `tests/database/schemas.test.ts` covers the
  accept/reject matrix and config fallback.
- **Drizzle is implemented:** repositories query through `drizzle-orm/sqlite-proxy` over the
  shared `DatabaseHandle` (`drizzle/schema.ts`, `drizzle/proxy.ts`, `drizzle/engine.ts`), so
  native and web share one query layer; migrations remain on `PRAGMA user_version` and there
  is no `drizzle-kit` step.

## Adding a test

1. Create `FinlyApp/tests/<area>/<module>.test.ts` (mirror the module path).
2. Import only pure modules (no `react-native` / `expo-*` runtime imports); if a module
   imports those, mock them or keep it out of Phase A scope.
3. Cover: normal cases, edge cases, and at least one regression seed per previously fixed bug.
4. Run `npm run test` (or `npm run test:watch`) and `npm run test:all` before finishing.

For component tests (`.test.tsx` under `tests/component/`, see Phase D): render with
`await render(...)`, stub `ConfigContext` via `tests/component/helpers/configStub.ts`
(`resetStub()` in `beforeEach`), and rely on the `@expo/vector-icons` alias — no other
component mocks are needed.
