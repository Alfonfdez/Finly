# AGENTS.md — Finly
- Project built using Specification-Driven Development (SDD). The spec/ folder is the single source of truth.

## IMPORTANT RULES
- Apply project skills (.agents/skills/).
- If asked about the code, only respond: take no action and make no changes.
- Do not paint code in the terminal while generating code.
- Work only within that folder.
- English content, English code.
- The agent always communicates in English.
- If asked for a commit message, the agent only returns the summary in standard git format. Never executes commit, push, pull, or fetch — the developer does it manually.

## TECH STACK
- React Native 0.86.3 + Expo SDK 57
- TypeScript 6.0.3
- React Navigation 7 (Drawer + Native Stack)
- SQLite (native) / sql.js WASM (web)
- react-native-svg, reanimated-color-picker
- Context API for global state
- Platforms: iOS, Android, Web (web runs the same SQLite schema via sql.js WASM, persisted to IndexedDB)

## ENVIRONMENT
- Host: Windows, PowerShell 5.1 shell. There is NO ripgrep in the shell — use the grep/glob/read tools for searching.
- **Never write non-ASCII text through the shell**: a PowerShell here-string piped to a program (`@'…'@ | node`, `Set-Content` from a here-string, `>` redirects) is re-encoded with the console codepage and turns `á é í ñ ç ü · —` into `?`. Write such files with the Write/Edit tools (UTF-8), or put the text in a JSON/values file written with Write and have the script read it. `scripts/i18n.mjs` only covers `FinlyApp/src/i18n/*.ts` — not the READMEs or any other file.
- Web verification uses the Playwright MCP browser against the Expo web dev server at `http://localhost:8081`.
- Dev-server lifecycle: start `npx expo start --web` (port 8081) in the background, poll the URL until it serves HTML, and always terminate it when done (free port 8081). Concrete commands are in `docs/harnesses.md` and the `verification-loop` skill.

## GIT WORKFLOW
- `main` — stable releases only, merged from `develop`
- `develop` — active development branch
- Feature branches: `feature/NNN-description` off `develop`, merge back via PR
- Never commit directly to `main`
- The agent always suggests a branch name for each implementation (e.g., `fix/db-cleanup-bugs`, `feature/018-transactions-filter`)
- The agent never creates or switches branches — the developer does. If the developer explicitly says "do not create a branch" for a task, follow that instruction.

## COMMIT CONVENTION
Conventional Commits format:
```
<type>(<scope>): <description>
```
Types: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`
- Scope is optional (e.g., `feat(accounts):`, `fix(home):`)
- Description in English, imperative mood, lowercase, no period
- Max 50 chars for subject line

### After every implementation
- Before reporting done, inspect the work with the read-only commands `git status --short`, `git diff --stat` and `git diff --cached --stat`.
- Then reply with exactly two copy-paste blocks:
  1. **Branch:** the suggested branch name (`feature/NNN-description`, `fix/...`, `docs/...`, `refactor/...`, `chore/...`).
  2. **Commit message:** Conventional Commit (subject <= 50 chars) whose body is a bullet list of the actual changes — behaviour, files, tests — never a generic summary:
     ```
     fix(scope): short imperative subject

     - What changed and why, one bullet per real change.
     - New/removed files and the tests that cover them.
     ```
- Name untracked paths the developer must `git add` (e.g. `?? FinlyApp/src/hooks/useFoo.ts`) and warn about anything already staged.
- Use repo-relative paths (`FinlyApp/src/...`, `spec/...`), never absolute paths.
- This applies to every implementation, not only when the developer asks for a commit message. Never run the git write commands (`commit`, `push`, `pull`, `fetch`, `checkout`, `merge`, `rebase`, `tag`).

## CHANGELOG
Every code/asset change appends an entry to `docs/changelog.md`. **Always use the script** (never hand-edit):
```bash
node scripts/append-changelog.mjs --type <type> --files "<paths>" --bullet "<line>"
```
- `--type`: `+` (added), `~` (modified), `-` (removed), or `feat`/`fix`/`docs`/`refactor`/`style`/`test`/`chore`.
- `--bullet` repeatable (one line each); `--dry-run` to preview; `--date` optional.
- The script guarantees a blank line between entries, CRLF, and refuses to write if the existing tail looks truncated. See the `changelog` skill.

## RUN
```bash
cd FinlyApp
npx expo start
```

## ANDROID BUILD & RELEASE (EAS)
The **official** artifact is an EAS Build; local `gradlew` is a dev smoke-test path only.

```bash
cd FinlyApp
npx eas-cli login                     # once
npx eas-cli build --platform android --profile preview                  # installable APK (internal)
npx eas-cli build --platform android --profile production --no-wait     # store AAB
```
- `FinlyApp/eas.json` defines three profiles (`development`, `preview`, `production`) with `cli.appVersionSource: "local"` — EAS reads `version` / `android.versionCode` / `ios.buildNumber` straight from `app.json`.
- **Bump `android.versionCode` (and `ios.buildNumber`) for every release**: `versionCode` must strictly increase or Google Play rejects the upload; it is what makes an update install *over* the previous one.
- **Signing keys are managed by EAS** (generated on the first production build, stored on Expo's servers for the project's `projectId`), so consecutive releases share one signature and update in place — no uninstall. Keep an offline backup: `npx eas-cli credentials` → Android → download the keystore + passwords. Never commit a keystore (`.jks`/`.p12`/`.key` are gitignored; `.easignore` also excludes them).
- A locally built `gradlew assembleRelease` APK is signed with the **debug** keystore, so it has a different signature than the EAS release — use it only for local smoke tests, and expect to uninstall the debug APK before installing an EAS build.
- **After changing anything under `assets/` (or the icon/splash config in `app.json`), run `npx expo prebuild --platform android` before the next build** — Expo bakes assets into native resources only during prebuild; Gradle will not regenerate them. The web favicon is injected only at export: `npx expo export --platform web`.
- **Android auto-backup stays off** (`expo.android.allowBackup: false` in `app.json` → `android:allowBackup="false"` in the packaged manifest). The DB is app-private, so with Android's default `true` the OS cloud backup copied it and **restored it on reinstall**, resurrecting a snapshot older than an in-app Factory Reset. With it off a reinstall always starts from the seed, and data moves only through the in-app JSON export/import (025). Anything touching that flag needs `npx expo prebuild --platform android` (the generated `android/` is gitignored) plus a rebuild.

## LINT
```bash
npm run lint       # expo lint . --max-warnings 0  (src, tests, scripts, root configs)
npm run lint:fix   # the same with --fix: indent, quotes, trailing commas, EOF newlines
```
- Formatting is enforced by **`@stylistic/eslint-plugin`** in `FinlyApp/eslint.config.mjs` (ESM; `expo lint` accepts `.mjs`). 2-space indent, `case` indented one level, single quotes, semicolons, no trailing whitespace, final newline.
- Deprecated APIs fail the gate: type-aware `@typescript-eslint/no-deprecated` runs on `src/**` and `tests/**` (it catches aliases such as Vitest's `toThrowError`), and the deprecated `pointerEvents` JSX prop is banned — set it in `style`.
- The repo-root `.editorconfig` mirrors the style for editors; ESLint is the gate (CI runs `test:all`).
- Run `npm run lint:fix` before committing style changes; never hand-fix indentation.

## VERIFICATION
- A change is only "done" when `npm run test:all` passes (typecheck + lint + tests).
- Changes to `src/utils/` or `src/database/` logic must include or update tests (Phase A/B harnesses).
- Vitest runs three projects: `unit` (Node: `constants`, `database`, `i18n`, `tooling`, pure `utils` minus `*.web.test.ts`; aliases `react-native` to `tests/mocks/react-native-node.ts`), `app` (Node + `vitest-native`/RNTL + `configStub`: `component`, `context`, `hooks`, `navigation`, `screens`) and `web` (happy-dom: `tests/utils/*.web.test.ts`). `npm test` runs all; `npm run test:unit` / `test:app` / `test:web` run one. Every project pins `pool: 'forks'` because `vitest-native` defaults to `threads`, which segfaults under Node 24 + Vite 8/rolldown worker threads in CI.
- A feature's "verification" task is done only via the `verification-loop` skill: run `test:all`, boot `npx expo start --web`, then check the spec's acceptance criteria in a real browser (viewport 375px for mobile criteria).
- Criteria that cannot be checked on web (e.g. camera capture) are reported as "not checkable on web", never marked done. Web photo *gallery* picking IS checkable (file picker → base64 data URI in the sql.js/IndexedDB DB); only camera capture stays native-only.
- A CI run that fails **only** with `EnvironmentTeardownError: [vitest-worker]: Closing rpc while "onUserConsoleLog" was pending` while every test passes is the Vitest worker teardown race (guarded upstream in Vitest >= 5.1.2, which swallows it for console logs). The file it names is arbitrary: re-run the job instead of debugging that test.
- React Native Testing Library only augments `@jest/expect`, which Vitest 5 no longer merges into its assertions; `FinlyApp/tests/types/vitest-matchers.d.ts` mirrors the RNTL matchers onto `Matchers<R, T>`. Keep it when the runner or RNTL is upgraded.
- Spec-docs convention: a code change updates only `spec/features/<NNN>/1-spec.md` (requirement bullets) + `spec/constitution/3-roadmap.md` (entry + Status), and flips the feature's acceptance criteria `[ ]` → `[x]` after verification. Never edit `2-plan.md` or `3-tasks.md` for feature updates.

## DATABASE
- 5 idempotent migrations in `src/database/migrations/`: `001_initial` (schema), `002_seed` (seed data), `003_config` (config defaults), `004_recurring` (recurring rules + `transactions` recurrence columns), `005_transaction_date_index` (`idx_transactions_date` for the paged lists)
- Version counter: `src/database/database.ts` runs migrations from `PRAGMA user_version` (`SCHEMA_VERSION = 5`), applying each step (schema -> seed data -> config defaults -> recurring -> date index) once inside a transaction
- SQLite for native, sql.js (WASM) for web — one `DatabaseHandle` interface, same migrations and repositories on both platforms; web persists the database bytes to IndexedDB
- Repositories are written with Drizzle ORM (`drizzle-orm/sqlite-proxy` over `DatabaseHandle`; schema in `src/database/drizzle/schema.ts`); no `drizzle-kit`, migrations stay on `PRAGMA user_version`
- **One database queue**: every explicit SQLite transaction goes through `runExclusiveDb` and every single statement through `runStatement` (`src/database/transactionQueue.ts`, wired into both engines). One connection means only one `BEGIN` and only one prepared statement at a time — reconciliation, rule edits, config saves, delete-all, factory reset, import and every read are serialized through it, so two expo-sqlite statements can never overlap (that race surfaces as `ERR_USING_RELEASED_SHARED_OBJECT`). Never nest transactions (a nested call would queue behind itself); statements issued while a queued task holds the queue run inline.
- **UI preferences** (theme, default accounts, hide balances, and each list's sort field/direction) live in the `config` table. `parseConfig` merges `DEFAULT_CONFIG`, so a new key needs no migration: add the Zod field, the default value and the `DB_KEY_MAP` entry (the drift tests compare all three).
- `initDatabase` self-heals empty seeded tables (`users`/`accounts`/`categories`/`config`) with the idempotent `INSERT OR IGNORE` seeds, so an interrupted wipe repairs itself on the next launch without touching existing rows.
- 6 repositories: account, category, tag, transaction, config, recurring

## I18N
- Languages: English, Spanish, Catalan, Galician, Basque, French, German, Portuguese, Italian
- `t()` returns full language object
- All UI strings go through `src/i18n/`

## I18N KEYS
Every key must exist in all 9 language files (`src/i18n/{en,es,ca,gl,eu,fr,de,pt,it}.ts`) with the same key set — `tests/i18n/parity.test.ts` enforces it. **Always use the script** (never hand-edit the 9 files):
```bash
cd FinlyApp
npm run i18n -- list --check                                    # key counts + parity problems
npm run i18n -- list --key add_hint                             # show matching keys per language
npm run i18n -- add --key foo --value "Foo" --after bar --dry-run
npm run i18n -- add --key foo --values-file keys.json --after bar
npm run i18n -- set --key foo --value "Foo" --lang es
npm run i18n -- remove --key foo
```
- `--after <existingKey>` inserts at the same anchor in every file (multi-line values are handled); without it the key is appended before the closing `};`. `--dry-run` previews and writes nothing.
- Values with a quote, a backslash, `$` or a backtick MUST come from `--values-file`, never from `--value` on the command line. Each entry is either a plain string (escaped for you) or a raw TS expression:
```json
{ "en": "Text", "es": "Texto", "ca": { "raw": "(n: number) => `1 de ${n}`" } }
```
- Languages missing from the file fall back to English and are reported as untranslated.
- The script is all-or-nothing (it validates every file before writing), keeps comments/section grouping/CRLF intact, and is covered by `tests/tooling/i18n.test.ts`.
- After any i18n change run `npm run test:all` (the parity test must pass).

## PROJECT STRUCTURE
```
FinlyApp/
  src/
    components/    — Reusable UI components
    constants/     — Themes, types, colors, icons
    context/       — AppContext, ConfigContext (global state)
    database/      — SQLite/sql.js repos, migrations, types
    hooks/         — Custom hooks (useFontSize, useTransactionFilters)
    i18n/          — Translations (en, es, ca, gl, eu, fr, de, pt, it)
    navigation/    — AppNavigator (Drawer + Stack)
    screens/       — Screen components (PascalCase)
    utils/         — Formatters, calculator, platform.ts, language.ts
```

## UTILS
- `src/utils/platform.ts` — Centralized platform checks (isWeb, isNative, isIOS, isAndroid)
- `src/utils/language.ts` — Centralized language type and checks (Language, isSpanish, isEnglish, isCatalan)

## NAMING CONVENTIONS
- Screens: `PascalCaseScreen.tsx` (e.g., `AddTransactionScreen.tsx`)
- Components: `PascalCase.tsx` (e.g., `AccountModal.tsx`)
- Repositories: `camelCaseRepo.ts` (e.g., `accountRepo.ts`)
- Hooks: `useHookName.ts`
- i18n keys: `lowercase.with.dots`

## CODE STYLE
- **No raw string unions and no TS `enum`** — declare a named constant and derive the type:
  ```ts
  export const RECURRING_NAME_ERRORS = { required: 'required', taken: 'taken' } as const;
  export type RecurringNameError = keyof typeof RECURRING_NAME_ERRORS;
  ```
  Domain vocabularies live in `src/constants/domainTokens.ts` (UI shapes in `uiTokens.ts`, limits in `limits.ts`, routes in `routes.ts`; all re-exported through the `src/constants/types.ts` barrel) (`TRANSACTION_TYPES`, `RECURRENCE_SCOPES`, `RECURRING_NAME_ERRORS`, `SORT_BY`, …); a union owned by a single component is colocated with it (`HINT_TONES` in `components/form/FormHintSlot.tsx`, `PICKING_PHASE` in `calendars/PeriodPicker.tsx`).
- **Limits are constants, never literals at the call site**: max lengths/counts live in `src/constants/limits.ts` (re-exported through `src/constants/types.ts`) (`MAX_*`, `REPEAT_NAME_MAX_LENGTH`) and are passed down as props.
- **Formatting is machine-enforced**: 2-space indentation (`case` one level deeper), single quotes, semicolons, trailing commas in multiline literals, a final newline and no trailing whitespace. `npm run lint:fix` applies it; `npm run lint` must report 0 errors and 0 warnings (`--max-warnings 0`).
- Design tokens (radii, heights, opacity, modal metrics) live in `src/components/componentStyles.ts` or the component that owns them — no duplicated magic numbers.
- **Spacing uses the 4px grid**: `SPACING` (`src/constants/spacing.ts`) covers 4/8/12/16/24/32 for `padding*`, `margin*` and `gap`; half-steps (2/6/10/14) and layout insets (44/80/112/128) stay literal. `tests/tooling/spacingTokens.test.ts` fails on raw grid values anywhere in `src/` and `App.tsx`.
- **UI text sizes go through `FONT_SIZES`**: `src/constants/fontSizes.ts` holds the scale and every call is `fs(FONT_SIZES.body)` — no raw `fs(14)` literals. `tests/tooling/fontSizes.test.ts` fails on raw sizes, duplicate/unsorted values and unused tokens.
- **Icon glyph sizes go through `ICON_SIZES`**: `src/constants/icons.ts` holds the role scale (`meta`…`hero`) and icon components receive `ICON_SIZES.*` — no raw `size={18}`/`iconSize={20}` literals. `tests/tooling/iconSizes.test.ts` fails on raw icon sizes, duplicate/unsorted values and unused tokens.