# Changelog — Finly

[2026-07-10] + | FinlyApp/ completo
- Initialized Expo project with TypeScript (blank-typescript).
- Installed dependencies: React Navigation (Stack + Drawer), AsyncStorage, react-native-svg, DateTimePicker, gestures, reanimated, vector-icons.
- Created src/ folder structure (screens, components, context, data, storage, utils, constants, navigation).

[2026-07-10] + | src/constants/colors.ts
- Defined dark color palette: background, surface, text, textSecondary, primary, accent, green, red, border.

[2026-07-10] + | src/data/mockData.ts
- Created mock data: 3 accounts, 8 categories, 10 example transactions with TypeScript interfaces (Account, Category, Transaction).

[2026-07-10] + | src/context/AppContext.tsx
- Implemented AppContext with Provider. Global state: activeAccount, activeType, activePeriod, selectedDate, customDate.
- Derived calculations: filteredTransactions, activeCategories, accountsWithBalance, totalIncome, totalExpenses.
- Functions: selectAccount, switchType, switchPeriod, setSelectedDate, setCustomDate.

[2026-07-10] + | src/navigation/AppNavigator.tsx
- Configured DrawerNavigator with side menu (Home, Accounts, Categories, mock Settings).
- Configured nested StackNavigator with HomeScreen, AddTransactionScreen, TransactionsScreen.
- Dark styling on headers and drawer.

[2026-07-10] + | src/screens/HomeScreen.tsx
- Mocked up main screen: header with menu, account selector, total, transactions button.
- Charts section (donut/bar toggle), type and period tabs, calendar, category list, FAB "+".

[2026-07-10] + | src/screens/AddTransactionScreen.tsx
- Placeholder "Add Expense/Income" screen with title and coming soon message.

[2026-07-10] + | src/screens/TransactionsScreen.tsx
- Transaction list screen with FlatList, filter by category from navigation params.
- Shows description, category, date, amount with color based on type (income/expense).

[2026-07-10] + | src/components/AccountModal.tsx
- Account selection modal: FlatList with icon, name, balance. Semi-transparent overlay.

[2026-07-10] + | src/components/BarChart.tsx
- Horizontal stacked bar chart with colored segments per category + legend.

[2026-07-10] + | src/components/DonutChart.tsx
- SVG ring chart with react-native-svg: circular segments with strokeDasharray. Centered total.

[2026-07-10] + | src/components/CategoryList.tsx
- Category breakdown list: icon, name, progress bar, total, percentage. Navigation on press.

[2026-07-10] + | src/components/CalendarPicker.tsx
- Text-based date selector that displays the active period and opens CalendarModal on press.

[2026-07-10] + | src/components/CalendarModal.tsx
- Container modal for all date selectors, with OK/Cancel buttons.

[2026-07-10] + | src/components/TypeTabs.tsx
- Expense/Income tabs with dark styling and active highlight.

[2026-07-10] + | src/components/PeriodTabs.tsx
- Day/Week/Month/Year/Period tabs with dark styling and active highlight.

[2026-07-10] + | src/components/calendars/ (6 files)
- DayPicker: monthly grid calendar with day selection, no future dates.
- WeekPicker: week selector with year and month navigation.
- MonthGrid: 12-month grid for month selection.
- MonthNav: previous/next month navigation.
- YearGrid: 12-year grid for year selection.
- PeriodPicker: date range selector with "All" option.

[2026-07-10] + | src/storage/storage.ts
- Generic CRUD functions for AsyncStorage: getData, saveData, insertItem, deleteItem, updateItem.

[2026-07-10] + | src/utils/formatters.ts
- Utilities: formatCurrency, formatPercentage, formatDate, getMonthName, week start/end, isFutureDate, etc.

[2026-07-10] + | FinlyApp/eas.json
- Created EAS Build configuration for development builds in the cloud (Android).

[2026-07-10] ~ | FinlyApp/package.json
- Downgraded Expo SDK from 57 → 55 → 54 due to incompatibility with the phone's Expo Go.
- Adjusted dependencies to SDK 54: expo ~54.0.0, react 19.1.0, react-native 0.81.5, and remaining packages to compatible versions.
- Removed node_modules and package-lock.json at each change.

[2026-07-10] + | FinlyApp/package.json
- Added expo-dev-client ~6.0.21 and eas.json for cloud builds (not used in the end).

[2026-07-10] ~ | FinlyApp/node_modules
- Installed react-native-worklets@0.5.1 to fix TurboModule "installTurboModule" error on SDK 54.

[2026-07-10] ~ | README.md
- Updated README to reflect the actual project state: directory name (FinlyApp), current persistence (AsyncStorage), existing components (CalendarModal, calendars/), and removed references to unimplemented features (SQLite, budgets, savings plans).

[2026-07-10] ~ | src/components/calendars/DayPicker.tsx, MonthGrid.tsx, YearGrid.tsx
- Restructured calendar selectors to fix vertical centering on Android: separated size layer (TouchableOpacity with aspectRatio) from visual layer (internal View with flex:1 + centering + background/border).

[2026-07-10] ~ | src/components/calendars/DayPicker.tsx
- Split diaInner into two layers: diaBg (absoluteFill + borderRadius + overflow hidden for visual clipping) and diaCenter (flex:1 + centering, no overflow) — fixes number 10 disappearing on Android due to text clipping.

[2026-07-10] ~ | src/components/calendars/DayPicker.tsx
- Improved range display in PeriodPicker: diaRango changed from borderRadius:0 to borderRadius:4 for more uniform shapes.
- Added !esSeleccionado to esInicio/esFin conditions to prevent diaRangoBorde from covering the selection color of the start/end day.

[2026-07-11] + | src/constants/types.ts
- Created centralized shared types file: Period, TransactionType, ChartData, CategoryWithTotal, RootStackParamList, HomeScreenProps, TransactionsScreenProps.
- Single Source of Truth for all types reused in the project.

[2026-07-11] ~ | src/constants/types.ts
- Added navigation types: RootStackParamList, HomeScreenProps, TransactionsScreenProps using NativeStackScreenProps from React Navigation v7.

[2026-07-11] ~ | src/components/calendars/types.ts
- Removed local Period definition. Now re-exports from src/constants/types.ts.

[2026-07-11] ~ | src/components/PeriodTabs.tsx
- Removed local Period definition. Imports from src/constants/types.ts.

[2026-07-11] ~ | src/components/TypeTabs.tsx
- Removed inline 'gasto' | 'ingreso' type definition. Imports TransactionType from src/constants/types.ts.

[2026-07-11] ~ | src/components/BarChart.tsx
- Removed local Dato interface. Imports ChartData from src/constants/types.ts.

[2026-07-11] ~ | src/components/DonutChart.tsx
- Removed local Dato interface. Imports ChartData from src/constants/types.ts.

[2026-07-11] ~ | src/components/CategoryList.tsx
- Removed local CategoriaItem interface. Imports CategoryWithTotal from src/constants/types.ts.

[2026-07-11] ~ | src/context/AppContext.tsx
- Imports Period, TransactionType and CategoryWithTotal from src/constants/types.ts (removed duplicate local definitions).
- Extracted filter() function to centralize transaction filtering logic by accountId, type and date range.
- Replaced 5 duplicate useMemo filtering blocks with calls to filter().

[2026-07-11] ~ | src/navigation/AppNavigator.tsx
- Removed `any` type from props in CustomDrawerContent. Now uses DrawerContentComponentProps from @react-navigation/drawer.
- Imported RootStackParamList for navigation type consistency.

[2026-07-11] ~ | src/screens/HomeScreen.tsx
- Removed `any` type from useNavigation. Now uses NativeStackNavigationProp<RootStackParamList, 'Home'>.
- Removed `any` type from parameters in handleCategoriaPress and handlePeriodChange.
- Replaced navigation.openDrawer() with navigation.dispatch(DrawerActions.openDrawer()) (recommended pattern to access Drawer from a nested Stack).

[2026-07-11] ~ | src/screens/TransactionsScreen.tsx
- Removed `as { categoriaId?: number } | undefined` cast. Now uses RouteProp<RootStackParamList, 'Transactions'> with safe typing.

[2026-07-11] ~ | src/context/AppContext.tsx
- Wrapped Provider value object in useMemo to prevent unnecessary re-renders in context consumers.

[2026-07-11] ~ | src/data/mockData.ts
- Replaced hardcoded colors (#22D3EE, #A78BFA, #34D399, #F87171) with color tokens (colors.primary, colors.accent, colors.green, colors.red) where they match the project palette.

[2026-07-11] ~ | src/components/calendars/PeriodPicker.tsx
- Removed hardcoded year 2026. Now uses ANIO_MINIMO constant calculated dynamically with new Date().getFullYear().

[2026-07-11] ~ | src/components/calendars/MonthGrid.tsx
- Fixed bug: year navigation arrows were calling onSelect() propagating an unintended date selection.
- Added local year state with useState so year navigation is internal to the component.
- Added changeYear function with useCallback to encapsulate increment/decrement logic with clamping to current year.

[2026-07-11] - | src/utils/formatters.ts
- Removed formatPercentage function (dead code: never imported by any component).

[2026-07-11] ~ | src/utils/formatters.ts
- Simplified formatWeek function: removed redundant if/else branch where both branches returned the same string.

[2026-07-11] + | src/components/calendars/YearNav.tsx
- Created shared year navigation component with prev/next arrows and clamping to current year.
- Extracted from duplicate logic in WeekPicker and MonthGrid.

[2026-07-11] ~ | src/components/calendars/WeekPicker.tsx
- Replaced manual year navigation with shared YearNav component.
- Removed unused styles (añoNav, añoTexto).

[2026-07-11] ~ | src/components/calendars/MonthGrid.tsx
- Replaced manual year navigation with shared YearNav component.
- Removed unused styles (header, titulo).

[2026-07-11] ~ | src/data/mockData.ts
- Removed hardcoded balances (450.00, 2340.50, 5000.00) from cuentasMock. Now all are 0 since the real balance is computed dynamically in AppContext (accountsWithBalance).

[2026-07-11] + | src/constants/platformStyles.ts
- Created shared platform styles file. Contains scrollbarFlatList with centralized web scrollbar styles.

[2026-07-11] ~ | src/screens/TransactionsScreen.tsx
- Replaced inline Platform.select scrollbar with shared import scrollbarFlatList.

[2026-07-11] ~ | src/components/CategoryList.tsx
- Replaced inline Platform.select scrollbar with shared import scrollbarFlatList.

[2026-07-11] ~ | src/screens/HomeScreen.tsx
- Extracted handleCuentaSelect handler with useCallback for the AccountModal onSelect callback, preventing function recreation on each render.

[2026-07-11] ~ | src/screens/TransactionsScreen.tsx
- Fix: Fixed in-place mutation bug in .sort() using [...list].sort() to avoid mutating the state array.

[2026-07-11] ~ | src/context/AppContext.tsx
- Memoized dates object with useMemo to prevent unnecessary recomputations of filteredTransactions, totalIncome and totalExpenses on each render.

[2026-07-11] ~ | src/constants/types.ts
- Removed circular import of Categoria from mockData.ts. CategoriaConTotal now defines its fields inline using TransactionType, avoiding circular dependency.

[2026-07-11] ~ | src/data/mockData.ts
- Imported and used TransactionType (SSOT) in Categoria and Transaccion interfaces, removing duplicate inline 'gasto' | 'ingreso' strings.

[2026-07-11] ~ | src/components/CalendarModal.tsx
- Removed dead code: identical branch in textoSubtitulo('semana') that returned the same value with and without the condition.

[2026-07-11] ~ | src/components/calendars/WeekPicker.tsx
- Removed dead code: identical branch in formatoSemanaCorto() that returned the same value with and without the condition.

[2026-07-11] ~ | src/screens/HomeScreen.tsx
- Removed duplicate local state inicioRango/finRango that replicated customDate from context. Now CalendarPicker receives fechaPersonalizada.inicio and fechaPersonalizada.fin directly.

[2026-07-11] - | src/navigation/AppNavigator.tsx
- Removed unused imports: useNavigation and NavigationProp.

[2026-07-11] ~ | src/components/AccountModal.tsx
- Removed `as any` cast on Ionicons name. Now uses ComponentProps<typeof Ionicons>['name'] for safe typing.

[2026-07-11] ~ | src/components/CategoryList.tsx
- Removed `as any` cast on Ionicons name. Now uses ComponentProps<typeof Ionicons>['name'] for safe typing.

[2026-07-11] ~ | src/components/calendars/WeekPicker.tsx
- Extracted formatoSemanaCorto and mismaSemana outside the component body to prevent recreation on each render. mismaSemana now receives firstDay as an explicit parameter.

[2026-07-11] ~ | src/context/AppContext.tsx
- Optimized accountsWithBalance from O(accounts × transactions) with filter+reduce to O(transactions) with a single reduce that accumulates balances by accountId.

[2026-07-12] + | src/database/database.ts
- Implemented SQLite initialization with openDatabaseSync, versioned migrations using PRAGMA user_version, and initDatabase() function for app startup.

[2026-07-12] + | src/database/types.ts
- Defined TypeScript interfaces: Usuario, Cuenta, Categoria, Transaccion aligned with the SQLite schema.

[2026-07-12] + | src/database/migrations/001_initial.ts
- Created initial migration with CREATE TABLE for users, accounts, categories, transactions and indexes (idx_cuentas_usuario, idx_categorias_tipo, idx_transacciones_cuenta, idx_transacciones_categoria, idx_transacciones_tipo).

[2026-07-12] + | src/database/migrations/002_seed.ts
- Implemented test data loading: default user, 3 accounts, 8 categories and 10 transactions from current mockData.

[2026-07-12] + | src/database/repositories/usuarioRepo.ts
- Implemented users CRUD: insert, getById, update.

[2026-07-12] + | src/database/repositories/cuentaRepo.ts
- Implemented accounts CRUD: list, insert, update, delete, getCurrentBalance.

[2026-07-12] + | src/database/repositories/categoriaRepo.ts
- Implemented categories CRUD: list (with type filter), insert, update, delete.

[2026-07-12] + | src/database/repositories/transaccionRepo.ts
- Implemented transactions CRUD: list with filters (account, category, type, date range), insert, update, delete. Aggregations: totalByPeriod, breakdownByCategories.

[2026-07-12] ~ | App.tsx
- Added SQLite initialization before rendering AppProvider with loading state.

[2026-07-12] ~ | src/context/AppContext.tsx
- Replaced mockData with SQLite repositories. Data loading with useEffect and loading state. Adapted to snake_case fields (cuenta_id, categoria_id).

[2026-07-12] ~ | src/screens/HomeScreen.tsx
- Added loading state with ActivityIndicator when loading is true or activeAccount is null.

[2026-07-12] ~ | src/screens/TransactionsScreen.tsx
- Adapted to snake_case fields: categoria_id instead of categoriaId.

[2026-07-12] ~ | src/components/AccountModal.tsx
- Added AccountWithBalance interface that extends Account with balance field for the modal.

[2026-07-12] - | src/storage/storage.ts
- Removed AsyncStorage persistence file (replaced by SQLite).

[2026-07-12] - | src/storage/
- Removed entire storage/ folder.

[2026-07-12] ~ | FinlyApp/package.json
- Removed @react-native-async-storage/async-storage dependency.
- Added expo-sqlite dependency.

[2026-07-12] ~ | README.md
- Updated stack table: AsyncStorage → SQLite (expo-sqlite).
- Updated project structure: storage/ → database/ with migrations/ and repositories/ subfolders.

[2026-07-12] ~ | docs/programming-concepts.md
- Replaced AsyncStorage section with SQLite (expo-sqlite) with new definition and example.

[2026-07-12] ~ | src/screens/HomeScreen.tsx
- Fix: Moved loading check after all hooks (useState, useCallback) to respect Rules of Hooks.

[2026-07-12] ~ | src/context/AppContext.tsx
- Fix: accountsWithBalance now calculates real balance of each account using getCurrentBalance() instead of using saldo_inicial (always 0).

[2026-07-12] ~ | FinlyApp/app.json
- Added developmentClient.silentLaunch to reduce the "Checking for updates" banner in Expo Go.

[2026-07-12] ~ | README.md
- Added "USB Development" section with instructions for cable connection (adb reverse).
- Added "Tunnel Development" section with instructions for ngrok connection.
- Removed reference to data/mockData.ts from the project structure.

[2026-07-12] + | src/database/webStorage.ts
- Implemented data storage with localStorage for web compatibility. Same interfaces as SQLite: seedWebData with test data, webUsuarioRepo, webCuentaRepo, webCategoriaRepo, webTransaccionRepo.

[2026-07-12] + | src/database/index.ts
- Created repository index with Platform.OS switching: SQLite on native, localStorage on web.

[2026-07-12] ~ | App.tsx
- Added Platform.OS to initialize webStorage on web and SQLite database on native.

[2026-07-12] ~ | src/context/AppContext.tsx
- Imports repositories from src/database/index.ts instead of direct repository files.

[2026-07-12] ~ | docs/programming-concepts.md
- Expanded SQLite section with details on why it doesn't work on web.
- Added localStorage section with definition and example.
- Added "Platform switching" section explaining the Platform.OS pattern for alternating between SQLite and localStorage.

[2026-07-12] ~ | src/components/DaySelector.tsx
- Simplified DaySelector: removed Period mode logic (periodoActivo, fechaPersonalizada props). Now always uses diaSeleccionado for all selection logic.

[2026-07-12] ~ | src/screens/AddTransactionScreen.tsx
- Added day initialization based on Period mode: if periodoActivo is 'periodo' and the range is 1 day, inherits fechaPersonalizada.inicio; otherwise inherits fechaSeleccionada.

[2026-07-12] ~ | spec/features/004-pagina-anadir-transaccion/1-spec.md
- Updated "Day selection" section with detailed logic: state table by main tab, date formats, initialization and interactive behavior.

[2026-07-12] ~ | spec/features/004-pagina-anadir-transaccion/3-tasks.md
- Marked tasks T1-T21, T24-T26 as completed. Pending T22-T23 (persistence) and T27 (verification).

[2026-07-12] + | spec/features/005-pagina-anadir-categoria/
- Created complete spec for the add category page: 1-spec.md (functional requirements), 2-plan.md (architecture and components), 3-tasks.md (14 tasks in 5 phases).
- Includes: search bar with character containment filtering, 4×N category grid, category selection and back navigation, "Create" button (TODO).

[2026-07-12] + | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys for AddCategoryScreen: add_cat_title, add_cat_search, add_cat_no_results, add_cat_create.

[2026-07-12] ~ | src/constants/types.ts
- Added AddCategory to RootStackParamList and AddCategoryScreenProps.

[2026-07-12] ~ | src/navigation/AppNavigator.tsx
- Added AddCategoryScreen to HomeStack with multilingual title.

[2026-07-12] + | src/components/SearchBar.tsx
- Created reusable search bar component with input, "x" button and text change callback.

[2026-07-12] ~ | src/screens/AddCategoryScreen.tsx
- Created add category screen with header, SearchBar, 4×N category grid filtered by type (expense/income), character containment filtering logic (case-insensitive), empty state with search-not-found icon, and "Create" button in the last grid position (TODO).
- Added search button in the header (headerRight) using useLayoutEffect.

[2026-07-12] ~ | src/screens/AddTransactionScreen.tsx
- Added useRoute to receive categoriaId from AddCategoryScreen.
- Connected onAddMore from CategoryGrid to navigate to AddCategoryScreen passing the active type.

[2026-07-12] ~ | src/constants/types.ts
- Added tipo parameter to AddCategory in RootStackParamList.

[2026-07-12] ~ | src/screens/AddTransactionScreen.tsx
- Added currency symbol (config.divisa) to the right of the amount input.

[2026-07-12] ~ | spec/features/004-pagina-anadir-transaccion/1-spec.md
- Updated "Amount field" section to include the currency symbol to the right of the input.

[2026-07-12] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys for 15 new categories: cat_travel, cat_videogame, cat_game, cat_restaurant, cat_education, cat_family, cat_shopping, cat_clothing, cat_exercise, cat_others, cat_entertainment, cat_gifts, cat_gift, cat_other, cat_interests.

[2026-07-12] ~ | src/data/mockData.ts
- Added 15 new categories (12 expenses + 3 income) with unique icons and colors.

[2026-07-12] ~ | src/i18n/index.ts
- Updated CATEGORIA_I18N_KEYS mapping with the 23 category IDs.

[2026-07-12] ~ | src/database/migrations/002_seed.ts
- Added 15 new categories to SQLite seed data.

[2026-07-12] ~ | src/database/webStorage.ts
- Added 15 new categories to localStorage (web) seed data.

[2026-07-12] ~ | src/screens/AddTransactionScreen.tsx
- Limited category grid to 7 items + "More" button (matches spec: 4×2 = 8 positions).

[2026-07-12] + | src/database/migrations/004_nuevas_categorias.ts
- Created migration 004 to add 15 new categories (12 expenses + 3 income) with INSERT OR IGNORE.

[2026-07-12] ~ | src/database/database.ts
- Updated DATABASE_VERSION to 4 and added seed004 call.

[2026-07-12] ~ | src/database/webStorage.ts
- Added migrateWebCategories function to add the 15 new categories to existing web users.

[2026-07-12] ~ | src/data/mockData.ts, src/database/migrations/002_seed.ts, src/database/migrations/004_nuevas_categorias.ts, src/database/webStorage.ts
- Changed "Ocio" icon from game-controller-outline to musical-notes-outline.
- Changed "Videojuego" icon from gamepad-outline to game-controller-outline.
- Changed "Intereses" icon from percent-outline to wallet-outline.

[2026-07-13] ~ | src/components/ (all .tsx files)
- Renamed TypeScript identifiers from Spanish to English across all components:
  - AccountModal: CuentaConSaldo → AccountWithBalance, saldo → balance, cuentas → accounts, styles
  - BarChart/DonutChart: datos → data, divisa → currency, separador → separator, dato → item
  - CategoryList/CategoryGrid: categorias → categories, categoria → category, styles
  - TypeTabs: activo → active, styles.texto → styles.text
  - PeriodTabs: activo → active, periodos → periods
  - CalendarModal: periodo → period, fecha → date, onSelectFecha → onSelectDate, onSelectRango → onSelectRange, inicioRango → rangeStart, finRango → rangeEnd, fechaTemp → tempDate, textoSubtitulo → subtitleText
  - CalendarPicker: periodo → period, fecha → date, onFechaChange → onDateChange, onRangoChange → onRangeChange
  - DaySelector: hoy → today, ayer → yesterday, anteayer → dayBeforeYesterday, diaSeleccionado → selectedDate, esHoy → isToday, etc.
  - TagSection: Etiqueta → Tag, etiquetas → tags, onCrear → onCreate, busqueda → search, styles
  - CommentInput: comentario → comment
  - PhotoSection: fotoUri → photoUri
  - SearchBar: coloresActivos → activeColors, colores (fondoAlto, borde, texto, textoSuave) → (surface, border, text, textSecondary)
  - calendars/DayPicker: rangoInicio → rangeStart, rangoFin → rangeEnd, enRango → inRange, esBordeInicio → isStartEdge, esBordeFin → isEndEdge, dia → day, esHoy → isToday, hoy → today, año → year, mes → month, styles
  - calendars/MonthGrid: año → year, activo → isActive, hoy → today
  - calendars/MonthNav: año → year, mes → month, esUltimo → isLast, hoy → today
  - calendars/YearNav: año → year, maxAño → maxYear, puedeAvanzar → canAdvance
  - calendars/YearGrid: activo → isActive, añoInicio → startYear, hoy → today
  - calendars/WeekPicker: formatoSemanaCorto → formatShortWeek, año → year, semanas → weeks, seleccionada → isSelected, hoy → today, styles
  - calendars/PeriodPicker: onTempRangoChange → onTempRangeChange, seleccionando → selecting, inicioTemp/finTemp → tempStart/tempEnd, hoy → today

[2026-07-13] ~ | Multiple files
- Fixed TypeScript errors in 8 files:
  - AccountModal: imports Account instead of Cuenta, uses balance/name/icon (SQL column names)
  - AddCategoryScreen: uses getCategoryName instead of obtenerNombreCategoria
  - HomeScreen: uses formatCurrency instead of formatearMoneda, uses config.firstDayOfWeek
  - TransactionsScreen: uses formatCurrency and formatDate instead of formatearMoneda/formatearFecha
  - SettingsScreen: uses config.firstDayOfWeek and updateConfig({ firstDayOfWeek })
  - AddTransactionScreen: fixes props (selectedDate, period, date, onSelectDate, photoUri, selectedTags, onCreate) and Tag interface (name/nombre)
  - CategoryGrid: Category interface uses nombre/icono (SQL column names) to align with database/types

[2026-07-13] ~ | spec/constitution/1-mission.md
- Fixed "archivo o base de datos local" → "local database (SQLite)".
- Moved "savings plan" to future scope section (not implemented).
- Added principles: multilingual support, dark/light theme, accessibility with text scaling.

[2026-07-13] ~ | spec/constitution/2-tech-stack.md
- Replaced AsyncStorage with SQLite (expo-sqlite) + localStorage for web.
- Updated complete file structure: screens, components, database, i18n, hooks, constants, context.
- Updated visual design section: themes.ts with dark+light palettes and English tokens.
- Added conventions: i18n, persistence with platform switching.

[2026-07-13] + | spec/features/007-calculadora/
- Created complete spec for the calculator: 1-spec.md (functional requirements), 2-plan.md (architecture and components), 3-tasks.md (13 tasks in 4 phases + verification).
- Includes: modal with numeric keypad, basic operations, Accept/Cancel buttons, integration with AddTransactionScreen.
- Reusable component for other screens.

[2026-07-13] ~ | spec/constitution/3-roadmap.md
- Added 007-calculadora feature with pending status.

[2026-07-13] ~ | README.md
- Added spec/007-calculadora to the project structure.
- Added "Built-in basic calculator (coming soon)" to the features list.
- Updated SDD features list: 001-007.

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- Moved comment suggestions panel above the comment input.
- Removed KeyboardAvoidingView and onFocus. Implemented Keyboard.addListener('keyboardDidShow') with scrollToEnd after 300ms.
- Added scrollViewRef for programmatic scroll control.
- Added keyboardShouldPersistTaps="handled" to ScrollView.
- Added 200px spacer at the end of content to allow scrolling to the comment input.

[2026-07-13] ~ | src/components/CommentInput.tsx
- Reverted onFocus prop (no longer used, scroll is managed by parent with Keyboard listener).

[2026-07-13] ~ | FinlyApp/app.json
- Removed softwareKeyboardLayoutMode "resize" (caused conflicts, not required).

[2026-07-13] ~ | spec/features/006-pagina-crear-categoria/1-spec.md
- Simplified section 4 (Symbols): 4-column grid with ~40 icons in vertical scroll, removed "..." button and icon catalog reference.
- Simplified section 5 (Color): "+" opens a modal with ~20 colors in a 4×5 grid instead of navigating to a separate screen.

[2026-07-13] ~ | spec/features/006-pagina-crear-categoria/2-plan.md
- Added ColorPickerModal.tsx component to the plan.
- Updated wireframe with dynamic icon grid and color modal.
- Updated icon table: 40 icons instead of 15 + "...".
- Added expanded color table (20 colors) for the modal.
- Replaced catalog/selector i18n keys with modal keys.

[2026-07-13] ~ | spec/features/006-pagina-crear-categoria/3-tasks.md
- Updated T7: IconGrid with 40 icons, vertical scroll, no "...".
- Updated T8: ColorGrid with "+" that opens modal.
- Added T8b: ColorPickerModal with 20 colors in 4×5 grid.
- Updated T9: reference to ColorPickerModal.

[2026-07-13] ~ | spec/features/006-pagina-crear-categoria/1-spec.md, 2-plan.md, 3-tasks.md
- Simplified duplicate validation: globally unique name (regardless of expense/income type).
- Removed validation re-execution when changing type.
- Updated existsByName function: removed type parameter, SQL without AND type=? filter.

[2026-07-13] + | src/i18n/en.ts, es.ts, ca.ts
- Added 17 i18n keys for CreateCategoryScreen: create_cat_title, create_cat_name, create_cat_name_placeholder, create_cat_type, create_cat_expense, create_cat_income, create_cat_symbols, create_cat_color, create_cat_add, create_cat_error_name_empty, create_cat_error_name_duplicate, create_cat_hint_icon, create_cat_hint_color, create_cat_hint_icon_color, create_cat_color_picker_title, create_cat_color_picker_cancel.

[2026-07-13] ~ | src/constants/types.ts
- Added CreateCategory to RootStackParamList and CreateCategoryScreenProps.

[2026-07-13] ~ | src/navigation/AppNavigator.tsx
- Imported and registered CreateCategoryScreen in HomeStack with multilingual title.

[2026-07-13] ~ | src/screens/AddCategoryScreen.tsx
- Connected "Create" button to navigate to CreateCategoryScreen passing the active type.

[2026-07-13] + | src/database/repositories/categoryRepo.ts
- Added existsByName(name: string): Promise<boolean> function for global duplicate validation.

[2026-07-13] + | src/database/webStorage.ts
- Added existsByName(name: string): Promise<boolean> to webCategoryRepo for duplicate validation in localStorage.

[2026-07-13] + | src/components/IconGrid.tsx
- Created icon grid component: 40 Ionicons in 4-column grid, vertical scroll, selection with primary color border.

[2026-07-13] + | src/components/ColorGrid.tsx
- Created color grid component: 7 predefined colors in circular row + "+" button that opens modal.

[2026-07-13] + | src/components/ColorPickerModal.tsx
- Created expanded colors modal: 20 colors in 4×5 grid, selection with checkmark, auto-closes on selection.

[2026-07-13] + | src/screens/CreateCategoryScreen.tsx
- Created create category screen: name input (max 30 chars, duplicate validation with 300ms debounce), expense/income radio type, icon grid, color grid, "Add" button disabled based on validation, dynamic help text.

[2026-07-13] ~ | src/context/AppContext.tsx
- Added refreshCategories() to AppContextType and Provider to reload categories after creating a new one.

[2026-07-13] ~ | src/components/IconGrid.tsx
- Fixed grid from 3 to 4 columns on web: replaced pixel-based calculation with Dimensions.get('window').width by width:'22%' + aspectRatio:1 (same pattern as AddCategoryScreen). Removed unnecessary imports (ScrollView, Dimensions, useFontSize).

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- Fixed "+" button for categories: always visible. With >7 categories navigates to AddCategoryScreen, with ≤7 navigates directly to CreateCategoryScreen.

[2026-07-13] ~ | spec/features/004-pagina-anadir-transaccion/1-spec.md
- Updated section 5 (Category selection): "+" button always visible with conditional behavior based on number of categories. Updated acceptance criteria.

[2026-07-13] ~ | src/components/CategoryGrid.tsx
- Added `addMoreLabel` prop to customize "+" button text (default: "Más").

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- "+" button shows "Crear" when ≤7 categories (navigates to CreateCategoryScreen) and "Más" when >7 (navigates to AddCategoryScreen).

[2026-07-13] ~ | src/components/IconGrid.tsx
- Fixed invalid icon: coffee-outline → cafe-outline (Ionicons 7 uses "cafe").
- Fixed icon centering in cells: added padding:6 and reduced gap from 10 to 8.

[2026-07-13] ~ | src/screens/CreateCategoryScreen.tsx
- Reduced spacing between sections: marginTop from 16 to 12, marginBottom from 8 to 6 on sectionTitle.

[2026-07-13] ~ | src/screens/CreateCategoryScreen.tsx
- Inlined icon grid directly in the screen (same styles as AddCategoryScreen which works on mobile). Removed IconGrid dependency for rendering. CATEGORY_ICONS import is retained for the icon list.

[2026-07-13] ~ | src/screens/CreateCategoryScreen.tsx
- Restructured layout to match AddCategoryScreen: SafeAreaView > View (flex:1) > ScrollView (flex:1) instead of padding in contentContainerStyle. This fixes percentage calculations in grid items on mobile.

[2026-07-13] ~ | src/screens/CreateCategoryScreen.tsx
- Fixed icon centering in grid: replaced aspectRatio:1 + width:'22%' with dynamic calculation using Dimensions.get('window').width. Cells now use calculated fixed width and height, eliminating the aspectRatio bug on mobile.

[2026-07-13] ~ | src/screens/CreateCategoryScreen.tsx
- Fixed responsive grid on web: replaced Dimensions.get('window').width (static) with onLayout on the grid container. cellSize is calculated dynamically from the real grid width, works on mobile and web resize.

[2026-07-13] ~ | FinlyApp/package.json
- Added reanimated-color-picker dependency for dynamic color selection.

[2026-07-13] ~ | src/components/ColorPickerModal.tsx
- Replaced static 20-color modal with full reanimated-color-picker: Panel1 (saturation/brightness), HueSlider, OpacitySlider, Preview with hex format.
- Added OK/Cancel buttons to confirm selection.
- Temporary color synchronization with useEffect when opening modal.

[2026-07-13] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added create_cat_color_picker_ok key for color picker confirmation button.

[2026-07-13] ~ | src/components/ColorPickerModal.tsx
- Fix: Removed onPress={onClose} from overlay (was closing modal when clicking outside the picker on web).
- Fix: Changed onChange to onChangeJS and removed 'worklet' directory (was causing crash on mobile).

[2026-07-13] ~ | src/components/ColorGrid.tsx
- Reduced quick colors from 7 to 6.
- Added circle7 for the picker's custom color (only visible if selectedColor is not in QUICK_COLORS).
- "+" button always in position8.

[2026-07-13] ~ | src/screens/CreateCategoryScreen.tsx
- Selected icon now displays the chosen color (background + icon tint + border) for real-time preview.

[2026-07-13] ~ | src/components/ColorGrid.tsx, src/screens/CreateCategoryScreen.tsx
- Added customColor prop to persist the picker's custom color.
- Custom color circle always visible once chosen (doesn't disappear when selecting another quick color).

[2026-07-13] ~ | spec/features/006-pagina-crear-categoria/1-spec.md, 2-plan.md, 3-tasks.md
- Updated Color section: 6 quick colors + custom circle + "+" button.
- Updated ColorPickerModal: reanimated-color-picker with Panel1 + HueSlider + OpacitySlider + Preview + OK/Cancel.
- Added i18n key create_cat_color_picker_ok in the keys table.

[2026-07-13] ~ | README.md, spec/constitution/2-tech-stack.md
- Added reanimated-color-picker to the stack table in README.md and constitution/2-tech-stack.md.

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- Fix: When returning from CreateCategoryScreen with a new category, auto-scroll to the beginning to see the selected category.

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx, src/components/CommentInput.tsx
- Fix: Removed keyboardDidShow listener that was causing auto-scroll when opening the screen on mobile.
- Added onFocus to CommentInput to scrollToEnd only when the user taps the comment input.

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- Improved amount input UX: now shows "0" as placeholder, clears on focus and shows formatted amount only when there is a value.

[2026-07-13] ~ | spec/features/004-pagina-anadir-transaccion/1-spec.md, spec/constitution/3-roadmap.md
- Updated "Amount field" section with "0" placeholder UX and clear on focus.
- Updated roadmap: dynamic color selector instead of static grid.

[2026-07-13] + | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys for CalculatorModal: calc_title, calc_accept, calc_cancel, calc_error.

[2026-07-13] + | src/utils/calculator.ts
- Created evaluate() function with manual parser that respects operator precedence (+, -, *, /), handles decimals and validates expressions.

[2026-07-13] + | src/components/CalculatorModal.tsx
- Created calculator modal: 5×4 keypad with buttons 0-9, `.`, operators, `=`, `C`, `⌫`. Display with expression and result. Accept/Cancel buttons. Dark/light theme with useConfig.

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- Integrated CalculatorModal: calculator-outline button opens modal, onAccept updates amountRaw with the result.

[2026-07-13] ~ | src/components/CalculatorModal.tsx
- Fix: Replaced SafeAreaView from react-native with react-native-safe-area-context (removes deprecation warning).
- Fix: Web now shows the calculator as a centered popup (overlay + modal with maxWidth 360) instead of fullscreen. Buttons with fixed size (70×50) on web.

[2026-07-13] ~ | src/components/CalculatorModal.tsx
- Fix: Fixed button layout on web: removed aspectRatio on web, added padding to web modal, justify-content center in rows. Empty cells also with fixed size on web.

[2026-07-13] ~ | src/components/CalculatorModal.tsx
- Refactor: Separated styles completely into mobileStyles and webStyles to avoid flex conflicts. Web uses fixed 72×52 buttons, fixed 360px modal.

[2026-07-13] ~ | src/screens/AddTransactionScreen.tsx
- Fix: Calculator result is now validated with parseAmountInput before pasting into the amount field (max 9 integer digits, 2 decimals).

[2026-07-13] ~ | src/utils/calculator.ts
- Fix: Added MAX_VALUE limit (999,999,999.99). Values exceeding the maximum show an error instead of producing scientific notation.

[2026-07-14] + | spec/features/008-pagina-categorias/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created complete spec for the categories page: 1-spec.md (functional requirements), 2-plan.md (architecture and components), 3-tasks.md (9 tasks in 3 phases).
- Includes: Expense/Income tabs, 4×N category grid, "Create" button navigating to CreateCategoryScreen, category press navigating to ModifyCategoryScreen.

[2026-07-14] + | spec/features/009-pagina-modificar-eliminar-categoria/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created complete spec for the modify category page: 1-spec.md (functional requirements), 2-plan.md (architecture and components), 3-tasks.md (16 tasks in 5 phases).
- Includes: current icon + editable name with duplicate validation (excluding current), informative type, icon and color grids with preselection, "Delete" button with double modal (confirmation + destination category selection for transaction reassignment), "Save" button.

[2026-07-14] ~ | spec/constitution/3-roadmap.md
- Updated roadmap: 007-calculadora marked as completed. Added 008-pagina-categorias and 009-pagina-modificar-eliminar-categoria with pending status.

[2026-07-14] ~ | src/constants/types.ts, src/navigation/AppNavigator.tsx, src/screens/CategoriesScreen.tsx (+)
- Implemented 008-pagina-categorias feature:
  - Added `Categories` and `ModifyCategory` to RootStackParamList in types.ts.
  - Created CategoriesScreen.tsx with header (hamburger + title), TypeTabs, 4×N grid, "Create" button.
  - Added CategoriesScreen to HomeStack in AppNavigator.tsx.
  - Moved "Categories" DrawerItem out of "Coming soon" and connected to real navigation.
  - DrawerItem navigates to CategoriesScreen; grid navigates to CreateCategoryScreen (existing) or ModifyCategoryScreen (coming soon).

[2026-07-14] ~ | src/navigation/AppNavigator.tsx
- Fix: Home DrawerItem now navigates to 'Main' with { screen: 'Home' } to reset the stack when pressing "Home" from nested screens (e.g., Categories).

[2026-07-14] + | src/screens/ModifyCategoryScreen.tsx
- Implemented 009-pagina-modificar-eliminar-categoria feature:
  - Full screen with current icon + editable name, duplicate validation excluding current category, informative type, icon grid, color grid and "Save" button.
  - Deletion flow with double modal: delete confirmation + destination category selection (radio + icon + name).
  - Transaction reassignment via transactionRepository.reassignCategory.

[2026-07-14] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added 10 i18n keys for ModifyCategoryScreen: modify_cat_title, modify_cat_type, modify_cat_delete, modify_cat_save, modify_cat_delete_confirm_title, modify_cat_delete_confirm_message, modify_cat_delete_confirm_cancel, modify_cat_delete_confirm_delete, modify_cat_select_title, modify_cat_select_cancel, modify_cat_select_confirm.

[2026-07-14] ~ | src/database/repositories/categoryRepo.ts, src/database/webStorage.ts
- Modified existsByName to accept optional excludeId parameter that excludes the current category from duplicate checks.

[2026-07-14] ~ | src/database/repositories/transactionRepo.ts, src/database/webStorage.ts
- Added reassignCategory(oldCategoryId, newCategoryId) function to reassign transactions from one category to another.

[2026-07-14] ~ | src/navigation/AppNavigator.tsx
- Added ModifyCategoryScreen to HomeStack with multilingual title.

[2026-07-14] ~ | src/screens/ModifyCategoryScreen.tsx
- Added visual empty name validation: displays red error message "Enter a category name" below the input when name is empty, in addition to disabling the Save button.

[2026-07-14] + | spec/features/010-app-logo/
- Created complete spec for the custom Finly logo with 6 PNG assets.

[2026-07-14] ~ | FinlyApp/assets/ (6 files)
- Replaced generic Expo icons with the custom Finly logo.

[2026-07-14] ~ | FinlyApp/app.json
- Added splash section with image, resizeMode: contain and backgroundColor: #0F172A.

[2026-07-14] ~ | docs/programming-concepts.md
- Added sections: App icon, Android adaptive icon, Splash screen, Favicon.

[2026-07-14] ~ | src/navigation/AppNavigator.tsx
- Added logo (icon.png) in the Drawer header next to "Finly" text: Image 36×36 with borderRadius 10, flexDirection row, gap 12.

[2026-07-14] - | FinlyApp/dist/
- Removed web cache (dist/) to force favicon regeneration with the new logo.

[2026-07-14] ~ | src/context/ConfigContext.tsx
- Added dynamic web scrollbar: syncs scrollbar colors (thumb + track) with the active theme (dark/light) via CSS injected into the head.

[2026-07-14] ~ | App.tsx
- Added SplashScreen component with logo (80×80), "Finly" text (primary color) and ActivityIndicator.
- Replaced simple loading state with full splash. Works on web and native.
- Added minimum splash time of 2 seconds (MIN_SPLASH_MS = 2000) so it's visible even if the DB loads quickly.
- Improved splash animation: logo fade-in + scale-up with spring, text fade-in with delay, subtle continuous pulse on the logo, and fade-out + scale-up on exit.
- Increased MIN_SPLASH_MS to 3000ms. Logo fade-in 800ms with more bounce. Text fade-in 600ms with 500ms delay.
- Replaced circular pulse with linear progress bar that fills left to right (120px, 2px height, cyan on gray track).

[2026-07-14] ~ | src/context/ConfigContext.tsx, src/database/repositories/configRepo.ts, src/database/webStorage.ts
- Added categoryIconShape field ('square' | 'circle', default 'square') to Config type and both repositories (SQLite + web).

[2026-07-14] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys: settings_category_icon_shape, shape_square, shape_circle.

[2026-07-14] ~ | src/screens/SettingsScreen.tsx
- Added "Category appearance" section with Square/Circle selector.

[2026-07-14] ~ | src/components/CategoryGrid.tsx, src/components/CategoryList.tsx, src/components/IconGrid.tsx
- Updated to read config.categoryIconShape and apply dynamic borderRadius (12 square / 999 circle).

[2026-07-14] ~ | src/screens/CategoriesScreen.tsx, src/screens/AddCategoryScreen.tsx, src/screens/CreateCategoryScreen.tsx, src/screens/ModifyCategoryScreen.tsx
- Updated category grids and previews to use the configured shape (square/circle).

[2026-07-14] ~ | spec/features/011-pagina-cuentas/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Added floating "+" button (FAB) in the bottom-right corner that navigates to CreateAccountScreen (013).
- Added optional second row for note (description) below the name in each account. Main row always has 3 columns (icon, name, balance); second row only visible if account has a note, text in secondary color and smaller size.
- Updated navigation flow, wireframe and acceptance criteria.

[2026-07-14] ~ | spec/features/012-modificar-cuenta/ → spec/features/012-pagina-modificar-eliminar-cuenta/
- Renamed folder to be consistent with naming convention (012-pagina-modificar-eliminar-cuenta).

[2026-07-14] + | spec/features/013-pagina-crear-cuenta/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created complete spec for the create account page: 1-spec.md (functional requirements), 2-plan.md (architecture and components), 3-tasks.md (10 tasks in 4 phases).
- Includes: name with validation (empty + duplicate), icon grid (~20 financial icons) with dynamic color, color grid (6 predefined + picker), optional note (200 chars), "Create" button with validation.

[2026-07-14] ~ | spec/constitution/3-roadmap.md
- Renamed 012-modificar-cuenta → 012-pagina-modificar-eliminar-cuenta. Added 013-pagina-crear-cuenta with pending status.

[2026-07-14] ~ | spec/features/012-pagina-modificar-eliminar-cuenta/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Standardized with 013-pagina-crear-cuenta:
  - Added complete table of ~20 icons (previously only referenced).
  - Added icon background color behavior when changing selected color.
  - Explicit Color section with table of 6 colors + "+" and modal details (previously only referenced "same structure as 006 and 009").
  - Added `modify_account_error_empty` i18n key in plan.
  - Updated T8 to indicate icon list is shared with 013.
  - Updated T9 to mention icon background color change.

[2026-07-14] ~ | spec/features/012-pagina-modificar-eliminar-cuenta/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Added name duplicate validation (excluding current account, 300ms debounce).
- Changed Color section: 8-column grid (6 predefined + conditional custom circle + "+"). Custom circle only shown if current color doesn't match any of the 6 predefined.
- "Save" button disabled if name is empty or duplicate, with dynamic help text.
- Added i18n keys `modify_account_error_empty` and `modify_account_error_duplicate`.
- Reuses `existsByName(name, excludeId)` function from `accountRepo` (created in 013).

[2026-07-14] ~ | spec/features/009-pagina-modificar-eliminar-categoria/1-spec.md
- Fixed "same structure as 006" reference → explicit 8-column explanation.
- Added: if current color matches one of the 6 predefined, that circle is marked as selected.
- Added: when selecting an icon, the icon background color changes to the selected color (consistency with 012).

[2026-07-14] ~ | spec/features/013-pagina-crear-cuenta/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated `existsByName` function to accept optional `excludeId` parameter (used in 012 to exclude the current account).

[2026-07-14] + | spec/features/011-pagina-cuentas/ (implementation)
- Implemented AccountsScreen.tsx (011): header with hamburger menu, "Total" section with total balance (green/red), FlatList of accounts with icon + name + note + balance, FAB "+" navigating to CreateAccountScreen, empty state.
- Added i18n keys `accounts_total` and `accounts_empty` in en.ts, es.ts, ca.ts.
- Added `Accounts` to `RootStackParamList` + `AccountsScreenProps` in types.ts.
- Added `CreateAccount` and `ModifyAccount` to `RootStackParamList` as placeholder routes for forward navigation.
- Added `description?: string` field to `Account` interface in database/types.ts (compatible with migration 006 from 012).
- Updated AppNavigator.tsx: AccountsScreen added to HomeStack, "Accounts" DrawerItem connected to navigate to AccountsScreen.
- All texts are multilingual (es/en/ca).
- TypeScript and ESLint pass clean.

[2026-07-14] + | docs/programming-concepts.md
- Added "Development tools" section with ESLint concept (static analysis, execution, relation to TypeScript).

[2026-07-14] ~ | FinlyApp/src/screens/AccountsScreen.tsx
- Total balance centered in the Total section.

[2026-07-14] ~ | FinlyApp/src/navigation/AppNavigator.tsx
- Moved "Accounts" DrawerItem alongside the rest of implemented items (before the separator).
- Removed "FUTURE FEATURES" section and its separator.
- Changed "Accounts" label color from `textSecondary` to `text` (consistency with the rest).

[2026-07-14] + | spec/features/012-pagina-modificar-eliminar-cuenta/ (implementation)
- Implemented ModifyAccountScreen.tsx (012): editable name (0/30, empty + duplicate validation with 300ms debounce), 4-column icon grid (~20 financial icons, preselected), 8-column color grid via ColorGrid (6 predefined + conditional custom + "+"), ColorPickerModal, multiline note (0/200), Save button.
- Added i18n keys: `modify_account_title`, `modify_account_name`, `modify_account_note`, `modify_account_save`, `modify_account_error_empty`, `modify_account_error_duplicate`, `create_account_symbols`, `create_account_color` (en/es/ca).
- Created migration 006 (`006_account_description.ts`): `ALTER TABLE accounts ADD COLUMN description TEXT DEFAULT ''`.
- Updated `database.ts`: `DATABASE_VERSION` from 5 to 6, import + execution of `migrate006`.
- Added `description` field to `accountRepo.update()` and `accountRepo.create()` (native).
- Added `existsByName(name, excludeId?)` function to `accountRepo` (native) and `webAccountRepo` (web).
- Created `constants/accountIcons.ts` with 19 unique financial icons (shared with 013).
- Registered `ModifyAccountScreen` in `AppNavigator.tsx` (HomeStack).

[2026-07-14] + | spec/features/013-pagina-crear-cuenta/ (implementation)
- Implemented CreateAccountScreen.tsx (013): editable name (0/30, placeholder, empty + duplicate validation with 300ms debounce), 4-column icon grid (ACCOUNT_ICONS shared), 8-column color grid via ColorGrid + ColorPickerModal, multiline note (0/200), Create button.
- Added i18n keys: `create_account_title`, `create_account_name`, `create_account_note`, `create_account_button`, `create_account_error_empty`, `create_account_error_duplicate`, `create_account_error_icon`, `create_account_error_color`, `create_account_error_icon_color` (en/es/ca).
- Registered `CreateAccountScreen` in `AppNavigator.tsx` (HomeStack).
- Create button disabled if name, icon or color is missing (or duplicate name). Dynamic help text by priority.
- Updated spec013: icons corrected to match `constants/accountIcons.ts` (6 replacements: bank→home, savings→shield, account-balance→layers, credit-card→scan, money→swap-horizontal, cash-dup→storefront).

[2026-07-14] ~ | AppContext.tsx, CreateAccountScreen.tsx, ModifyAccountScreen.tsx, 011 spec
- Added `refreshAccounts()` method to `AppContext` (re-fetch accounts from repository). Exposed in `AppContextType` interface and provider value.
- CreateAccountScreen and ModifyAccountScreen call `await refreshAccounts()` after creating/modifying an account so the HomeScreen list (AccountModal) updates immediately.
- Updated "Persistence" section in `spec/features/011-pagina-cuentas/1-spec.md` with note about mandatory refresh after mutations.

[2026-07-14] ~ | formatters.ts, 011 spec
- Fixed `formatCurrency()` in `src/utils/formatters.ts`: added `Math.round(abs * 100) / 100` before extracting integer and decimal parts to prevent floating point errors producing 3 decimals (e.g., "999,100" instead of "999,10").
- Added non-functional requirement in `011 spec`: "Monetary format: all amounts displayed with max 2 decimals".
- Added acceptance criterion in `011 spec`: total balance with max 2 decimals.

[2026-07-14] + | spec/features/012-pagina-modificar-eliminar-cuenta/ (spec delete account)
- Added "6. Delete Button" section in `1-spec.md`: cascading delete with a single confirmation modal (interpolated account name, warning message, Cancel/Delete).
- Updated objective in `1-spec.md` to mention deletion with cascading delete.
- Added non-functional requirement about cascading delete in `1-spec.md`.
- Added 3 acceptance criteria for the deletion flow in `1-spec.md`.
- Added 5 i18n keys (`modify_account_delete*`) in `2-plan.md`.
- Added `transactionRepo.deleteByAccountId` to repo changes list in `2-plan.md`.
- Updated navigation diagram in `2-plan.md` with deletion route.
- Added tasks T8 (repo deleteByAccountId), T12 (delete button + modal) in `3-tasks.md`. Total: 14 tasks.

[2026-07-14] + | ModifyAccountScreen.tsx, transactionRepo.ts, webStorage.ts, i18n/
- Implemented "Delete" button in ModifyAccountScreen (012): red button with trash icon before Save button, confirmation modal with interpolated account name, transaction deletion message, Cancel/Delete.
- Added `deleteByAccountId(id)` to `transactionRepo.ts` (SQL: `DELETE FROM transactions WHERE account_id = ?`) and `webStorage.ts` (filter out transactions).
- Added 5 i18n keys in en.ts, es.ts, ca.ts: `modify_account_delete`, `modify_account_delete_confirm_title`, `modify_account_delete_confirm_message`, `modify_account_delete_confirm_cancel`, `modify_account_delete_confirm_delete`.

[2026-07-14] ~ | spec/features/009 and 012 (rename folders)
- Renamed folder `009-pagina-modificar-categoria` → `009-pagina-modificar-eliminar-categoria`.
- Renamed folder `012-pagina-modificar-cuenta` → `012-pagina-modificar-eliminar-cuenta`.
- Updated titles in `1-spec.md`, `2-plan.md`, `3-tasks.md` of both features (added "/eliminar").
- Updated references in `spec/constitution/3-roadmap.md` (4 occurrences).
- Updated references in `docs/registro-cambios.md` (11 historical occurrences).

[2026-07-14] ~ | spec/features/004 (rename folder)
- Renamed folder `004-pagina-transaccion` → `004-pagina-anadir-transaccion`.
- Updated references in `spec/constitution/3-roadmap.md` (2 occurrences) and `docs/registro-cambios.md` (5 historical occurrences).

[2026-07-14] + | spec/features/014-pagina-transacciones-por-pagina-inicial/ (new spec)
- Created spec `014-pagina-transacciones-por-pagina-inicial` for the filtered transaction list screen.
- `1-spec.md`: account selector with modal, sorting by date/amount with ASC/DESC toggle, list grouped by day, FAB "+", 16 acceptance criteria.
- `2-plan.md`: plan with AccountSelector, SortToggle, TransactionGroup components. Rewrite of existing TransactionsScreen.
- `3-tasks.md`: 11 tasks in 4 phases.
- Added entry in `spec/constitution/3-roadmap.md`.

[2026-07-14] + | spec/features/014-pagina-transacciones-por-pagina-inicial/ (implementation)
- Implemented TransactionsScreen.tsx (014): complete rewrite with AccountSelector, SortToggle, SectionList grouped by day, FAB "+".
- Created AccountSelector.tsx component: trigger row with active account name + modal with account list (radio buttons + name + balance), Cancel/Select.
- Created SortToggle.tsx component: 2-option toggle (By date / By amount) with direction button (↓/↑) for ASC/DESC.
- Created TransactionGroup.tsx component: section with date header and transaction list (category icon, name, description, colored amount).
- Added i18n keys: `select_account`, `cancel`, `confirm`, `sort_date`, `sort_amount` in en/es/ca.
- Updated types.ts: Transactions params now include `period`, `startDate`, `endDate` in addition to `categoryId` and `type`.
- Updated HomeScreen: `handleCategoryPress` calculates active period date range and passes ISO parameters to Transactions.

[2026-07-14] ~ | spec/features/014-pagina-transacciones → 014-pagina-transacciones-por-pagina-inicial (rename)
- Renamed folder `014-pagina-transacciones` → `014-pagina-transacciones-por-pagina-inicial`.
- Updated titles in `1-spec.md`, `2-plan.md`, `3-tasks.md` (added "(desde página inicial)").
- Updated references in `spec/constitution/3-roadmap.md` and `docs/registro-cambios.md`.

[2026-07-14] + | spec/features/015-pagina-transacciones-por-menu-hamburguesa/ (new spec)
- Created spec `015-pagina-transacciones-por-menu-hamburguesa` for the transaction list screen accessible from the hamburger menu.
- `1-spec.md`: no category or period filters, shows all transactions, account selector, sorting, FAB "+", 17 acceptance criteria.
- `2-plan.md`: reuses TransactionsScreen from 014 (no code changes).
- `3-tasks.md`: 7 verification tasks (no new implementation).
- Added entry in `spec/constitution/3-roadmap.md`.

[2026-07-14] ~ | src/screens/TransactionsScreen.tsx (bug fix)
- Fixed bug: `transactions` from `useApp()` was filtered by `activeAccount`, so changing account in the selector didn't show other accounts' transactions.
- TransactionsScreen now loads all transactions directly from `transactionRepository.list()` (no `account_id` filter) and filters locally by `selectedAccountId`.

[2026-07-15] + | src/hooks/useTransactionFilters.ts (new hook)
- Created `useTransactionFilters` hook to encapsulate shared filtering, sorting and grouping logic for transactions.
- Parameters: `categoryId`, `startDate`, `endDate`, `selectedAccountId`, `sortBy`, `sortDirection`.
- Result: `allTransactions`, `filtered`, `sections`.

[2026-07-15] ~ | src/screens/TransactionsScreen.tsx (014 — new header)
- Header rewrite: removed duplication with Stack navigator header (`headerShown: false`).
- New header: back arrow + category icon + category name (row 1) + formatted total + period + selected account (row 2).
- Uses `useTransactionFilters` hook instead of inline logic.

[2026-07-15] + | src/screens/AllTransactionsScreen.tsx (015 — new screen)
- Created `AllTransactionsScreen` for hamburger menu access.
- Simple header: back arrow + "Transactions".
- Reuses `AccountSelector`, `SortToggle`, `TransactionGroup` and `useTransactionFilters`.
- Loads all transactions without category or period filters.

[2026-07-15] ~ | src/constants/types.ts
- Added `AllTransactions: undefined` to `RootStackParamList`.
- Added `AllTransactionsScreenProps` type.

[2026-07-15] ~ | src/navigation/AppNavigator.tsx
- Imported and registered `AllTransactionsScreen` in HomeStack with `headerShown: false`.
- Updated "Transactions" DrawerItem to navigate to `'Main', { screen: 'AllTransactions' }`.

[2026-07-15] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added `period_custom` key (Custom / Personalizado / Personalitzat).

[2026-07-15] ~ | spec/features/014-pagina-transacciones-por-pagina-inicial/1-spec.md
- Updated section 1 (Access and navigation): custom header with category icon + name + total + period + account.
- Updated acceptance criteria to reflect the new header.

[2026-07-15] ~ | spec/features/015-pagina-transacciones-por-menu-hamburguesa/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated spec to reference `AllTransactionsScreen` instead of reusing `TransactionsScreen`.
- Added shared components and shared hook in non-functional requirements.
- Updated plan with files to create/modify.
- Updated tasks (T1-T5 as completed, T6-T10 pending).

[2026-07-15] ~ | src/utils/formatters.ts, src/context/AppContext.tsx, src/screens/HomeScreen.tsx
- Extracted `formatDateForDB` function from AppContext to `src/utils/formatters.ts` (shared utility).
- Removed local `formatDateForDB` definition from AppContext, now imported from formatters.
- Fixed bug: `HomeScreen.handleCategoryPress` used `toISOString()` to pass dates to Transactions, but the DB stores dates as `YYYY-MM-DD HH:MM:SS`. The format difference (T vs space, UTC timezone) caused SQLite string comparison to fail, resulting in 0 transactions shown for the "Day" period.

[2026-07-15] + | docs/programming-concepts.md
- Added "Date Formats and SQLite String Comparison" concept documenting the date format bug and its solution.

[2026-07-15] ~ | src/screens/HomeScreen.tsx
- Fixed bug: `handleCategoryPress` used `new Date()` (always current date) instead of the user's `selectedDate`. When navigating to Transactions with a past date, the screen queried the current date instead of the selected one, resulting in an empty list.

[2026-07-15] ~ | src/screens/TransactionsScreen.tsx
- Category total in header: dynamic color (green if ≥ 0, red if < 0) and "+" prefix for positive values.
- Fixed total sign: expenses are subtracted (`-t.amount`) to align with HomeScreen pattern.

[2026-07-15] ~ | src/components/SortToggle.tsx
- Added `flexShrink: 1` to SortToggle container to prevent overflow when both options ("By date" + "By amount") don't fit in the available space.

[2026-07-15] ~ | src/screens/TransactionsScreen.tsx, src/screens/AllTransactionsScreen.tsx
- Added `flexWrap: 'wrap'` and `gap: 8` to the controls container so SortToggle wraps to the next line when it doesn't fit alongside AccountSelector.

[2026-07-15] ~ | src/screens/TransactionsScreen.tsx, src/screens/AllTransactionsScreen.tsx
- Changed controls layout from row (`flexDirection: row`) to column: AccountSelector and SortToggle now go in separate rows with `gap: 8`, preventing sort labels from overflowing horizontally.

[2026-07-15] ~ | src/screens/AllTransactionsScreen.tsx
- Reverted to using AccountSelector + SortToggle in the same row (same pattern as TransactionsScreen).
- Added period total below AccountSelector (green/`+` if ≥ 0, red/`-` if < 0).

[2026-07-15] ~ | spec/features/014-pagina-transacciones-por-pagina-inicial/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated spec to reflect final implementation: Stack navigator header (not custom), category section with icon + name + colored total, centered FAB.

[2026-07-15] ~ | spec/features/015-pagina-transacciones-por-menu-hamburguesa/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated spec to reflect final implementation: total balance below AccountSelector, centered FAB, Stack navigator header.

[2026-07-15] ~ | src/screens/HomeScreen.tsx, spec/features/015-pagina-transacciones-por-menu-hamburguesa/
- Statistics icon in HomeScreen now navigates to AllTransactions instead of Transactions.
- Updated spec 015 to document both access points (drawer + HomeScreen icon).

[2026-07-15] ~ | src/screens/TransactionsScreen.tsx, src/screens/AllTransactionsScreen.tsx, src/navigation/AppNavigator.tsx, src/i18n/en.ts, es.ts, ca.ts
- AllTransactionsScreen title changed from "Transacciones" to "Todas las transacciones" (multilingual: es: "Todas las transacciones", en: "All transactions", ca: "Totes les transaccions").
- Added i18n key `nav_all_transactions` in en.ts, es.ts, ca.ts.
- AllTransactions header icon changed from `stats-chart-outline` to `list-outline`.
- Restructured layout of both transaction screens: added `View.container(flex:1)` between SafeAreaView and all content (same pattern as HomeScreen, AccountsScreen, CategoriesScreen).
- Removed `keyboardSpacer` (200px always visible on Android that consumed flex space from SectionList).
- SectionList is now a direct child of the container View (no unnecessary wrapper View).
- Removed `Platform` import from both screens.

[2026-07-15] ~ | spec/features/014-pagina-transacciones-por-pagina-inicial/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Added `SafeAreaView > View.container(flex:1) > [categoryInfo, controls, SectionList, FAB(absolute)]` layout structure in non-functional requirements, plan and tasks.

[2026-07-15] ~ | spec/features/015-pagina-transacciones-por-menu-hamburguesa/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated title from "Transacciones" to "Todas las transacciones" in spec, plan and tasks.
- Added `SafeAreaView > View.container(flex:1) > [controls, SectionList, FAB(absolute)]` layout structure in non-functional requirements and plan.
- Updated header icon from `stats-chart-outline` to `list-outline`.

[2026-07-15] ~ | spec/constitution/3-roadmap.md
- Updated status of 011, 012, 013, 014 and 015 from "pending" to "completed".
- Updated descriptions of 014 and 015 to reflect final implementation (container layout, "All transactions" title, independent AllTransactionsScreen).

[2026-07-15] ~ | src/screens/HomeScreen.tsx
- Added account icon (24×24 circular with background color) in the HomeScreen header.
- Removed `textTransform: 'uppercase'` and `letterSpacing: 1` from the account name.
- Added "+" prefix to total balance when positive (consistency with other screens).
- Account name font size changed from fs(12) to fs(14) (consistency with AccountSelector).

[2026-07-15] + | docs/programming-concepts.md
- Added "Typography and font sizes" section: `fs()` scaling system, size table by element, font weights, style conventions by UI type (names, totals, headers, buttons).

[2026-07-15] ~ | src/screens/AccountsScreen.tsx
- Fix: added "+" prefix to each account balance and total when value is positive (consistency with HomeScreen, TransactionsScreen and AllTransactionsScreen).

[2026-07-15] ~ | spec/constitution/2-tech-stack.md
- Expanded "Visual Design" section with complete "Typography" subsection: `fs()` scaling system, size table by element (12 levels), font weights, monetary format conventions and account name conventions.

[2026-07-15] ~ | spec/constitution/2-tech-stack.md
- Complete file tree update: added 7 screens, 7 components, 1 hook, 1 utility, 1 constant and 1 missing migration.
- Fixed dependency: added `@expo/vector-icons` (Ionicons) and corrected "no external UI library".
- Added navigation and animation dependencies: `@react-navigation/*`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-screens`, `react-native-safe-area-context`.
- Documented `DATABASE_VERSION = 6` in `database.ts` description.

[2026-07-15] ~ | README.md
- Added `@expo/vector-icons` (Ionicons) to the stack table.
- Updated file tree: +6 screens, +3 components, +1 hook, +1 constant, +1 migration, +8 specs.
- Expanded features list: account management, category listing/editing, reusable account selector, transaction sorting, all transactions screen.

[2026-07-15] ~ | src/screens/AccountsScreen.tsx, TransactionsScreen.tsx, AllTransactionsScreen.tsx
- AccountsScreen: centered FAB (`alignSelf: 'center'` instead of `right: 24`).
- TransactionsScreen and AllTransactionsScreen: "+" icon color changed from `#FFFFFF` to `c.background` (consistency with AccountsScreen and HomeScreen, adaptable to dark/light theme).

[2026-07-15] ~ | src/screens/AllTransactionsScreen.tsx
- Added `headerLeft` with hamburger icon (`menu-outline`) using `DrawerActions.openDrawer()` (consistency with AccountsScreen and CategoriesScreen).

[2026-07-15] ~ | src/navigation/AppNavigator.tsx
- AllTransactions header icon changed from `list-outline` to `stats-chart-outline` (consistency with TransactionsScreen).

[2026-07-15] ~ | src/screens/HomeScreen.tsx, AccountsScreen.tsx, TransactionsScreen.tsx, AllTransactionsScreen.tsx
- Unified FAB "+" across all 4 screens: centered (`alignSelf: 'center'`), `bottom: 56`, `Ionicons "add"` icon with `c.background` color, consistent shadow.
- HomeScreen: changed from `<Text>+</Text>` to `<Ionicons>`, centered, removed `Platform.select` and `fabText`.
- TransactionsScreen and AllTransactionsScreen: removed `View.container` wrapper, FAB is direct child of SafeAreaView.

[2026-07-15] ~ | spec/features/011-pagina-cuentas/1-spec.md
- Updated FAB: from "bottom-right corner" to "centered", added position details (`bottom: 56`) and icon color (`c.background`).

[2026-07-15] ~ | spec/features/001-pagina-inicial/1-spec.md
- Expanded FAB description: centered position, `bottom: 56`, `Ionicons "add"` icon, `c.background` color.

[2026-07-15] ~ | spec/features/014-pagina-transacciones-por-pagina-inicial/ and 015-pagina-transacciones-por-menu-hamburguesa/
- Updated layout structure: removed `View.container(flex:1)`, FAB is direct child of SafeAreaView.

[2026-07-15] + | Feature: Account appearance (square/circle)
- Added `accountIconShape: 'square' | 'circle'` to Config interface and defaults in ConfigContext, configRepo, webStorage.
- Added "Account appearance" section in SettingsScreen with inline selector (Square/Circle).
- Added i18n keys `settings_account_icon_shape` in es/en/ca.
- Updated 7 components to use `config.accountIconShape`: AccountsScreen, HomeScreen, AccountSelector (trigger + modal), AccountModal, CreateAccountScreen, ModifyAccountScreen.
- Updated spec 003: added section 2.7, acceptance criterion, tasks T25-T27.

[2026-07-15] + | spec/features/017-pagina-modificar-transaccion/
- Created complete spec for the modify transaction page: 1-spec.md (functional requirements), 2-plan.md (architecture and components), 3-tasks.md (17 tasks in 6 phases).
- Includes: preloading current transaction data, category grid with current category in first position, reuse of all AddTransaction components, "Save" button calling update().

[2026-07-15] + | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys: modify_title, modify_save, modify_error_title, modify_error_message.

[2026-07-15] ~ | src/screens/ModifyTransactionScreen.tsx
- Replaced TODO placeholder with full implementation: modification form preloaded with transaction data.
- Same components as AddTransactionScreen (TypeTabs, CalculatorModal, AccountModal, CategoryGrid, DaySelector, TagSection, CommentInput, PhotoSection).
- Current category shown in first position of the grid.
- "Save" button with validation (category + amount > 0 + day + account).
- On save: transactionRepository.update() + refresh() + goBack().

[2026-07-15] ~ | src/screens/AddTransactionScreen.tsx
- Exported consumePendingCategory() function for use by ModifyTransactionScreen.

[2026-07-15] ~ | src/navigation/AppNavigator.tsx
- ModifyTransactionScreen title changed from details_edit to modify_title.

[2026-07-16] ~ | FinlyApp/app.json
- Removed `developmentClient: { silentLaunch: true }` configuration that forced EAS to use `expo run:android` (full native build from scratch) instead of the standard managed workflow. This configuration was causing C++ compilation errors with `react-native-worklets` during the Gradle build.

[2026-07-16] ~ | FinlyApp/package.json
- Removed `expo-dev-client` (not needed for preview builds, was modifying native configuration).
- Removed `react-native-worklets` (was causing C++ compilation errors in Gradle).
- Added `hermes-compiler@0.15.1` (required by build.gradle generated by expo prebuild; not included in react-native@0.81.5).
- Added `expo-font@~14.0.12` to deduplicate expo-font (prevents conflict with expo-font@57 from @expo/vector-icons).
- Fixed `@types/react` from `~19.2.2` to `~19.1.10` (version expected by SDK 54).
- Fixed `typescript` from `~6.0.3` to `~5.9.2` (version expected by SDK 54).
- Regenerated `package-lock.json` with npm 10.x for EAS Build compatibility.

[2026-07-16] ~ | src/database/migrations/002_seed.ts
- Changed `INSERT` to `INSERT OR IGNORE` in all seed statements (users, accounts, categories, transactions) to prevent UNIQUE constraint errors when reinstalling the APK without clearing the database.

[2026-07-16] ~ | src/database/migrations/005_english_schema.ts
- Added `IF NOT EXISTS` to all `CREATE TABLE` statements to prevent "table already exists" on fresh installs (tables are already created in migration 001).
- Added guard that checks if the `usuarios` (Spanish) table exists before running the data migration. On fresh installs, old tables don't exist and the data migration is correctly skipped.

[2026-07-16] ~ | App.tsx
- Added visible error text on the database error screen (`dbError`) to facilitate debugging on APK.

[2026-07-16] ~ | README.md
- Added "Generate Android APK" section with complete instructions: requirements (EAS CLI, expo.dev account), `eas build --platform android --profile preview` command, APK installation on phone, and notes on preview/production APK differences and independent database.

[2026-07-16] ~ | src/i18n/index.ts, src/screens/ModifyCategoryScreen.tsx
- Fix: category name in ModifyCategoryScreen now uses the translated i18n name for default categories instead of the raw English DB name. Added `getDefaultEnglishName()` and `getDisplayCategoryName()` helpers to i18n/index.ts. `getDisplayCategoryName()` checks if the stored name matches the default English name: if so, it returns the i18n translation; otherwise (user has customized the name), it returns the stored name.

[2026-07-16] ~ | 10 files: src/context/AppContext.tsx, src/components/CategoryGrid.tsx, src/components/TransactionGroup.tsx, src/screens/AddCategoryScreen.tsx, src/screens/CategoriesScreen.tsx, src/screens/TransactionDetailsScreen.tsx, src/screens/TransactionsScreen.tsx, src/screens/ModifyCategoryScreen.tsx
- Replaced all `getCategoryName(cat.id) || cat.name` fallback pattern with `getDisplayCategoryName(cat)` across the entire codebase. Fixes the bug where custom-renamed default categories still showed the translated i18n name in category grids, transaction lists, and detail screens.

[2026-07-16] ~ | 7 files: src/components/AccountSelector.tsx, src/components/AccountModal.tsx, src/components/CategoryGrid.tsx, src/components/TagSection.tsx, src/screens/AccountsScreen.tsx, src/context/AppContext.tsx, src/database/webStorage.ts
- Translated remaining Spanish variable names to English: `saldo` → `balance`, `nombre` → `categoryName`/`name`, `ahora` → `now`, `actual` → `current`.

[2026-07-16] ~ | src/database/migrations/001_initial.ts
- Added `description TEXT DEFAULT ''` column to accounts table (absorbed from deleted migration 006).

[2026-07-16] - | src/database/migrations/005_english_schema.ts
- Deleted. Contained redundant table creation (duplicated 001) and Spanish-to-English data migration logic no longer needed.

[2026-07-16] - | src/database/migrations/006_account_description.ts
- Deleted. Description column merged into 001_initial.ts.

[2026-07-16] ~ | src/database/database.ts
- Removed imports and calls for migrations 005 and 006. Removed startup icon fixups. Set `DATABASE_VERSION = 4`.

[2026-07-16] ~ | src/database/webStorage.ts
- Removed `migrateWebStorage()` (Spanish localStorage key migration) and `migrateWebCategories()` (icon fixups). Simplified `initWebStorage()` to only seed data on first load.

[2026-07-16] ~ | src/database/migrations/002_seed.ts
- Cleaned seed data for production: 1 user ("User"), 1 account ("My Wallet", €0), 31 universal categories (10 income + 19 expense). Removed all 10 mock transactions and 2 test accounts (Bank, Savings).

[2026-07-16] ~ | src/database/webStorage.ts
- Cleaned seed data to match 002_seed.ts: 1 account ("My Wallet"), 31 categories, 0 transactions. Removed mock transactions and duplicate accounts.

[2026-07-16] - | src/database/migrations/004_new_categories.ts
- Deleted. Categories now consolidated in 002_seed.ts.

[2026-07-16] - | src/data/mockData.ts
- Deleted. Legacy mock data file (mockAccounts, mockCategories, mockTransactions) never imported anywhere.

[2026-07-16] ~ | src/database/migrations/003_config.ts, src/database/repositories/configRepo.ts, src/database/webStorage.ts
- Changed default language from 'es' (Spanish) to 'en' (English) in config defaults.

[2026-07-16] ~ | src/database/migrations/002_seed.ts, src/database/webStorage.ts
- Fix: renumbered category IDs to match CATEGORY_I18N_KEYS in i18n/index.ts. Old IDs caused getDefaultEnglishName() to return wrong names when saving categories (e.g., Food saved as "Housing").

[2026-07-16] ~ | src/i18n/index.ts
- Fix: removed 5 stale CATEGORY_I18N_KEYS entries (Videogame, Game, Restaurant, Gifts, Interests) and renumbered remaining to match seed data.

[2026-07-16] ~ | src/i18n/en.ts, src/i18n/es.ts, src/i18n/ca.ts
- Removed stale category translations: cat_videogame, cat_game, cat_restaurant, cat_gifts, cat_interests.

[2026-07-17] ~ | src/context/ConfigContext.tsx
- Fix: changed default language from 'es' to 'en' to match configRepo, 003_config and webStorage defaults.

[2026-07-17] ~ | src/database/repositories/categoryRepo.ts, src/database/webStorage.ts
- Fix: made existsByName case-insensitive (LOWER(name) = LOWER(?)) to match accountRepo behavior. Prevents duplicate category names with different casing (e.g., "Food" vs "food").

[2026-07-17] ~ | src/components/TransactionGroup.tsx
- Fix: formatDateHeader now omits the year for current-year dates ("17 july") and includes it for previous years ("17 july 2024"). Removed unused lang parameter.

[2026-07-17] ~ | src/screens/ModifyAccountScreen.tsx
- Removed redundant deleteByAccountId call before account delete. Native cascades via ON DELETE CASCADE, web handles it inside webAccountRepo.delete(). Removed unused transactionRepository import.

[2026-07-17] ~ | AGENTS.md
- Added rule: agent always suggests a branch name for each implementation.

[2026-07-17] + | spec/features/018-tag-management/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created complete spec for tag management: database schema (tags + transaction_tags tables), tag repository CRUD, Tags screen (Drawer), CreateTag screen, ModifyTag/delete screen with confirmation.
- 14 tasks in 4 phases.

[2026-07-17] + | spec/features/019-tag-transactions/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created complete spec for persistent tag selection in Add/ModifyTransaction: replace hardcoded TagSection with DB tags, inline creation, createWithTags/updateWithTags/getTagsByTransactionId repository methods.
- 7 tasks in 2 phases.

[2026-07-17] + | spec/features/020-tag-home-filter/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created complete spec for HomeScreen tag filter: horizontal tag filter bar, per-category expandable tag breakdown (3 visible + "View all (N)"), tag filtering on chart and category totals, breakdownByCategoryAndTag queries.
- 9 tasks in 3 phases.

[2026-07-17] ~ | spec/constitution/3-roadmap.md
- Added 018-tag-management, 019-tag-transactions, 020-tag-home-filter with pending status.

[2026-07-18] ~ | spec/features/020-tag-home-filter/1-spec.md
- Rewrote tag filter bar: single-select → multi-select with OR logic.
- Added "Untagged" chip (exclusive with regular tags, always second after "All").
- "All" chip resets all selections (empty activeTagIds = no filter).
- Added `tagIds?: number[]` navigation parameter for tag filter inheritance to TransactionsScreen.
- Updated filtering logic: OR for regular tags, NOT EXISTS for untagged.
- Updated database queries: breakdownByCategoryAndTag includes Untagged row (tag_id = -1, UNION ALL).
- Added getTagsByTransactionIds batch query for TransactionGroup tag rendering.
- Updated AppContext: activeTagIds: number[], toggleTagId(), clearTagFilter().
- Updated acceptance criteria for multi-select, Untagged, and tag inheritance.

[2026-07-18] ~ | spec/features/020-tag-home-filter/2-plan.md
- Updated TagFilterBar component: multi-select props (activeTagIds, onToggle, onClear).
- Updated AppContext plan: activeTagIds state, toggleTagId with exclusive Untagged logic, OR filtering in filteredTransactions memo.
- Added SQL example for Untagged handling (NOT EXISTS subquery + UNION ALL).
- Updated data flow diagram with tag inheritance to TransactionsScreen.
- Added home_tag_untagged i18n key (en: "Untagged", es: "Sin etiqueta", ca: "Sense etiqueta").
- Updated estimate: 10 tasks in 3 phases (was 9 tasks).

[2026-07-18] ~ | spec/features/020-tag-home-filter/3-tasks.md
- Added T3: getTagsByTransactionIds batch query for TransactionGroup.
- Added T4: web localStorage support for all 3 new methods.
- Added T9: update constants/types.ts with tagIds nav param.
- Updated T5: AppContext with activeTagIds, toggleTagId, clearTagFilter, tagsByTransaction.
- Updated T6: TagFilterBar with multi-select, Untagged exclusive chip.
- Updated T7: CategoryList with Untagged in tag breakdown.
- Updated T8: HomeScreen passes tagIds in navigation params.
- Total: 11 tasks (was 9).

[2026-07-18] ~ | spec/features/019-tag-transactions/1-spec.md
- Added section 6: Transaction list with tags — TransactionGroup shows tag chips (fs(11), compact, no icon) below description per transaction row.
- Added section 7: Tag filter in navigation — TransactionsScreen accepts optional tagIds param, filters by OR logic with untagged support.
- Added getTagsByTransactionIds batch query to repository methods.
- Added acceptance criteria for transaction row tags, tag filter inheritance, and untagged support.

[2026-07-18] ~ | spec/features/019-tag-transactions/2-plan.md
- Added TransactionGroup modifications: tagsByTransaction prop, chip rendering below description.
- Added TransactionsScreen tag filtering: read tagIds from route, filter with OR logic, batch tag loading.
- Added AllTransactionsScreen batch tag loading.
- Added getTagsByTransactionIds method signature and TransactionsScreen filtering code example.
- Updated dependencies: added TransactionsScreen, AllTransactionsScreen, TransactionGroup.
- Updated estimate: 9 tasks in 3 phases (was 6 tasks).

[2026-07-18] ~ | spec/features/019-tag-transactions/3-tasks.md
- Added T3: add tagIds to constants/types.ts.
- Added T8: update TransactionGroup with tagsByTransaction prop and chip rendering.
- Added T9: update TransactionsScreen with tagIds filtering and batch tag loading.
- Added T10: update AllTransactionsScreen with batch tag loading.
- Added T11: expanded verification to include transaction row tags and tag filter inheritance.
- Total: 11 tasks (was 7).

[2026-07-18] ~ | src/constants/types.ts
- Added `tagIds?: number[]` to Transactions in RootStackParamList for tag filter inheritance from HomeScreen.

[2026-07-18] + | src/screens/TagsScreen.tsx
- Created Tags list screen with FlatList, hamburger menu, FAB, and empty state.
- Navigates to ModifyTag on row tap; useFocusEffect refreshes list.

[2026-07-18] + | src/screens/CreateTagScreen.tsx
- Created CreateTag screen with name input (max 20 chars), debounced duplicate validation, and Create button.

[2026-07-18] + | src/screens/ModifyTagScreen.tsx
- Created ModifyTag screen with name editing, duplicate validation, Delete button with confirmation modal, and Save.

[2026-07-18] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added tag i18n keys (13 total): nav_tags, tags_empty, create_tag_title, create_tag_name_placeholder, create_tag_button, create_tag_error_duplicate, modify_tag_title, modify_tag_delete, modify_tag_save, modify_tag_delete_confirm_title (function), modify_tag_delete_confirm_message, modify_tag_delete_confirm_cancel, modify_tag_delete_confirm_delete.

[2026-07-18] ~ | src/screens/CreateTagScreen.tsx, ModifyTagScreen.tsx
- Removed View wrapper around TextInput; applied borderWidth, borderRadius, padding directly on the input element to fix web focus outline not respecting rounded corners.

[2026-07-18] ~ | src/context/AppContext.tsx
- Added try/catch/finally to loadData() so loading spinner resolves even if a query fails; logs error to console.

[2026-07-18] ~ | src/database/database.ts
- Added table existence check after migrations to detect stale DB state (version set but table missing); re-runs migration 004 if tags table not found.

[2026-07-18] ~ | package.json
- Pinned react-native-worklets@0.5.1 to match Expo SDK 54 native code and fix TurboModule installTurboModule crash.

[2026-07-18] + | spec/infrastructure/001-expo-sqlite-wal-cleanup/
- Created spec documenting the expo-sqlite WAL sidecar file bug (expo/expo#43441), symptoms, and self-healing solution.

[2026-07-18] ~ | src/database/database.ts
- Added isDatabaseConsistent() and deleteDatabaseFile() helpers for WAL sidecar self-healing.
- Replaced ad-hoc tags table re-run with full database deletion + recursive reinit when stale state is detected.
- Fixes stale mock data persisting after Expo Go data clear / reinstall due to orphaned WAL/SHM files.
- Added db.closeAsync() before deleteDatabaseAsync to fix "database currently open" rejection.

[2026-07-18] + | src/database/repositories/transactionRepo.ts
- Added createWithTags(), updateWithTags(), getTagsByTransactionId(), getTagsByTransactionIds() methods for tag-transaction linking.

[2026-07-18] + | src/database/webStorage.ts
- Added createWithTags(), updateWithTags(), getTagsByTransactionId(), getTagsByTransactionIds() methods to webTransactionRepo for web platform parity.
- Fixed bracket mismatch in searchComments() (was `])]`, corrected to `)])`).

[2026-07-18] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added 2 i18n keys: add_tag_error_duplicate ("Tag already exists") and add_tag_error_empty ("Tag name cannot be empty").

[2026-07-18] ~ | src/components/TagSection.tsx
- Changed tags prop type from local `Tag` interface to database `Tag` type.
- Changed `onCreate` prop from `(name: string) => void` to `(name: string) => Promise<boolean>` to support async duplicate validation.
- Added duplicate validation via `onCreate` return value with Alert on failure.
- Added empty-name validation with Alert.

[2026-07-18] ~ | src/screens/AddTransactionScreen.tsx
- Replaced local hardcoded tags array with tags from AppContext (database-backed).
- Removed local `Tag` interface and `availableTags` state.
- `handleCreateTag` now uses `tagRepository.create()` and `refreshTags()`.
- `handleSubmit` now calls `transactionRepository.createWithTags()` and clears `selectedTags` after success.

[2026-07-18] ~ | src/screens/ModifyTransactionScreen.tsx
- Replaced local hardcoded tags array with tags from AppContext (database-backed).
- Removed local `Tag` interface and `availableTags` state.
- Added `useEffect` to load existing transaction tags via `getTagsByTransactionId()` on mount.
- `handleCreateTag` now uses `tagRepository.create()` and `refreshTags()`.
- `handleSubmit` now calls `transactionRepository.updateWithTags()` with selected tags.

[2026-07-18] ~ | src/components/TransactionGroup.tsx
- Added optional `tagsByTransaction` prop (`Map<number, { tag_id: number; name: string }[]>`).
- Renders tag chips below description using `fs(11)` font size and primary-colored semi-transparent background.

[2026-07-18] ~ | src/screens/TransactionsScreen.tsx
- Added tag filtering via `route.params.tagIds` (OR logic: keep transactions matching at least one selected tag).
- Added `tagsByTransaction` state and `useEffect` to batch-load tags for visible transactions.
- Passes `tagsByTransaction` to `TransactionGroup`.

[2026-07-18] ~ | src/screens/AllTransactionsScreen.tsx
- Added `tagsByTransaction` state and `useEffect` to batch-load tags for visible transactions.
- Passes `tagsByTransaction` to `TransactionGroup`.

[2026-07-18] ~ | src/screens/TransactionDetailsScreen.tsx
- Added `tagNames` state and `useFocusEffect` to reload tags every time the screen gains focus (via `getTagsByTransactionId()` + `getTagsByTransactionIds()`).
- Added Tags `DataRow` after Comment: renders tag chips (`primary` + 20% background, `primary` text, fs(13)) or `—` placeholder if no tags.

[2026-07-18] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added 2 i18n keys: `details_tags` ("Tags"/"Etiquetas"/"Etiquetes") and `details_no_tags` ("—"/"—"/"—").

[2026-07-18] ~ | spec/features/019-tag-transactions/1-spec.md
- Added §6b: TransactionDetailsScreen tag display (layout, chip style, placeholder behavior).
- Added 4 acceptance criteria for details screen tags.

[2026-07-18] ~ | spec/features/019-tag-transactions/2-plan.md
- Added TransactionDetailsScreen to modified files list and data flow diagram.

[2026-07-18] ~ | spec/features/019-tag-transactions/3-tasks.md
- Added T11 (TransactionDetailsScreen tag display), renumbered verification to T12.

[2026-07-18] ~ | src/components/TagSection.tsx
- Replaced `Alert.alert()` with inline red error message below the input in the create modal.
- Added real-time duplicate check with debounce (300ms) as user types.
- Added `error` state; cleared on typing and on modal close.
- Added red border on input when error is present (matching CreateTagScreen pattern).
- Updated error text to `fontSize: fs(13)` and `fontWeight: '500'` (consistent with CreateTagScreen).
- Added `borderWidth: 1` to modal input for border visibility.
- Submit button disabled when input is empty or has error (surface color + textSecondary text).
- Removed unused `Alert` import.

[2026-07-18] ~ | src/database/repositories/tagRepo.ts, src/database/webStorage.ts
- Changed tag sort order from alphabetical (`ORDER BY name` / `localeCompare`) to creation order (`ORDER BY id` / `id - b.id`) so newest tags appear at the end (right side, before "+ Add tag").

[2026-07-18] ~ | spec/features/020-tag-home-filter/1-spec.md
- Renamed feature from "Tag filter on HomeScreen" to "Tag filter on HomeScreen and TransactionsScreen".
- Moved TagFilterBar placement from below PeriodTabs to below chart (between chart and CategoryList).
- Added TransactionsScreen scope: TagFilterBar initialized from inherited nav params, independent toggle/clear, real-time local filtering.
- Added 3 new acceptance criteria for TransactionsScreen filter bar behavior.

[2026-07-18] ~ | spec/features/020-tag-home-filter/2-plan.md
- Updated data flow diagram with TransactionsScreen local tag filtering.
- Added TransactionsScreen.tsx to modified files list.
- Updated estimate: 12 tasks in 4 phases (was 10 tasks in 3 phases).

[2026-07-18] ~ | spec/features/020-tag-home-filter/3-tasks.md
- Added Phase 4 (T11): TransactionsScreen with localTagIds state, TagFilterBar rendering, local toggle/clear, useMemo-based filtering.
- Updated verification to T12: added TransactionsScreen filter bar testing.

[2026-07-18] + | src/components/TagFilterBar.tsx
- Created horizontal multi-select tag chip filter bar component.
- "All" chip (always first, calls onClear), "Untagged" chip (exclusive with regular tags), remaining tags sorted by name.
- Selected = primary background + background text; unselected = surface background + text text.
- Hidden when no tags exist. Optional `style` prop for per-screen customization.

[2026-07-18] + | src/database/repositories/transactionRepo.ts
- Added `breakdownByCategoryAndTag()` with UNION ALL for Untagged row (tag_id = -1).
- Added `tagIds: number[]` filter to `list()` with OR logic + NOT EXISTS for untagged.

[2026-07-18] + | src/database/webStorage.ts
- Added `breakdownByCategoryAndTag()` with JS filtering for web.
- Added `tagIds` filter to `list()` for web.

[2026-07-18] ~ | src/context/AppContext.tsx
- Added `activeTagIds: number[]` state, `toggleTagId(id)` with exclusive Untagged logic, `clearTagFilter()`.
- Added `tagsByTransaction: Map<number, number[]>` built on both `loadTransactions` and `refresh()`.
- Updated `filteredTransactions` memo to filter by activeTagIds (OR logic).
- Fix: `refresh()` now rebuilds `tagsByTransaction` map (was stale after adding transactions).

[2026-07-18] ~ | src/screens/HomeScreen.tsx
- Rendered TagFilterBar below chart, above CategoryList.
- Tag breakdowns loaded per-category with breakdownByCategoryAndTag.
- Passes activeTagIds as tagIds nav param to TransactionsScreen.

[2026-07-18] ~ | src/components/CategoryList.tsx
- Added expandable tag breakdown section below each category row (3 visible + expand/collapse).

[2026-07-18] ~ | src/screens/TransactionsScreen.tsx
- Added TagFilterBar below controls with localTagIds state (initialized from nav params).
- Local toggle/clear handlers independent from AppContext — HomeScreen filter is not affected.
- Moved tag filtering from useFocusEffect to filtered useMemo for real-time reactivity.
- categoryTotal now uses filtered (account + tag filtered) instead of allTransactions.
- Fix: tag filtering compared object `{ tag_id, name }` with number via `.includes(id)` — changed to `.some(t => t.tag_id === id)`.
- Fix: "All" chip calls `onClear()` directly instead of `onToggle(-2)`.

[2026-07-18] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys: home_tag_all, home_tag_untagged, home_tag_view_all, home_tag_show_less.

[2026-07-19] ~ | spec/features/020-tag-home-filter/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Added AllTransactionsScreen scope: tag filter bar with local state, dynamic balance, no nav params.
- Renamed feature from "Tag filter on HomeScreen and TransactionsScreen" to "Tag filter on HomeScreen, TransactionsScreen, and AllTransactionsScreen".
- Added section 5 (AllTransactionsScreen filter bar) in 1-spec.md with 7 functional requirements.
- Added 4 acceptance criteria for AllTransactionsScreen in 1-spec.md.
- Added AllTransactionsScreen.tsx to modified files in 2-plan.md.
- Added AllTransactionsScreen data flow and layout diagram in 2-plan.md.
- Added Phase 5 (T13-T14) in 3-tasks.md for AllTransactionsScreen implementation.
- Updated verification task T12 to cover AllTransactionsScreen.
- Updated estimate: 14 tasks in 5 phases (was 12 tasks in 4 phases).

[2026-07-19] ~ | spec/constitution/3-roadmap.md
- Updated 020-tag-home-filter description to mention TransactionsScreen and AllTransactionsScreen.

[2026-07-19] ~ | src/components/TagFilterBar.tsx
- Added outlined style for "All" and "Untagged" chips when unselected (transparent background, 1px border, textSecondary color) to visually distinguish them from regular tag chips.
- When selected, "All" and "Untagged" use a desaturated primary shade (80% opacity) to remain visually distinct from regular tag chips (100% primary).

[2026-07-19] ~ | spec/features/020-tag-home-filter/1-spec.md
- Added note about outlined chip style for "All" and "Untagged" in section 1 (tag filter bar visual).

[2026-07-19] ~ | src/screens/HomeScreen.tsx
- Restricted account selector modal to open only when tapping the account row (icon + name + chevron-down), not the entire center area. Total and summary rows are now non-interactive.

[2026-07-19] ~ | src/navigation/AppNavigator.tsx
- Reordered drawer menu: Home, Transactions, Accounts, Categories, Tags, separator, Settings. Settings moved to bottom (rarely accessed), daily-use items grouped at top. Added visual separator before Settings.
- Renamed drawer label from "Transactions" to "All transactions" (uses existing `nav_all_transactions` i18n key) to match the screen it navigates to.

[2026-07-19] ~ | src/components/AccountModal.tsx, src/components/AccountSelector.tsx (deleted)
- Unified account selection: rewrote AccountModal from bottom-sheet-with-immediate-selection to centered-modal-with-radio-buttons-and-confirm/cancel. Props now include `selectedId` and `onSelect(id)`.
- Deleted AccountSelector.tsx (its functionality absorbed into AccountModal + inline trigger rows in screens).

[2026-07-19] ~ | src/screens/AllTransactionsScreen.tsx, src/screens/TransactionsScreen.tsx
- Replaced AccountSelector with AccountModal + inline trigger row (icon + name + chevron-down). Account selection now uses radio + confirm/cancel for consistency.

[2026-07-19] ~ | src/screens/HomeScreen.tsx, src/screens/AddTransactionScreen.tsx, src/screens/ModifyTransactionScreen.tsx
- Added `selectedId` prop to AccountModal. Updated `onSelect` handlers to accept `id: number` instead of full account object.

[2026-07-19] ~ | src/screens/AddTransactionScreen.tsx
- Fix: reset `selectedTags` only on first screen focus (fresh mount) via `isFirstFocus` ref in `useFocusEffect`, preventing stale tag selections from persisting when the screen is reused. Previously reset on every focus, which wiped tags when returning from CreateCategory.

[2026-07-19] ~ | src/database/webStorage.ts
- Fix: clean up orphaned `transaction_tags` entries when deleting transactions (`delete`, `deleteByAccountId`) and when deleting accounts. Orphaned entries caused ghost tags to appear on new transactions when IDs were reused after deletion.
- Fix: `initWebStorage` now purges orphaned `transaction_tags` on startup (from pre-fix data).

[2026-07-19] ~ | src/database/webStorage.ts, src/database/repositories/transactionRepo.ts, src/screens/HomeScreen.tsx
- Added optional `tagIds` parameter to `breakdownByCategoryAndTag` in both web and native implementations. When a tag filter is active, only transactions matching the selected tags are included in the breakdown — totals and pills now reflect only the filtered set.

[2026-07-19] ~ | src/components/TagFilterBar.tsx
- Fix: removed alphabetical sort (`localeCompare`) so tag chips display in creation order (by ID), matching the order in AddTransaction's TagSection.

[2026-07-19] ~ | src/screens/TransactionsScreen.tsx
- Removed "+" FAB button. Transactions can only be added from HomeScreen to avoid confusion when the new transaction doesn't match the current category/period filter.

[2026-07-19] ~ | src/screens/CategoriesScreen.tsx
- Replaced inline "Create" grid item with a floating "+" FAB button, matching the pattern used in Accounts and Tags screens.

[2026-07-19] ~ | src/i18n/index.ts, src/screens/CreateCategoryScreen.tsx, src/screens/ModifyCategoryScreen.tsx
- Added `getAllDefaultCategoryNames()` to i18n module returning all default category names across all languages (en, es, ca). Category name validation now blocks names matching any default category in any language, not just the database.

[2026-07-19] ~ | src/screens/CategoriesScreen.tsx
- "Others" (id 15) and "Other" (id 18) categories now always appear at the end of the grid, regardless of alphabetical sort.

[2026-07-19] ~ | src/screens/HomeScreen.tsx
- Fix: "Untagged" pill no longer appears in category tag breakdowns when there are zero tags in the system.

[2026-07-19] ~ | src/screens/AddTransactionScreen.tsx, src/screens/ModifyTransactionScreen.tsx
- Fix: amount input focus border now renders on the rounded container (borderRadius: 12) instead of showing a square Android default focus outline.

[2026-07-19] ~ | src/navigation/AppNavigator.tsx
- All stack navigator header titles now centered (`headerTitleAlign: 'center'` in global `screenOptions`).

[2026-07-19] ~ | src/database/types.ts, src/database/database.ts, src/database/migrations/005_updated_at.ts, src/database/repositories/transactionRepo.ts, src/database/webStorage.ts, src/screens/TransactionDetailsScreen.tsx, src/i18n/en.ts, src/i18n/es.ts, src/i18n/ca.ts
- Feat: added `updated_at` field to Transaction (DB v5, nullable, set on every update). Details screen now shows "Created: HH:mm - DD MMM yyyy" and, when modified, a second line "Updated: HH:mm - DD MMM yyyy" underneath.

[2026-07-19] ~ | src/screens/AddCategoryScreen.tsx
- Replaced inline "Create" grid item with floating "+" FAB (matching CategoriesScreen pattern). Added "Others"/"Other" sorting to end of grid (IDs 15/18).

[2026-07-19] ~ | src/constants/types.ts, src/screens/CategoriesScreen.tsx, src/screens/AddCategoryScreen.tsx
- Extracted hardcoded category IDs 15/18 into `OTHERS_CATEGORY_ID` and `OTHER_CATEGORY_ID` constants. Added `sortCategoriesWithOthersLast()` utility used by both category grid screens.

[2026-07-19] ~ | src/components/CategoryGrid.tsx
- "More"/"Create" button in compact category grid now uses a dashed outline style (transparent background + dashed border) to visually distinguish it from regular category items.

[2026-07-19] ~ | src/database/database.ts, src/database/migrations/001_initial.ts, 002_seed.ts, 003_config.ts, deleted 004_tags.ts, 005_updated_at.ts, spec/constitution/2-tech-stack.md
- Simplified DB initialization: merged tags + transaction_tags tables and transactions.updated_at column into the initial schema (001_initial.ts). Removed versioned migrations 004 (tags) and 005 (updated_at) and the WAL self-healing/recovery flow from database.ts.
- initDatabase() now runs only the unified initial schema + seed + config defaults (no DATABASE_VERSION / PRAGMA user_version / deleteDatabaseAsync). The developer resets the DB manually (clear LocalStorage / Clear Data), so no automatic migration path is needed.
- Updated constitution 2-tech-stack.md: SQLite now described as a single initial schema migration (no DATABASE_VERSION).

[2026-07-19] ~ | src/database/migrations/001_initial.ts, 002_seed.ts, 003_config.ts, src/database/database.ts
- Renamed migration/seed functions to reflect their purpose: migrate001 -> createSchema, seed002 -> seedData, migrate003 -> seedConfig.
- 003_config.ts now seeds the full config set including category_icon_shape and account_icon_shape (previously missing, relied on runtime fallback to defaults).
- initDatabase() reads as createSchema -> seedData -> seedConfig.

[2026-07-19] ~ | spec/features/002-db-design/ (1-spec.md, 2-plan.md, 3-tasks.md), spec/constitution/3-roadmap.md
- Updated 002-db-design spec to reflect the implemented schema: English table/column names, added tags + transaction_tags junction tables, transactions.updated_at, accounts.description, and the 8-key config table.
- Documented the single-pass initialization (createSchema -> seedData -> seedConfig) with no versioned migrations in development; web localStorage fallback; and the full repository method list.
- Updated constitution roadmap 002 entry (7 tables, no versioned migrations, web fallback).

[2026-07-19] ~ | src/navigation/AppNavigator.tsx, src/screens/CategoriesScreen.tsx
- Changed the Categories icon from pricetag-outline to grid-outline in the drawer menu, the Categories header title, and the category list empty state. Tags keeps pricetag-outline.

[2026-07-19] ~ | src/navigation/AppNavigator.tsx
- Changed the Create category screen header title icon from pricetag-outline to grid-outline to match the Categories icon.

[2026-07-19] ~ | src/navigation/AppNavigator.tsx
- Changed the Add category and Modify category screen header title icons from pricetag-outline to grid-outline to match the Categories icon. Only Tags retains pricetag-outline.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx
- Category deletion no longer shows the reassign-target modal when the category has no transactions: confirming deletion now deletes directly. The reassign modal only appears when there are linked transactions.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx
- Fix: after deleting (or reassigning) a category, transactions are now reloaded via refresh() so the HomeScreen donut chart and category breakdown reflect the reassigned transactions instead of stale category_ids.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx, src/i18n/en.ts, es.ts, ca.ts
- Category delete confirmation now shows a different message when the category has no transactions (modify_cat_delete_confirm_message_empty: 'This category will be permanently deleted.') instead of the misleading 'moved to a category of your choice' text.

[2026-07-19] ~ | spec/features/009-modify-delete-category-screen/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated 009 spec: category deletion now offers a choice. Scenario A (has transactions): message 'Before deleting the category, its transactions will be moved to another category' + 'Move transactions first' and 'Permanent delete' buttons. Scenario B (no transactions): message 'This category will be permanently deleted.' + only 'Permanent delete' (no 'Move' button).
- Added i18n keys modify_cat_delete_confirm_message_empty, modify_cat_delete_confirm_move; renamed modify_cat_delete_confirm_delete to 'Permanent delete'.

[2026-07-19] + | src/screens/ModifyCategoryScreen.tsx, src/i18n/en.ts, es.ts, ca.ts
- Category deletion now offers a choice in the confirmation modal: 'Move transactions first' (opens target category picker, then reassigns) and 'Permanent delete' (deletes the category and its transactions directly). The 'Move transactions first' button is only shown when the category has linked transactions; otherwise only 'Permanent delete' appears. Updated i18n keys: modify_cat_delete_confirm_message, modify_cat_delete_confirm_delete ('Permanent delete'), and added modify_cat_delete_confirm_move.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx
- Fixed the category delete confirmation modal layout: Cancel is now a full-width button on its own row, with 'Move transactions first' and 'Permanent delete' in a clean two-button row below. This avoids the cramped 3-button row where longer labels wrapped awkwardly and broke text alignment.

[2026-07-19] ~ | src/i18n/en.ts, es.ts, ca.ts, spec/features/009-modify-delete-category-screen/1-spec.md
- Clarified the category delete confirmation message for the 'has transactions' scenario: it now states transactions are deleted by default unless the user chooses to move them (avoids implying a move always happens). Updated 009 spec to match.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx, spec/constitution/5-validations.md
- 'Move transactions first' button in the category delete modal now uses the primary color (c.primary bg, c.background text) as a distinct safe-alternative action, instead of the neutral surface style.
- Updated constitution 5-validations.md Confirmation Modals section to document the three modal button styles (Cancel neutral, Primary action, Destructive/Confirm red) and the column layout for more than two buttons.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx
- Added textAlign: 'center' to modalButtonText so long button labels (e.g. Spanish 'Mover transacciones primero' / 'Eliminar permanentemente') wrap centered within the button instead of left-aligned.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx
- Fixed the Cancel button not being visible in the category delete confirmation modal (with transactions): the Cancel button no longer inherits the row flex:1 style when placed in the column layout; a modalButtonFull (width 100%) style keeps it full-width and its text centered/visible.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx
- Fixed the Cancel button collapsing (no height, no text) in the category delete modal on native: modalButtonFull now overrides flex to 0, and modalButton gained minHeight: 44 + justifyContent: 'center' so buttons always have a visible tappable size regardless of flex layout.

[2026-07-19] ~ | src/screens/ModifyCategoryScreen.tsx, spec/features/009-modify-delete-category-screen/1-spec.md
- Edge case: when deleting a category that has transactions but is the only category of its type (no other same-type category to move to), the modal now shows the 'no transactions' message and only 'Permanent delete' (no 'Move transactions first'), avoiding a dead-end picker with no targets.
- Updated 009 spec: added Scenario A2 (only category of its type) and clarified the modal-button conditions in acceptance criteria.
[2026-07-19] + | src/i18n/{en,es,ca}.ts, src/i18n/index.ts, src/screens/{AccountsScreen,HomeScreen,AddTransactionScreen,ModifyTransactionScreen,AllTransactionsScreen,TransactionsScreen,TransactionDetailsScreen,ModifyAccountScreen}.tsx, src/components/AccountModal.tsx, spec/features/{011-accounts-screen,002-db-design}/1-spec.md
- Made the default account (id 1, 'My Wallet') multilingual, mirroring the default-category approach: stored in English and translated at display time via getDisplayAccountName(account) (en 'My Wallet', es 'Mi Cartera', ca 'La meva cartera').
- Added ACCOUNT_I18N_KEYS map and getDisplayAccountName / getDefaultEnglishAccountName helpers to src/i18n/index.ts.
- Wrapped all account name displays with getDisplayAccountName so the default account name follows the active language; renaming the default account stores a custom literal (no longer multilingual, restorable by renaming back to 'My Wallet').

[2026-07-19] ~ | src/i18n/index.ts, src/screens/CreateAccountScreen.tsx, src/screens/ModifyAccountScreen.tsx, spec/features/{013-create-account-screen,012-modify-delete-account-screen}/1-spec.md
- Reserved the default account name across all languages/casing: added getAllDefaultAccountNames() to src/i18n/index.ts (en 'My Wallet', es 'Mi Cartera', ca 'La meva cartera', lowercased).
- CreateAccountScreen and ModifyAccountScreen now block naming/renaming an account to any default-name variant (case-insensitive, any language) reusing the existing duplicate error. The default account (id 1) may keep/restore its own name.

[2026-07-19] ~ | src/screens/ModifyAccountScreen.tsx, spec/features/012-modify-delete-account-screen/1-spec.md
- Reserved default account name is now blocked in ModifyAccountScreen even when editing the default account (id 1) itself, matching ModifyCategoryScreen behavior. Typing 'my wallet' / 'mi cartera' (any case/language) shows the duplicate error and disables Save; removed the previous id 1 exception.

[2026-07-19] ~ | lint cleanup (pre-existing warnings/error)
- Fixed 1 error + 24 warnings so 'npx expo lint' reports 0 problems: removed unused vars (Ionicons, result, mc, config, dates, Keyboard, setFotoUri, getShortMonthName, err), merged duplicate database imports in AppContext, removed Unicode BOM in SettingsScreen, added displayName to CommentInput, wrapped 'today'/minDate in useMemo and corrected hook dependency arrays in calendar components.
- Verified: eslint exit 0, tsc --noEmit exit 0.

[2026-07-20] + | spec/features/015-all-transactions-screen/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Updated spec for AllTransactionsScreen with 3 new filter dimensions: type tabs (All/Expenses/Income), multi-select category filter (021), period selector (Day/Week/Month/Year/Period). 13 tasks in 4 phases.

[2026-07-20] + | spec/features/021-category-filter-modal/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created spec for CategoryFilterModal: full-screen modal with SearchBar, "All" chip, 4×N multi-select category grid, type-aware sections (Expenses/Income headers when type='all'), Apply button with count. 7 tasks in 2 phases.

[2026-07-20] ~ | spec/constitution/3-roadmap.md
- Added 021-category-filter-modal with spec-ready status. Updated 015-all-transactions-screen status to "updated (spec ready, pending implementation)".

[2026-07-20] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added 8 i18n keys: tab_all, filter_categories, filter_all_categories, filter_apply (function), filter_apply_all, filter_no_results, filter_expenses, filter_income.

[2026-07-20] + | src/components/AllTypeTabs.tsx
- Created 3-tab type selector (All / Expenses / Income) for AllTransactionsScreen, extending TypeTabs visual pattern.

[2026-07-20] + | src/components/CategoryFilterModal.tsx
- Full-screen modal with SearchBar, "All" chip, 4×N multi-select category grid with checkmarks, type-aware sections (Expenses/Income headers when type='all'), Apply button with count. Uses React Native Modal wrapper. "All" chip toggles only visible type categories. Apply button disabled when 0 selected. Syncs selection on open, resets search.

[2026-07-20] ~ | src/database/repositories/transactionRepo.ts, src/database/webStorage.ts
- Added `category_ids?: number[]` to TransactionFilters interface. Added SQL `IN` clause and localStorage filter for multi-category filtering.

[2026-07-20] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added 6 type-aware i18n keys: filter_all_expense_categories, filter_all_income_categories, filter_apply_all_expense, filter_apply_all_income.

[2026-07-20] ~ | src/screens/AllTransactionsScreen.tsx
- Rewrote screen with new filter layout: AllTypeTabs, category filter button + modal, PeriodTabs + CalendarPicker, TagFilterBar, sort toggle. Type-aware button labels ("All categories" / "All expense categories" / "All income categories"). Category selection resets on type tab change. Period/date/customDate state shared with HomeScreen via AppContext. Default custom range: Jan 1 → today.

[2026-07-20] ~ | src/screens/AllTransactionsScreen.tsx
- Fixed category filter button icon from pricetag-outline (tags) to grid-outline (categories) to match the rest of the app.

[2026-07-20] ~ | src/screens/AllTransactionsScreen.tsx
- Removed FAB ("+") button from AllTransactionsScreen.

[2026-07-20] ~ | src/screens/HomeScreen.tsx
- Total balance font weight changed from '800' to '700'. Income/expense summary row: amounts fs(12)→fs(14), labels fs(11)→fs(12), amounts now bold ('700').

[2026-07-20] ~ | src/screens/AddTransactionScreen.tsx
- Applied sortCategoriesWithOthersLast to the 4×2 category grid so "Other"/"Others" appears as the penultimate item before the "More"/"Create" button.

[2026-07-20] ~ | App.tsx
- Splash screen duration reduced from 3s to 2s. Removed "Finly" text — now shows only the icon and loading line.

[2026-07-20] ~ | spec/constitution/4-design-system.md
- Updated font size and weight tables: removed '800' weight, merged HomeScreen total into '700'; updated fs(11)/fs(12)/fs(14) usage notes.

[2026-07-20] + | docs/assets.md
- Created standalone assets reference: table of all 6 PNG assets with purpose, dimensions, safe zones, app.json mapping, format requirements, and web splash notes.

[2026-07-20] ~ | FinlyApp/assets/ (6 files)
- Replaced all app icon assets with updated versions: icon.png, android-icon-foreground.png, android-icon-background.png, android-icon-monochrome.png, favicon.png, splash-icon.png.

[2026-07-20] + | src/navigation/AppNavigator.tsx, package.json
- Added app version footer to drawer menu: reads version from expo-constants (Constants.expoConfig?.version), displayed right-aligned at the bottom. Installed expo-constants as direct dependency.

[2026-07-20] + | spec/constitution/6-screens.md
- Added "Drawer Navigator" section: structure diagram, menu items table (icons, labels, targets), and version footer spec.

[2026-07-21] ~ | spec/features/004-add-transaction-screen/1-spec.md
- Updated category grid sorting logic: replaced alphabetical sort with usage-frequency sort (90-day window).
- Categories with 0 transactions appear after used ones, sorted alphabetically among themselves.
- Removed special "Other"/"Others" last-position logic — they now follow the same usage-based ranking.
- Added 2 new acceptance criteria for usage-based sorting and zero-usage behavior.

[2026-07-21] + | src/database/repositories/transactionRepo.ts, src/database/webStorage.ts, src/screens/AddTransactionScreen.tsx
- Implemented usage-based category sorting in AddTransactionScreen grid (feature 004).
- Added `getCategoryUsageCounts(userId, type, startDate)` to transactionRepo (native SQL LEFT JOIN + COUNT) and webStorage (JS filter + count).
- Returns categories sorted by transaction count descending (90-day window), then alphabetically for ties.
- AddTransactionScreen: replaced `sortCategoriesWithOthersLast` alphabetical sort with usage-frequency sort via `useFocusEffect` + `useMemo`.
- "Other"/"Others" now follow the same usage-based ranking (no special position).

[2026-07-21] ~ | src/database/migrations/002_seed.ts, src/database/webStorage.ts, src/i18n/en.ts, src/i18n/es.ts, src/i18n/ca.ts, src/i18n/index.ts
- Category expansion: renamed Food→Groceries (id:3, basket-outline, #F87171) and Exercise→Workout (id:14, barbell-outline, #22D3EE).
- Added 13 new categories (8 expense: Restaurants, Rent, Games, Gifts, Subscriptions, Pets, Insurance, Utilities; 5 income: Interest, Sales, Refund, Bonus, Allowance) with unique icons and colors.
- Updated CATEGORY_I18N_KEYS map with IDs 19–31 and renamed refs for IDs 3, 14.
- Translations added in en/es/ca for all 15 new/renamed keys.

[2026-07-21] + | spec/features/022-total-account/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created spec for the "Total" special account: real DB account with `is_total` flag, aggregates all accounts, read-only name, editable icon/color/note, no delete. 11 tasks in 3 phases.

[2026-07-21] ~ | spec/features/002-db-design/1-spec.md, spec/features/011-accounts-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/constitution/3-roadmap.md
- Updated 002-db-design: added `is_total INTEGER NOT NULL DEFAULT 0` to accounts schema, updated seed description.
- Updated 011-accounts-screen: Total account appears first in the list, added acceptance criteria.
- Updated 012-modify-delete-account-screen: added Total account behavior (read-only name, hidden delete), added acceptance criterion.
- Added 022-total-account to roadmap with pending status.

[2026-07-21] ~ | src/database/types.ts
- Added `is_total?: number` to `Account` interface.

[2026-07-21] ~ | src/database/migrations/001_initial.ts
- Added `is_total INTEGER NOT NULL DEFAULT 0` column to accounts CREATE TABLE.

[2026-07-21] ~ | src/database/migrations/002_seed.ts
- Inserted Total account (id=2, icon=layers-outline, color=#475569, is_total=1). Updated My Wallet insert with is_total column.

[2026-07-21] ~ | src/database/webStorage.ts
- Added Total account to seed data. Updated list() sort to put Total first (is_total DESC, name). Added delete guard for Total. Updated totalByPeriod() and breakdownByCategories() to accept null accountId for "all accounts" mode.

[2026-07-21] ~ | src/database/repositories/accountRepo.ts
- Updated list() ORDER BY is_total DESC, name. Added is_total guard to delete().

[2026-07-21] ~ | src/database/repositories/transactionRepo.ts
- Updated totalByPeriod() and breakdownByCategories() to accept accountId: number | null, querying all accounts when null.

[2026-07-21] ~ | src/i18n/en.ts, es.ts, ca.ts
- Added account_total: 'Total' translation key in all three languages.

[2026-07-21] ~ | src/i18n/index.ts
- Added mapping 2: 'account_total' to ACCOUNT_I18N_KEYS.

[2026-07-21] ~ | src/context/AppContext.tsx
- Updated loadTransactions, refresh, and loadAllTotals to handle is_total (passes null accountId for Total). Updated balance calculation: Total balance = sum of all non-total accounts.

[2026-07-21] ~ | src/screens/AddTransactionScreen.tsx
- Filtered Total account from selectableAccounts passed to AccountModal.

[2026-07-21] ~ | src/screens/ModifyTransactionScreen.tsx
- Filtered Total account from selectableAccounts passed to AccountModal.

[2026-07-21] ~ | src/screens/ModifyAccountScreen.tsx
- Total mode: name input hidden, delete button hidden, save only updates icon/color/note.

[2026-07-21] ~ | src/screens/TransactionsScreen.tsx
- When Total account is selected, skip account_id filter to show all transactions. Default to first non-Total account. Filter Total from AccountModal.

[2026-07-21] ~ | src/screens/AllTransactionsScreen.tsx
- When Total account is selected, skip account_id filter to show all transactions. Default to first non-Total account. Filter Total from AccountModal.

[2026-07-21] ~ | src/screens/AddTransactionScreen.tsx
- Fallback: if activeAccount is Total, pre-select first non-Total account instead.

[2026-07-21] ~ | src/constants/types.ts
- Added DATE_MIN and DATE_MAX constants to replace magic date strings.

[2026-07-21] ~ | spec/features/022-total-account/1-spec.md
- Added section 5 (TransactionsScreen behavior), updated section 6 (fallback behavior), added acceptance criteria for TransactionsScreen and AddTransactionScreen fallback.

[2026-07-21] ~ | spec/features/014-transactions-screen-from-home/1-spec.md
- Added acceptance criteria for Total account: skip filter, exclude from selector.

[2026-07-21] ~ | spec/features/004-add-transaction-screen/1-spec.md
- Added fallback behavior and Total exclusion notes in account selection section.

[2026-07-21] ~ | spec/features/015-all-transactions-screen/1-spec.md
- Added Total account behavior: skip filter, exclude from selector, fallback. Added 3 acceptance criteria.

[2026-07-21] ~ | spec/features/022-total-account/1-spec.md
- Updated section 5: Total IS selectable in TransactionsScreen (not filtered out). Updated section 6: Total IS shown in TransactionsScreen/AllTransactionsScreen selectors. Updated acceptance criteria.

[2026-07-21] ~ | spec/features/014-transactions-screen-from-home/1-spec.md
- Updated section 2: Total IS included in account selector with skip-filter behavior. Updated acceptance criteria.

[2026-07-21] ~ | spec/features/015-all-transactions-screen/1-spec.md
- Updated section 3: Total IS included in account selector. Updated acceptance criteria.

[2026-07-21] ~ | src/screens/TransactionsScreen.tsx, src/screens/AllTransactionsScreen.tsx
- Initialize selectedAccountId from activeAccount directly (preserves Total selection from HomeScreen).

[2026-07-21] ~ | spec/features/022-total-account/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md
- Updated default account initialization docs: preserves activeAccount from HomeScreen including Total.

[2026-07-21] ~ | src/screens/TransactionDetailsScreen.tsx
- Fetch transaction directly from database instead of AppContext to avoid stale/filtered state when navigating from AllTransactionsScreen or TransactionsScreen.

[2026-07-21] ~ | spec/features/016-transaction-details-screen/1-spec.md
- Added note: transaction is fetched directly from database (not AppContext) to work from any screen.

[2026-07-21] ~ | spec/constitution/3-roadmap.md
- Updated 022 entry: Total IS selectable in TransactionsScreen/AllTransactionsScreen, hidden from AddTransaction/ModifyTransaction.

[2026-07-21] ~ | spec/features/022-total-account/1-spec.md
- Added section 10: Default account descriptions (multilingual). My Wallet and Total have stored English descriptions in seed data, displayed via i18n translations using getDisplayAccountDescription(). Users can edit freely.

[2026-07-21] ~ | spec/features/012-modify-delete-account-screen/1-spec.md
- Updated section 5 (Note): added "Default Descriptions" subsection documenting the getDisplayAccountDescription() pattern for My Wallet (id=1) and Total (id=2).

[2026-07-21] + | src/i18n/en.ts, es.ts, ca.ts
- Added i18n keys: account_my_wallet_description ('Your default account for everyday transactions') and account_total_description ('Combined balance and transactions from all your accounts') in en/es/ca.

[2026-07-21] ~ | src/database/migrations/002_seed.ts, src/database/webStorage.ts
- Set default English descriptions for My Wallet and Total accounts in seed data.

[2026-07-21] + | src/i18n/index.ts
- Added ACCOUNT_DESCRIPTION_I18N_KEYS map (id 1→account_my_wallet_description, id 2→account_total_description).
- Added getDisplayAccountDescription(), getDefaultEnglishAccountDescription(), getAccountDescription() helpers (same pattern as account names).

[2026-07-21] ~ | src/screens/ModifyAccountScreen.tsx
- Description input now shows translated default via getDisplayAccountDescription(). Save preserves English default (same pattern as name: if user hasn't changed the translated default, saves the English string so translation continues to work).

[2026-07-21] ~ | src/screens/AccountsScreen.tsx
- Account list shows translated description via getDisplayAccountDescription() instead of raw DB value.

[2026-07-22] ~ | spec/features/003-settings-screen/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Complete rewrite of Settings spec. Restructured from flat 7-section layout to 4 subsections (Appearance, Regional, Personalization, Data) with navigation to detail screens.
- Added Personalization: Home screen defaults (default account with Total, default period), Add transaction defaults (default account without Total, optional fields checkboxes), Privacy (hide account balances with eye icon toggle).
- Added Data: Delete all transactions (single confirmation modal), Delete all data (double confirmation modal with text input).
- Added 7 new config fields: homeDefaultAccountId, homeDefaultPeriod, addDefaultAccountId, addShowLabels, addShowComments, addShowPhoto, hideBalances.
- Added eye icon behavior: symmetric reveal/hide that resets on navigation (temporary override of privacy setting).
- Added ~30 new i18n keys for subsection titles, option labels, and confirmation messages.
- 36 tasks in 10 phases.

[2026-07-22] ~ | spec/constitution/3-roadmap.md
- Updated 003-settings-screen status to "updated (spec ready, pending implementation)". Updated description with new subsection structure.

[2026-07-22] + | Settings screen restructure (Phase 1-10 partial)
- Implemented Phase 1: Added 7 new config fields to ConfigContext.tsx, configRepo.ts, webStorage.ts, 003_config.ts.
- Implemented Phase 2: Created src/screens/settings/ folder with 5 screens (SettingsScreen, AppearanceScreen, RegionalScreen, PersonalizationScreen, DataScreen).
- Implemented Phase 3-4: AppearanceScreen (theme, text size, icon shapes) and RegionalScreen (language, currency, decimal separator, first day of week).
- Implemented Phase 5-7: PersonalizationScreen (home defaults, add transaction defaults, privacy toggle).
- Implemented Phase 10: DataScreen (delete all transactions, delete all data with double confirmation).
- Added 4 new screen types to RootStackParamList and corresponding ScreenProps.
- Updated AppNavigator.tsx with 4 new settings screens.
- Added ~30 i18n keys in en/es/ca for subsection titles, option labels, and confirmation messages.
- Lint check: 0 errors, 0 warnings.

[2026-07-22] + | Settings screen restructure (Phase 8-9 completion)
- Created src/components/EyeToggle.tsx: reusable eye icon button for privacy toggle.
- Added generic i18n keys (cancel, delete) in en/es/ca.
- Implemented Phase 8: Privacy eye icon in HomeScreen, AccountsScreen, and AccountModal.
  - Each screen manages its own isRevealed state via useState + useFocusEffect reset.
  - Balances masked with bullet characters when hidden; eye icon toggles temporary reveal.
  - HomeScreen: EyeToggle next to total balance.
  - AccountsScreen: EyeToggle in total section header + masked account balances.
  - AccountModal: EyeToggle in modal header + masked account balances in list.
- Implemented Phase 9: Personalization defaults applied.
  - AppContext: homeDefaultAccountId and homeDefaultPeriod applied on initial load.
  - AddTransactionScreen: addDefaultAccountId used for initial account selection; optional fields (Labels, Comments, Photo) conditionally hidden based on config.
  - ModifyTransactionScreen: same optional fields logic as AddTransactionScreen.
- Lint check: 0 errors, 0 warnings.

[2026-07-22] ~ | DataScreen: fix web crash + modal error handling
- Rewrote DataScreen to use platform-aware repos (transactionRepository, accountRepository, categoryRepository, tagRepository) instead of raw getDatabase() calls, fixing the expo-sqlite WASM bundle error on web.
- Added deleteAllTransactions() to native transactionRepo and webTransactionRepo.
- Added deleteAll() to native accountRepo, categoryRepo, tagRepo and their web counterparts.
- Added try/catch around both delete handlers so modals always close even on failure.
- On web "delete all data", clears localStorage and re-seeds via initWebStorage().
- On native "delete all data", re-seeds via seedData() + seedConfig().
- Lint check: 0 errors, 0 warnings.

[2026-07-22] ~ | PersonalizationScreen: translated seed account names
- Replaced a.name with getDisplayAccountName(a) in both homeAccounts and addAccounts selectors.
- Seed accounts ("My Wallet" → "Mi Cartera", "Total" → "Total") now display in the current language.
- Custom user-created accounts remain unchanged.
- Lint check: 0 errors, 0 warnings.

[2026-07-22] + | AppContext.resetAll() + DataScreen refresh after deletion
- Added resetAll() to AppContext: re-fetches accounts/categories/tags, re-applies home defaults from config, resets selectedDate/customDate/activeTagIds/tagsByTransaction.
- DataScreen: both handleDeleteTransactions and handleDeleteAll now call resetAll() after DB operations, so all screens reflect changes immediately.
- Updated spec (1-spec.md): privacy hidden styling, implementation note, data deletion steps, acceptance criteria.
- Lint check: 0 errors, 0 warnings.
- Replaced a.name with getDisplayAccountName(a) in both homeAccounts and addAccounts selectors.
- Seed accounts ("My Wallet" → "Mi Cartera", "Total" → "Total") now display in the current language.
- Custom user-created accounts remain unchanged.
- Lint check: 0 errors, 0 warnings.

[2026-07-22] ~ | Account deletion fallback for default config
- ModifyAccountScreen: after deleting an account, checks if it was the homeDefaultAccountId or addDefaultAccountId.
  - homeDefaultAccountId: resets to null (Total).
  - addDefaultAccountId: falls back to first remaining non-total account, or null.
- DataScreen: clears config table before re-seeding on "Delete all data" to ensure defaults are reset.
- Lint check: 0 errors, 0 warnings.

[2026-07-22] ~ | AccountsScreen: fix Total balance calculation
- Total balance now sums only non-total accounts (filters out is_total === 1), preventing the Total account's own 0 balance from diluting the sum.
- Lint check: 0 errors, 0 warnings.

[2026-07-22] ~ | Fix: multilingual duplicate name guard for categories and accounts
- Replaced getAllDefaultCategoryNames() / getAllDefaultAccountNames() (which collected ALL names in ALL 3 languages and blocked them unconditionally) with ID-based lookups that check the current language and verify DB existence.
- Added getDefaultCategoryIdByName(name) and getDefaultAccountIdByName(name) to src/i18n/index.ts: returns the default entity ID if the name matches a default in the current language, null otherwise.
- CreateCategoryScreen and ModifyCategoryScreen: replaced isDefaultName check with language-aware guard — maps entered name → default ID → English name → DB existence check. Allows reusing deleted default names, blocks only if the corresponding default still exists.
- CreateAccountScreen and ModifyAccountScreen: same fix applied.
- Removed getAllDefaultCategoryNames() and getAllDefaultAccountNames() from src/i18n/index.ts (no longer needed).
- Lint check: 0 errors, 0 warnings.

[2026-07-23] ~ | src/database/repositories/transactionRepo.ts, src/database/webStorage.ts, src/screens/AddTransactionScreen.tsx
- Changed category usage sort from global to per-account: getCategoryUsageCounts now accepts accountId parameter and filters transactions by that account. AddTransactionScreen passes the selected accountId and refreshes usage counts when account changes. Categories now sort by relevance to the selected account.

[2026-07-23] ~ | spec/features/004-add-transaction-screen/1-spec.md
- Updated category grid sorting documentation: usage frequency is now scoped to the selected account, not global. Updated acceptance criteria.

[2026-07-23] + | spec/features/023-photo-attachment/ (1-spec.md, 2-plan.md, 3-tasks.md)
- Created spec for photo attachment feature: camera + gallery on iOS/Android, hidden on web.
- 1-spec.md: 10 functional requirements (platform scope, camera, gallery, thumbnail, persistence, display, cleanup, settings), 18 acceptance criteria.
- 2-plan.md: architecture with expo-image-picker + expo-file-system, data flow diagrams, platform guards, file cleanup utility.
- 3-tasks.md: 13 tasks in 5 phases + verification (database, library install, handlers, UI, i18n/specs).

[2026-07-23] ~ | spec/features/004-add-transaction-screen/1-spec.md
- Updated section 9 (Photo): replaced TODO with reference to 023 spec. Updated acceptance criterion.

[2026-07-23] ~ | spec/features/016-transaction-details-screen/1-spec.md
- Added section 5 (Photo): photo row with thumbnail, full-screen viewer, platform guard. Added 2 acceptance criteria.

[2026-07-23] ~ | spec/features/017-modify-transaction-screen/1-spec.md
- Updated section 9 (Photo): replaced TODO with reference to 023 spec, added preload/replace/remove behavior.

[2026-07-23] ~ | spec/constitution/3-roadmap.md
- Added 023-photo-attachment with pending status.

[2026-07-23] ~ | spec/features/002-db-design/1-spec.md
- Added `photo TEXT` column to transactions table schema (nullable, stores file URI for receipt images).
- Updated functional requirement #4 and added acceptance criterion for photo storage.

[2026-07-23] + | spec/constitution/7-platform-differences.md
- Created platform differences doc: storage layer (SQLite vs localStorage), feature availability matrix, platform guard conventions, photo feature decision, and guidelines for adding new platform-dependent features.

[2026-07-23] + | Feature 023 — Photo Attachment (code implementation)
- Added `photo TEXT` column to transactions table (001_initial.ts) and Transaction type.
- Updated transactionRepo create/update to include photo field.
- Installed expo-image-picker (SDK 54 compatible).
- AddTransactionScreen: implemented camera + gallery handlers with expo-file-system (new API: File, Paths.document), photo state setter, web guard, pass photo to createWithTags.
- ModifyTransactionScreen: same handlers, initializes from transaction.photo, deletes old photo on replace, web guard, pass photo to updateWithTags.
- PhotoSection: added onRemovePhoto prop, Image thumbnail when photoUri set, "×" remove button overlay.
- TransactionDetailsScreen: photo DataRow with thumbnail, full-screen image viewer Modal, deletePhoto in handleDelete.
- PersonalizationScreen: wrapped photo Checkbox with Platform.OS !== 'web' guard.
- i18n: added details_photo, photo_viewer_close, photo_remove in en/es/ca.

[2026-07-23] ~ | spec/constitution/3-roadmap.md
- Marked 023-photo-attachment as completed.

[2026-07-23] ~ | src/screens/AddTransactionScreen.tsx
- Fix: added photo cleanup before setting new URI in handleTakePhoto and handlePickFromGallery (deletes old photo file when replacing).

[2026-07-23] ~ | src/screens/AddTransactionScreen.tsx, src/screens/ModifyTransactionScreen.tsx, src/screens/TransactionDetailsScreen.tsx
- Added error logging (console.warn) to deletePhoto function in all three screens (was silent catch).

[2026-07-23] ~ | src/screens/TransactionDetailsScreen.tsx
- Fix: added useFocusEffect to reload transaction data when screen gains focus, so photo changes from ModifyTransactionScreen appear immediately.

[2026-07-23] + | Multi-photo support (up to 3 photos per transaction)
- PhotoSection: rewrote to support multiple photos (up to 3) with horizontal row layout, individual delete buttons, and "add" button when < 3 photos.
- PhotoSection: added delete confirmation modal (Cancel/Delete) before removing a photo.
- AddTransactionScreen: changed photo state from single URI to string array, stores as JSON string in DB.
- ModifyTransactionScreen: changed photo state from single URI to string array, parses existing photo on mount (backwards compatible with old single URI).
- TransactionDetailsScreen: displays multiple photos in a horizontal row, supports tapping to view in full-screen viewer, deletes all photos on transaction delete.
- i18n: added photo_delete_title and photo_delete_message keys in en/es/ca.
- Backwards compatible: existing single-photo transactions are parsed correctly.

[2026-07-23] ~ | src/database/repositories/transactionRepo.ts
- Fix: deleteAllTransactions() now cleans up photo files from documentDirectory before deleting DB records.
- Fix: deleteByAccountId() now cleans up photo files from documentDirectory before deleting DB records.

[2026-07-23] ~ | src/utils/platform.ts
- Added centralized platform checks (isWeb, isNative, isIOS, isAndroid).
- Updated all files to use centralized platform utils instead of Platform.OS checks.

[2026-07-23] ~ | src/utils/language.ts
- Added centralized language type and checks (Language, isSpanish, isEnglish, isCatalan).
- Updated i18n, formatters, ConfigContext, SettingsScreen, RegionalScreen to use centralized language utils.

[2026-07-23] ~ | src/constants/colors.ts
- Added white color constant (#FFFFFF).
- Updated 15 files to use colors.white instead of hardcoded '#FFFFFF'.
- Fixed 4 remaining Platform.OS checks to use isAndroid from utils/platform.ts.

[2026-07-24] ~ | src/constants/colors.ts
- Added disabled (#475569) and flagColors (senyeraYellow, senyeraRed, spainRed, spainYellow) to centralized color palette.

[2026-07-24] ~ | src/components/IconGrid.tsx, ColorGrid.tsx, screens/ (CreateAccountScreen, CreateCategoryScreen, ModifyAccountScreen, ModifyCategoryScreen, TransactionDetailsScreen, DataScreen)
- Replaced all remaining hardcoded '#F87171' → colors.red, '#94A3B8' → colors.textSecondary, '#475569' → colors.disabled across 15 files.

[2026-07-24] ~ | src/screens/SettingsScreen.tsx, src/screens/settings/RegionalScreen.tsx
- Replaced hardcoded flag colors ('#FCDD09', '#DA2919', '#AA151B', '#F1BF00') → flagColors.* in SenyeraIcon and SpainFlagWeb components.

[2026-07-24] ~ | src/components/ColorGrid.tsx, IconGrid.tsx, PhotoSection.tsx, screens/ (ModifyCategoryScreen, TransactionDetailsScreen)
- Replaced all hardcoded color strings in Ionicons (color="#FFFFFF", color="#F87171", color="#fff") → colors.white / colors.red. Zero remaining hardcoded Ionicon colors.

[2026-07-24] + | src/components/calendars/NavArrows.tsx
- Created shared navigation arrows component with prev/next chevron buttons, onPrev/onNext/nextDisabled/color props. Used by YearNav, MonthNav, and YearGrid.

[2026-07-24] + | src/components/calendars/calendarStyles.ts
- Created shared calendar styles: grid, gridItem, gridItemInner, gridItemText, and FUTURE_OPACITY constant. Used by MonthGrid and YearGrid.

[2026-07-24] ~ | src/components/calendars/YearNav.tsx
- Refactored to use NavArrows component instead of inline Ionicons chevrons.

[2026-07-24] ~ | src/components/calendars/MonthNav.tsx
- Refactored to use NavArrows component instead of inline Ionicons chevrons.

[2026-07-24] ~ | src/components/calendars/YearGrid.tsx
- Refactored to use NavArrows for navigation and calendarStyles for grid/item styles. Removed duplicated inline styles.

[2026-07-24] ~ | src/components/calendars/MonthGrid.tsx
- Refactored to use calendarStyles for grid/item styles. Removed duplicated local styles.

[2026-07-24] ~ | src/components/calendars/DayPicker.tsx
- Added useMemo for today, replaced hardcoded futureDay opacity with FUTURE_OPACITY constant.

[2026-07-24] ~ | src/components/calendars/WeekPicker.tsx
- Replaced hardcoded futureWeek opacity with FUTURE_OPACITY constant.

[2026-07-24] ~ | src/components/calendars/PeriodPicker.tsx
- Fixed Spanish variable names: ANIO_MINIMO → MIN_YEAR, nuevoEstado → nextAllTime, i/f → start/end.

[2026-07-24] + | docs/git-commands.md
- Created git commands reference: opencode rules (read-only, no commit/push/pull), commit message generation workflow (git status + git diff --stat), and branch cleanup command.

[2026-07-24] ~ | PROMPT.md
- Rewrote project description: React Native/Expo personal finance app with SQLite (mobile) and localStorage (web), SDD workflow.
- Added step to read spec/constitution/ and spec/features/ separately.
- Added step to read docs/ (changelog, git workflows, programming concepts, assets).
- Added rule: any code update must be documented in docs/changelog.md.
- Added step 9: commit message workflow via docs/git-commands.md.

[2026-07-24] ~ | docs/programming-concepts.md
- Replaced all Spanish variable names in code examples with English (~30 examples across all sections).
- Updated outdated references: ANIO_MINIMO → MIN_YEAR, PRAGMA user_version description to reflect single-schema approach, fontWeight '800' merged into '700'.
- Updated Drawer description to list implemented screens instead of "placeholders".

[2026-07-24] ~ | docs/git-commands.md
- Fixed branch cleanup regex: added `\s*` to handle the space in `* develop` output from `git branch`, preventing a false error when running the delete command.

[2026-07-24] ~ | Component refactor: quality, deduplication, and shared patterns
- **1.1** DonutChart.tsx: renamed Spanish variables (radio→radius, circunferencia→circumference, grosor→strokeWidth, longitud→arcLength, segmento→segment).
- **1.2** IconGrid, CalculatorModal, ColorPickerModal, NavArrows: replaced hardcoded colors (#334155, '#fff', '#22D3EE', 0.3) with theme tokens (colors.border, colors.white, colors.primary, FUTURE_OPACITY).
- **1.3** CategoryGrid, CategoryFilterModal, IconGrid, SortToggle: replaced `as any` casts with `ComponentProps<typeof Ionicons>['name']`.
- **1.4** CalculatorModal: OP_keys→OP_KEYS, activeColors→c alias.
- **1.5** TagFilterBar: removed dead scrollRef/useRef; CategoryGrid: removed unused index param; PeriodPicker: removed dead allTimeText style.
- **1.6** CalendarModal: replaced direct `Platform` import with `isWeb` from utils/platform.ts.
- **1.7** TagSection, CalendarModal: standardized overlay alpha to 0.6.
- **2** Created `src/components/componentStyles.ts` with shared constants (OVERLAY_BG, MODAL_MAX_WIDTH, MODAL_BORDER_RADIUS, MODAL_PADDING, BUTTON_BORDER_RADIUS) and reusable styles (overlay, modal, buttons, button, buttonText).
- **3A** Created generic `TabBar<T>` component. Updated HomeScreen, CategoriesScreen, AddTransactionScreen, ModifyTransactionScreen, AllTransactionsScreen to use TabBar. Deleted TypeTabs.tsx and AllTypeTabs.tsx.
- **3B** Created `ConfirmationModal` component (reusable Cancel/Confirm with destructive variant).
- **4** Extracted `formatWeekRange`, `formatWeekRangeShort`, `formatPeriodText` to formatters.ts. Updated CalendarModal and CalendarPicker to use them.
- **5** CategoryGrid: replaced local Category interface with database Category type. AccountModal: replaced `onSelect(tempId!)` non-null assertion with null guard.

[2026-07-24] ~ | src/components/calendars/DayPicker.tsx
- Fix: calendar grid now always renders 6 rows (42 cells) regardless of month. Empty cells pad rows 5–6 for months with fewer days (e.g. February with 28 days). Prevents modal height jumping when navigating between months with different row counts (5 vs 6). Affects Day period modal and Period custom range modal.

[2026-07-28] ~ | src/context/AppContext.tsx
- Replaced `case 'custom'` with `default:` in calculateStartEnd switch — the `case 'custom'` branch was unreachable because fetchTransactionsAndTags handles `period === 'custom'` before calling calculateStartEnd.

[2026-07-28] ~ | src/context/ConfigContext.tsx
- Fixed stale closure in updateConfig: added configRef (useRef) so the callback always reads the latest config state, preventing stale values on rapid successive calls.

[2026-07-28] ~ | src/constants/flagColors.ts (+)
- Created flagColors.ts extracted from colors.ts (senyeraYellow, senyeraRed, spainRed, spainYellow). Updated SettingsScreen and RegionalScreen imports.

[2026-07-28] ~ | 13 consumer files
- Removed `import { colors } from '../constants/colors'` from AccountModal, CalculatorModal, ColorGrid, ColorPickerModal, IconGrid, PhotoSection, CreateAccountScreen, CreateCategoryScreen, ModifyAccountScreen, ModifyCategoryScreen, ModifyTagScreen, TransactionDetailsScreen, DataScreen.
- Replaced colors.red→c.red, colors.white→'#FFFFFF', colors.disabled→c.textSecondary, colors.textSecondary→c.textSecondary, colors.primary→'#22D3EE' (static), colors.border→c.border, QUICK_COLORS tokens→inline hex.
- Deleted src/constants/colors.ts (no remaining imports).

[2026-07-28] - | src/constants/platformStyles.ts
- Removed platformStyles.ts (scrollbarFlatList was redundant with global scrollbar CSS injected by ConfigContext). Cleaned up 3 consumers: AllTransactionsScreen, TransactionsScreen, CategoryList.

[2026-07-28] ~ | src/utils/categoryUtils.ts (+), src/constants/types.ts (-)
- Moved sortCategoriesWithOthersLast from constants/types.ts to new utils/categoryUtils.ts. Removed unused `import { Category }` from types.ts. Updated 4 importers: CategoryFilterModal, AddCategoryScreen, CategoriesScreen.

[2026-07-28] ~ | 4 components (CategoryGrid, CategoryFilterModal, IconGrid, SortToggle)
- Fixed ComponentProps import source: changed from `@expo/vector-icons` to `react`/`react-native` (the package only re-exports it; correct source is 'react').

[2026-07-28] ~ | 6 components (AccountModal, CalculatorModal, CalendarModal, ColorPickerModal, PhotoSection, TagSection)
- Replaced hardcoded `'rgba(0,0,0,0.6)'` with shared `OVERLAY_BG` constant from componentStyles.ts.

[2026-07-28] ~ | PhotoSection.tsx
- Removed dead `onPress={() => {}}` wrapper around image thumbnail (placeholder for unimplemented full-screen viewer).

[2026-07-28] ~ | CategoryFilterModal.tsx
- Fixed circuitous import path: `'../components/SearchBar'` → `'./SearchBar'`.

[2026-07-28] ~ | calendars/DayPicker.tsx
- Fixed inconsistent `t()` pattern: now destructures into `labels` variable like the rest of the codebase.

[2026-07-28] ~ | calendars/MonthNav.tsx
- Fixed `today` not memoized: replaced `const today = new Date()` with `useMemo(() => new Date(), [])` for consistency with sibling calendar components.

[2026-07-28] ~ | calendars/MonthGrid.tsx
- Extracted `months` array to module-level constant `MONTHS` instead of recreating it on every render.

[2026-07-28] ~ | calendars/WeekPicker.tsx
- Refactored `formatShortWeek` to use shared `getShortMonthName` utility instead of manual `slice(0,3).toLowerCase()`. Removed unused `getMonthName` import.

[2026-07-28] ~ | calendars/YearGrid.tsx
- Wrapped `years` array in `useMemo` to avoid recomputation on every render.

[2026-07-28] ~ | calendars/PeriodPicker.tsx
- Removed unnecessary `useMemo` wrapping `minDate` — now a module-level `MIN_DATE` constant (evaluated once at module load). Updated `handleAllTime` dependency array.

[2026-07-31] - | src/hooks/useTransactionFilters.ts
- Removed dead code (never imported anywhere). Screens implement filtering/sorting/grouping inline and import SortBy/SortDirection from SortToggle.tsx directly.

[2026-07-31] - | src/i18n/en.ts, es.ts, ca.ts
- Removed 20 unused i18n keys from each language: settings_delete_all_transactions_done, settings_delete_all_data_done, period_custom, cal_month_of, cal_range_from_to, cal_period_from, account_close, add_amount_placeholder, add_tag_urgent, add_tag_recurring, add_tag_personal, add_tag_error_empty, transactions_title, transactions_select_account, nav_add, nav_coming_soon, a11y_select_account, photo_viewer_close, type_expense, type_income.

[2026-07-31] ~ | src/i18n/index.ts
- Replaced 8 near-identical category/account name resolvers with a generic createDefaultResolver factory over the three i18n-key maps (CATEGORY_I18N_KEYS, ACCOUNT_I18N_KEYS, ACCOUNT_DESCRIPTION_I18N_KEYS). Public API unchanged.
- getDefaultXIdByName now uses a language-keyed lookup cache rebuilt on setLanguage instead of iterating Object.entries per call (preserves current-language name matching).

[2026-07-31] ~ | src/navigation/AppNavigator.tsx
- Extracted shared HeaderTitle component; replaced 20 duplicated inline headerTitle blocks.
- Extracted DrawerNavItem helper; unified drawer item styling (added missing fontSize fs(14) on Home item, removed dead activeTintColor).
- Removed dead drawerSection and empty drawerItemLabel styles; drawerTitle fontWeight 800→700.

[2026-07-31] - | src/screens/SettingsScreen.tsx
- Removed dead legacy settings screen (not imported anywhere; the active settings screens live in src/screens/settings/).

[2026-07-31] - | src/constants/types.ts
- Removed orphaned SettingsScreenProps type (its only consumer was the deleted src/screens/SettingsScreen.tsx).

[2026-07-31] ~ | CategoryGrid.tsx, IconGrid.tsx, SortToggle.tsx
- Fixed ComponentProps import source: moved from 'react-native' to 'react' (react-native does not export ComponentProps; 'react' does — consistent with the other 9 files). Resolves 3 pre-existing tsc errors.

[2026-07-31] ~ | calendars/PeriodPicker.tsx
- Restored missing allTimeText style ({ fontWeight: '600' }) referenced by the "All" checkbox label. Resolves 1 pre-existing tsc error.

[2026-07-31] ~ | context/AppContext.tsx
- Fixed tsc error in the transactions useEffect: captured narrowed `const account = activeAccount` after the null guard (function declaration hoisting was losing the narrowing inside the async loadTransactions closure). Resolves 1 pre-existing tsc error.

[2026-07-31] ~ | context/AppContext.tsx, components/CategoryList.tsx, components/BarChart.tsx, components/DonutChart.tsx, constants/types.ts
- Fixed Home showing stale category names after switching language: activeCategories no longer bakes getDisplayCategoryName() into the memoized name (its deps did not include language, so default categories kept the previous language). CategoryList and BarChart now resolve the display name via getDisplayCategoryName() at render time, matching every other consumer.
- BarChart and DonutChart retyped from ChartData[] to CategoryWithTotal[] and keyed by item.id (stable, unique) instead of item.name.
- Removed now-unused ChartData interface from constants/types.ts.

[2026-07-31] ~ | utils/formatters.ts, utils/calculator.ts, components/componentStyles.ts, components/AccountModal.tsx, screens/AccountsScreen.tsx, screens/HomeScreen.tsx, components/CalendarPicker.tsx
- Removed dead formatWeek and the unused componentStyles StyleSheet object (only the scalar constants remain).
- Merged formatWeekRange/formatWeekRangeShort into formatWeekRange(date, shortMonths, includeYear?) using weekStart/weekEnd; collapsed the duplicated ca/es branch in formatDateLong.
- Added getPeriodRange(period, date), formatSignedCurrency, and HIDDEN_BALANCE const; replaced inline signed-currency and '•••••' strings in AccountsScreen, HomeScreen, AccountModal; reused formatSignedCurrency in AccountsScreen totals.
- Hoisted calculator precedence function to module scope; CalendarPicker now uses formatWeekRange.

[2026-07-31] ~ | components/SelectorInline.tsx, screens/settings/settingsStyles.ts, screens/settings/AppearanceScreen.tsx, screens/settings/RegionalScreen.tsx, screens/settings/PersonalizationScreen.tsx, screens/settings/SettingsScreen.tsx, screens/settings/DataScreen.tsx, components/ConfirmationModal.tsx
- Extracted duplicated inline selector into shared components/SelectorInline.tsx with typed Option<T> (optional icon); Appearance, Regional and Personalization screens now use it (Personalization's SelectorRadio removed).
- Added shared screens/settings/settingsStyles.ts (container/content/section/card/label) used by the four settings subscreens.
- SettingsScreen: typed Subsection icon as Ionicons name and screen as the four paramless settings routes, removing both as any casts.
- DataScreen: replaced the three hand-rolled delete modals with ConfirmationModal, extended with a children slot for the DELETE text input; removed dead modal styles.

[2026-07-31] ~ | components/IconGrid.tsx, constants/accountIcons.ts, components/Fab.tsx, hooks/useUniqueNameCheck.ts, screens/CreateAccountScreen.tsx, screens/ModifyAccountScreen.tsx, screens/CreateCategoryScreen.tsx, screens/ModifyCategoryScreen.tsx, screens/CreateTagScreen.tsx, screens/ModifyTagScreen.tsx, screens/CategoriesScreen.tsx, screens/AddCategoryScreen.tsx, screens/TagsScreen.tsx, screens/AccountsScreen.tsx, screens/HomeScreen.tsx, components/CategoryGrid.tsx, utils/categoryUtils.ts, database/repositories/accountRepo.ts, database/webStorage.ts
- Generalised IconGrid into the shared icon picker (icons prop, selectedColor tinting, explicit shape); typed CATEGORY_ICONS and ACCOUNT_ICONS as IconName, removing the 4 duplicated grids and their as any Ionicons casts in the create/modify account and category screens.
- New components/Fab.tsx replacing the byte-identical floating action button in Home, Accounts, Categories, AddCategory and Tags screens.
- New hooks/useUniqueNameCheck.ts centralising the debounced duplicate-name check with timer cleanup on unmount (tag screens previously leaked pending timers); now used by all six create/modify entity screens (tag inputs also got maxLength).
- Categories and AddCategory screens now render through CategoryGrid (new hideTitle prop) instead of hand-rolled tiles.
- sortCategoriesWithOthersLast now compares getDisplayCategoryName, fixing the ordering of default categories in ca/es.
- Added accountRepo.getById (native + web); ModifyAccountScreen no longer loads the whole account list to find one account.
- ModifyAccount and ModifyTag delete dialogs now use ConfirmationModal (ModifyTag was missing onRequestClose).

[2026-07-31] ~ | context/AppContext.tsx, screens/HomeScreen.tsx, screens/AllTransactionsScreen.tsx, utils/formatters.ts
- Replaced the 4 duplicated period-range computations (calculateStartEnd in AppContext, the two byte-identical IIFEs in HomeScreen, computePeriodDates in AllTransactionsScreen) with the shared getPeriodRange(period, date) from utils/formatters.ts.

[2026-07-31] + | hooks/useTransactionFilters.ts, utils/transactionTags.ts
- Created useTransactionFilters hook encapsulating transaction filtering (account, type, category, period, tags), sorting, date grouping and tagsByTransaction batch loading; used by both transaction listing screens.
- Created utils/transactionTags.ts with the buildTagsByTransactionMap helper and TagsByTransaction type.

[2026-07-31] ~ | screens/TransactionsScreen.tsx, screens/AllTransactionsScreen.tsx
- Refactored both screens to consume useTransactionFilters; removed duplicated account/tag/sort/grouping logic and tags-loading effects from each screen.

[2026-07-31] + | utils/amountInput.ts, components/AmountInput.tsx
- Created shared amount parsing/format utils (parseAmountInput, parseAmountDisplay, parseAmountValue, MAX_AMOUNT_INTEGER_DIGITS) and AmountInput component; AddTransaction and ModifyTransaction screens now use them, removing their duplicated parseAmountInput/formatAmountDisplay, focus/invalid state and amount-row styles.

[2026-07-31] + | components/AccountTrigger.tsx
- Created shared account selector trigger used by TransactionsScreen and AllTransactionsScreen, replacing the duplicated account-row blocks (accountsWithBalance.find + IIFE icon) and their accountTrigger styles.

[2026-07-31] ~ | components/CommentInput.tsx, screens/AddTransactionScreen.tsx, screens/ModifyTransactionScreen.tsx
- CommentInput now owns the debounced comment-suggestion search (300 ms, transactionRepository.searchComments, skipNextSearch on suggestion select) and renders the suggestions panel; both form screens removed their local suggestion state, effects, handleSelectSuggestion and inline panel.

[2026-07-31] + | hooks/usePhotos.ts, utils/photoUtils.ts
- Created usePhotos hook (take/pick/remove photo with copy to app document dir) and photoUtils (parsePhotos for the DB photo field, deletePhotoFile); AddTransaction, ModifyTransaction and TransactionDetails screens now share them, removing the triplicated deletePhoto/take/pick logic and JSON.parse(photo) re-implementations.

[2026-07-31] ~ | screens/AddTransactionScreen.tsx, screens/ModifyTransactionScreen.tsx
- Submit handlers now reuse formatDateForDB(day) instead of the inlined y/m/d/h/min/s string building.

[2026-07-31] ~ | screens/TransactionDetailsScreen.tsx
- Replaced the hand-rolled delete modal with the shared ConfirmationModal; removed the redundant mount useEffect (data is already reloaded by the useFocusEffect).

[2026-08-01] ~ | Phase 5 Tier 1 cross-cutting cleanup
- T1 dead code removal: deleted unused exports (LANGUAGES/isSpanish/isEnglish, getCategoryName, settings_text key, 19 *ScreenProps types), removed dead total prop from CategoryList and unused navigation prop from the 4 settings subscreens.

[2026-08-01] ~ | components/, screens/
- T2 typed icons: replaced all 'as any' / ComponentProps<Ionicons>['name'] casts with IconName across 17 screens and components.

[2026-08-01] + | constants/types.ts, database/helpers.ts
- T3 shared constants/helpers: added USER_ID, MAX_VISIBLE_CATEGORIES, DEBOUNCE_MS, MAX_PHOTOS in constants/types.ts and isTotalAccount + UNTAGGED_ID in database/helpers.ts; replaced all hardcoded user_id:1 literals, is_total checks, and local GRID_ROWS/DEBOUNCE_MS/MAX_PHOTOS declarations across screens and hooks.

[2026-08-01] ~ | screens/, database/, context/
- T4 bug fixes: AllTransactionsScreen custom-range end normalized to 23:59:59.999; getById added to native/web transaction repos and used by TransactionDetailsScreen; HomeScreen loadTagBreakdowns now Promise.all with cancellation flag and try/catch; checkNameDuplicate wrapped in try/finally in CreateTag/ModifyTag screens; prefill-clobber guards (userEditedRef) added to ModifyTag/ModifyCategory screens.

[2026-08-01] + | components/EmptyState.tsx, components/DrawerMenuButton.tsx, components/IconBadge.tsx
- T5 component consolidation: created EmptyState, DrawerMenuButton and IconBadge (with iconRadius helper); applied EmptyState to 10 sites, DrawerMenuButton to 5 sites, IconBadge to 16 sites; applied shared MODAL_*/BUTTON_BORDER_RADIUS constants from componentStyles.ts to 7 modals; extended ConfirmationModal with moveLabel/onMove and converted PhotoSection and ModifyCategoryScreen delete modals; memoized TransactionRow in TransactionGroup and added useCallback to CategoryList handlers.

[2026-08-01] ~ | components/calendars/, components/charts/, components/
- T6 prop drilling removal: DayPicker/WeekPicker/PeriodPicker/CalendarModal/CalendarPicker now read config.firstDayOfWeek internally (firstDay prop removed from all call sites); DonutChart/BarChart/CategoryList read config.currency/separator/textSize internally.

[2026-08-01] ~ | utils/formatters.ts, components/calendars/
- T7 calendar date-math centralization: exported weekEnd (sets 23:59:59.999) and dayOffset from formatters.ts; formatWeekRange accepts firstDay; exported MIN_DATE and shared container style from calendarStyles.ts; DayPicker/WeekPicker/MonthGrid/YearGrid/PeriodPicker/CalendarModal now share these, removing duplicated month/date constructions.

[2026-08-01] ~ | utils/calculator.ts, database/webStorage.ts, screens/, context/AppContext.tsx, i18n/index.ts
- T8 type-safety pass: removed all non-null assertions (pop()!, description!, selectedIcon!/selectedColor!, categoryId!/numericAmount!, activeAccount!, nameLookup!) via narrowed locals/guards; repo-wide 'as any' sweep clean.

[2026-08-01] ~ | screens/settings/RegionalScreen.tsx
- Renamed Spanish-named constants to English: PRIMER_DIA -> FIRST_DAY_OPTIONS, DIVAS -> CURRENCIES.

[2026-08-01] ~ | constants/types.ts, components/, screens/
- Replaced magic shape/chart strings with typed constants in constants/types.ts: BADGE_SHAPES + BadgeShape (circle/rounded), CONFIG_ICON_SHAPES + ConfigIconShape (square/circle), CHART_TYPES + ChartType (donut/bar); applied across IconBadge, IconGrid, config defaults (ConfigContext/configRepo/webStorage), AppearanceScreen and all IconBadge shape ternaries in 10 components/screens.

[2026-08-01] ~ | constants/types.ts, utils/language.ts, context/ConfigContext.tsx, database/repositories/configRepo.ts, database/webStorage.ts, screens/, components/
- Tier A domain constants: added TRANSACTION_TYPES + TransactionType, TYPE_FILTERS + TransactionTypeFilter, PERIODS + Period, THEMES + Theme, TEXT_SIZES + TextSize, SORT_BY + SortBy, SORT_DIRECTIONS + SortDirection and CALC_KEYS to constants/types.ts, plus LANGUAGES + Language in utils/language.ts; applied across ConfigContext, config defaults (configRepo/webStorage), CalculatorModal, SortToggle, useTransactionFilters, PeriodTabs, CalendarModal/CalendarPicker, formatters, HomeScreen, AppContext, AddTransaction/AllTransactions/Categories/CategoryFilterModal/CreateCategory/ModifyCategory/ModifyTransaction/TransactionDetails/Transactions screens and TransactionGroup; AppearanceScreen theme options renamed THEMES -> THEME_OPTIONS and RegionalScreen language options renamed LANGUAGES -> LANGUAGE_OPTIONS to avoid TDZ collisions.
[2026-08-01] ~ | utils/color.ts, constants/themes.ts, components/componentStyles.ts, components/IconBadge.tsx, components/, screens/
- Tier B color/alpha helpers: new utils/color.ts with withAlpha(color, percent); WHITE/BLACK exported from constants/themes.ts and PILL_RADIUS from componentStyles.ts; IconBadge backgroundAlpha prop is now a percent number; replaced all '+<hex>' alpha suffixes (CategoryGrid, CategoryFilterModal, IconGrid, ConfigContext scrollbars), backgroundAlpha string literals, 'round ? 999 : N' ternaries and '#FFFFFF'/'#000' color literals across 11 components/screens.
[2026-08-01] ~ | constants/types.ts, screens/, components/, database/webStorage.ts, utils/amountInput.ts
- Tier C limit constants: added MAX_CATEGORY_NAME_LENGTH/MAX_ACCOUNT_NAME_LENGTH (30), MAX_TAG_NAME_LENGTH (20), MAX_NOTE_LENGTH (200), MAX_COMMENT_LENGTH (4096), MAX_VISIBLE_TAGS (3), MAX_SUGGESTIONS (5) and DECIMAL_PLACES (2) to constants/types.ts; replaced local MAX_NAME_LENGTH/MAX_NOTE_LENGTH consts and literal 20/4096/3/5/2 across CreateAccount/ModifyAccount/CreateCategory/ModifyCategory/CreateTag/ModifyTag screens, TagSection, CommentInput, CategoryList, webStorage searchComments and amountInput decimals.
[2026-08-01] ~ | utils/formatters.ts, screens/HomeScreen.tsx, screens/AllTransactionsScreen.tsx
- Tier D date-time utils: added startOfDay/endOfDay to utils/formatters.ts; refactored weekStart/weekEnd/getPeriodRange/isFutureDate to use them and replaced the setHours(0,0,0,0)/setHours(23,59,59,999) duplicates in HomeScreen and AllTransactionsScreen custom-range handlers.
[2026-08-01] + | constants/currencies.ts, utils/formatters.ts, context/ConfigContext.tsx, database/repositories/configRepo.ts, database/webStorage.ts, database/seedData.ts, screens/settings/RegionalScreen.tsx
- Tier E currency symbols: created constants/currencies.ts with DEFAULT_CURRENCY ('€') and CURRENCY_OPTIONS ({ value, labelKey } for euro/dollar/pound/yen); replaced all '€' defaults across formatters, ConfigContext, configRepo, webStorage and seedData; RegionalScreen CURRENCIES now derive from CURRENCY_OPTIONS keeping the labels.currency_* mapping.
[2026-08-01] ~ | constants/types.ts, context/ConfigContext.tsx, database/repositories/configRepo.ts, database/webStorage.ts, utils/formatters.ts, utils/amountInput.ts, components/calendars/, screens/settings/RegionalScreen.tsx
- Tier F config domain constants: added FIRST_DAYS + FirstDay (monday/sunday) and DECIMAL_SEPARATORS + DecimalSeparator (comma/dot) to constants/types.ts; applied to Config.firstDayOfWeek/decimalSeparator types and all defaults, formatters params/defaults (weekStart/weekEnd/dayOffset/formatWeekRange/formatCurrency/formatSignedCurrency), amountInput formatAmountDisplay, WeekPicker sameWeek, DayPicker header compare and RegionalScreen separator/first-day options + FirstDay cast.
[2026-08-01] ~ | context/AppContext.tsx, screens/HomeScreen.tsx, database/repositories/transactionRepo.ts, database/webStorage.ts, hooks/useTransactionFilters.ts, screens/ModifyTransactionScreen.tsx, components/TagSection.tsx
- W1 correctness pass: added cancellation flags to the transactions/totals/balances fetch effects and a transactionsVersion counter so all-time totals and balances no longer re-fire on every transactions change; extracted defaultCustomDate() helper; breakdownByCategoryAndTag now accepts accountId: number | null in both backends and HomeScreen passes null for the Total account (fixes empty breakdown on Total); useTransactionFilters resyncs selectedAccountId when the active account changes; ModifyTransactionScreen falls back to the first non-Total account instead of hardcoded 1 and cancels stale tag loads; webConfigRepo.get() guards corrupted JSON and save() no longer relies on 	his; TagSection clears its debounce timer on unmount; searchComments uses MAX_SUGGESTIONS instead of literal 5.
[2026-08-01] ~ | constants/types.ts, database/helpers.ts, database/configDefaults.ts, database/webStorage.ts, database/repositories/ (configRepo, transactionRepo, userRepo, accountRepo, categoryRepo, tagRepo), context/ConfigContext.tsx, context/AppContext.tsx, i18n/index.ts, utils/ (formatters, platform, badgeShape), components/ (SortToggle, AccountTrigger, AccountModal, CategoryList, CategoryGrid, CalendarModal, TagFilterBar), screens/ (HomeScreen, AccountsScreen, ModifyCategoryScreen, TransactionDetailsScreen, AllTransactionsScreen, ModifyTransactionScreen)
- W2 consistency pass: added UNTAGGED_LABEL constant replacing the 3 raw 'Untagged' strings in the tag-breakdown queries; deleteTransactionPhotos now reuses parsePhotos/deletePhotoFile from photoUtils and drops the any-typed params; buildUpdateQuery takes Partial<Record<string, string|number|null>> instead of Record<string, any>; removed unused exports isIOS, getShortMonthName and the SortToggle SortBy/SortDirection re-export; introduced StringKeyOf<T> so i18n resolver maps and CalendarModal title keys drop their as-string casts while keeping type safety; created configDefaults.ts with DEFAULT_CONFIG and toConfigRows shared by ConfigContext, configRepo and webStorage (removing 3 duplicated defaults objects and the save-time reverse-map); added dbTimestamp() and unified created_at timestamps across all native repos and webStorage (now YYYY-MM-DD HH:MM:SS everywhere); added resolvePeriodRange() used by AppContext, HomeScreen (x2) and AllTransactionsScreen; added badgeShapeFor() replacing 6 duplicate config-shape-to-badge ternaries across 8 components/screens.
[2026-08-01] ~ | components/TransactionGroup.tsx, screens/TransactionsScreen.tsx, screens/AllTransactionsScreen.tsx, hooks/useFontSize.ts, context/ConfigContext.tsx, database/repositories/accountRepo.ts, database/webStorage.ts, context/AppContext.tsx, screens/AccountsScreen.tsx
- W3 performance pass: TransactionGroup wrapped in memo and onTransactionPress hoisted to useCallback in TransactionsScreen and AllTransactionsScreen (stable refs for SectionList renderSectionHeader); useFontSize returns a memoized callback keyed on config.textSize; ConfigContext updateConfig wrapped in useCallback and the provider value memoized (no longer rebuilt each render); replaced the per-account getCurrentBalance N+1 with a single batched getBalances() (one grouped SQL query in accountRepo, one localStorage pass in webStorage) used by AppContext.calculateBalances and AccountsScreen.loadData.
[2026-08-01] ~ | database/database.ts, database/photoCleanup.ts (new), database/repositories/ (transactionRepo, accountRepo, categoryRepo), screens/ (AddTransactionScreen, AccountsScreen, ModifyAccountScreen), database/webStorage.ts
- W6 correctness pass: initDatabase now runs PRAGMA foreign_keys = ON so native ON DELETE CASCADE actually fires; extracted shared deleteTransactionPhotos helper (database/photoCleanup.ts) and accountRepo.delete/categoryRepo.delete now delete associated transaction photos and transactions explicitly instead of relying on cascades; guarded the last 3 unguarded async loads (AddTransactionScreen usage counts, AccountsScreen loadData, ModifyAccountScreen getById); webStorage.breakdownByCategoryAndTag now matches native OR semantics for combined untagged+regular tag filters (was returning [] while native returned both buckets).
[2026-08-01] ~ | database/ (helpers, configDefaults, webStorage, migrations/003_config, repositories/ (tagRepo, configRepo, accountRepo, categoryRepo))
- W7 DB-layer consolidation: removed duplicate getByTransactionIds from tagRepo and webTagRepo (transactionRepository.getTagsByTransactionIds is the single API); 003_config.ts now seeds from toConfigRows(DEFAULT_CONFIG) instead of a hardcoded 15-row array; parseConfig iterates the exported DB_KEY_MAP with a coercion table (booleans, int-or-null ids, firstDayOfWeek) replacing the hand-mapped 15 fields; shared buildNameExistsQuery (native) and nameExists (web) collapse the 6 near-identical existsByName implementations.
[2026-08-02] + | hooks/ (useFocusLoad.ts, useDebouncedCallback.ts), components/ (ModalShell.tsx, CategoryTile.tsx, ListItemRow.tsx, form/ (8 files), settings/ (SettingsSection.tsx, SettingsRow.tsx, CheckboxRow.tsx, ToggleRow.tsx, settingsStyles.ts)), hooks/useColorSelection.ts, navigation/AppNavigator.tsx, components/SelectorInline.tsx
- W8a hook extraction: new useFocusLoad (async data + loading on focus with cancellation) and useDebouncedCallback; useUniqueNameCheck is now a thin wrapper; applied to CommentInput, TagSection, TransactionsScreen, AllTransactionsScreen and TransactionDetailsScreen.
- W8b ModalShell extraction: new ModalShell.tsx (visible/onClose/maxWidth/padding/overlayPadding/maxHeight/backgroundColor/shadow; web boxShadow vs native elevation) replaces the 8 duplicated RN Modal + overlay implementations in AccountModal, ColorPickerModal, ConfirmationModal, CalendarModal, CalculatorModal, PhotoSection, TagSection and ModifyCategoryScreen.
- W8c list-row/tile extraction: new CategoryTile.tsx (icon/color/shape/label/selected/checkmark/dashed with withAlpha selected state) and ListItemRow.tsx (title/icon/badge/leading/middle/right/divider/onPress with custom hitSlop type); applied to CategoryGrid, CategoryFilterModal, AccountModal, ModifyCategoryScreen select list, AccountsScreen, TransactionGroup and CategoryList.
- W8d form extraction: new shared form primitives (SectionTitle, LabeledTextField, PrimaryButton, FormError, DeleteButton, KeyboardSpacer, FormScrollView, formStyles) and useColorSelection hook (auto-detects custom color outside QUICK_COLORS); Create/Modify Account, Create/Modify Category and Create/Modify Tag forms rebuilt on them, removing duplicated input/counter/button/keyboard styles and the per-screen QUICK_COLORS custom-color logic.
- W8e data maps + settings components: AppNavigator now declares SCREENS (Stack.Screen via .map with icon/label/drawerMenu flags) and DRAWER_ITEMS (.map with separator) data instead of 20 duplicated Stack.Screen and 6 DrawerNavItem blocks; the drawer menu headerLeft is set centrally in the navigator (removing the per-screen useFocusEffect/useLayoutEffect setOptions blocks and DrawerMenuButton imports in Accounts/Categories/AllTransactions/Tags screens); new settings components (SettingsSection, SettingsRow, CheckboxRow, ToggleRow) with settingsStyles moved to components/settings; SettingsScreen and DataScreen rows and PersonalizationScreen checkbox/toggle rows refactored onto them; SelectorInline now uses the useFontSize hook instead of inlining scaleFontSize.
[2026-08-02] ~ | constants/ (types.ts, calendar.ts, themes.ts), utils/ (calculator.ts, formatters.ts, color.ts usage), components/ (CalculatorModal.tsx, calendars/ (DayPicker.tsx, MonthGrid.tsx, MonthNav.tsx, YearGrid.tsx, WeekPicker.tsx), TagFilterBar.tsx, DaySelector.tsx, TransactionGroup.tsx, AmountInput.tsx, IconGrid.tsx, ColorGrid.tsx, CategoryTile.tsx, AccountModal.tsx, SelectorInline.tsx, TagFilterBar.tsx), screens/ (AccountsScreen.tsx, AddTransactionScreen.tsx, ModifyTransactionScreen.tsx, TransactionDetailsScreen.tsx, ModifyCategoryScreen.tsx, settings/DataScreen.tsx)
- W9 literal sweep (alpha/calendar/calculator): replaced ad-hoc hex-alpha strings ('20', '22', '30', '40', '60', 'CC') with withAlpha(color, n) and 8-hex-digit literals across components and screens; hardcoded calendar numbers (days in week, months in year, years per page, grid cells, day width) moved to constants/calendar.ts; calculator symbols ('+', '-', '*', '/', '.', backspace) centralized in CALC_KEYS; magic strings ('transparent', 'DELETE' confirmation) replaced by TRANSPARENT constant and DELETE_ALL_CONFIRMATION; misc single-use '15'/'25' sizing literals resolved.
[2026-08-02] ~ | AGENTS.md
- W10 docs fix: corrected the DATABASE section to the actual state (3 idempotent migrations in src/database/migrations/ with no version counter; all statements use CREATE TABLE/INDEX IF NOT EXISTS) replacing the stale "Current version: 5" claim.
[2026-08-02] ~ | database/ (database.ts, webStorage.ts, photoCleanup.ts, repositories/ (accountRepo.ts, categoryRepo.ts, transactionRepo.ts), migrations/ (002_seed.ts, 003_config.ts)), utils/formatters.ts, components/ (TransactionGroup.tsx, AccountTrigger.tsx), hooks/useTransactionFilters.ts, screens/ (AddTransactionScreen.tsx, ModifyTransactionScreen.tsx, TransactionDetailsScreen.tsx, ModifyCategoryScreen.tsx, settings/DataScreen.tsx), context/AppContext.tsx
- P1 correctness fixes: native seed data now only inserted when the users table is empty (mirrors web guard), fixing deleted seed accounts/categories resurrecting on relaunch; new parseDbDate helper parses DB date strings from components (no engine-dependent new Date on 'YYYY-MM-DD HH:mm:ss' or UTC-midnight date-only strings) applied to TransactionGroup headers, useTransactionFilters sort, TransactionDetailsScreen and ModifyTransactionScreen; multi-statement writes made atomic via withTransactionAsync (account/category delete, deleteAllTransactions, createWithTags, updateWithTags, new resetDatabase for the delete-all-data flow, new reassignAndDelete on category repo); refreshAccounts revalidates activeAccount after deletion; hardcoded `?? 1` account-id fallbacks replaced with first non-total account (undefined-safe), AccountTrigger accepts an optional account id.
[2026-08-02] ~ | hooks/useFocusLoad.ts, database/photoCleanup.ts, context/ConfigContext.tsx, screens/ (settings/DataScreen.tsx, HomeScreen.tsx), i18n/ (en.ts, es.ts, ca.ts)
- P2 error-handling: useFocusLoad now catches loader rejection (clears the stuck loading spinner, logs); deleteTransactionPhotos logs instead of swallowing; ConfigContext.updateConfig logs save failures; DataScreen export/delete-all flows alert on failure with new settings_delete_*_error_* i18n keys (en/es/ca); HomeScreen tag-breakdown catch logs.[2026-08-02] + | P3 parity + i18n (FinlyApp)
- webStorage.searchComments now sorts results alphabetically to match native ORDER BY description.
- transactionRepo.getCategoryUsageCounts now filters the join by t.type, matching web semantics.
- transactionRepo.breakdownByCategoryAndTag untagged row now uses COALESCE and HAVING to emit only when total > 0, matching web.
- CategoryList renders localized "Untagged" label (home_tag_untagged) via t() instead of hardcoded UNTAGGED_LABEL.[2026-08-02] ~ | FinlyApp (screens/ (TransactionsScreen.tsx, AllTransactionsScreen.tsx, HomeScreen.tsx, AccountsScreen.tsx), components/ (TransactionGroup.tsx, ListItemRow.tsx, CategoryTile.tsx, CategoryGrid.tsx), database/ (repositories/transactionRepo.ts, webStorage.ts))
- P4 performance: TransactionsScreen and AllTransactionsScreen switched from renderItem={null} + heavy section-header grouping to a proper virtualized SectionList (memoized renderItem/renderSectionHeader/keyExtractor, initialNumToRender 12, windowSize 7, removeClippedSubviews). TransactionGroup refactored into exported memoized TransactionRow and TransactionDateHeader (default grouped export removed as dead code).
- ListItemRow and CategoryTile wrapped in memo; CategoryGrid render fns memoized so tiles/rows skip redundant re-renders.
- HomeScreen N+1 eliminated: new breakdownByCategoriesAndTags (native single-grouped SQL over category_id IN (...); web single-pass) replaces one breakdownByCategoryAndTag query per visible category.[2026-08-02] ~ | FinlyApp (tsconfig.json, navigation/AppNavigator.tsx, utils/transactionTags.ts, components/componentStyles.ts, database/database.ts)
- P5 hygiene + versioning: enabled verbatimModuleSyntax in tsconfig (type-only imports converted across 52 files, all TS1484 resolved); ScreenDef component typed via imported ComponentType; removed non-null assertion in buildTagsByTransactionMap; removed dead MODAL_MAX_WIDTH/MODAL_PADDING constants; initDatabase now runs a PRAGMA user_version-based migration runner (SCHEMA_VERSION 3: schema, seed data, seed config) that skips already-applied steps and avoids re-seeding existing installs.[2026-08-02] ~ | screens/ModifyCategoryScreen.tsx
- Added marginTop 16 to the Delete button (styles.deleteButton) so it no longer sits flush against the Color section, matching the gap used by the Add button in CreateCategoryScreen.

[2026-08-03] - | FinlyApp (database/ (repositories/ (transactionRepo.ts, userRepo.ts), webStorage.ts, index.ts), components/settings/SettingsSection.tsx, components/IconBadge.tsx, constants/currencies.ts, utils/ (formatters.ts, amountInput.ts, transactionTags.ts), database/helpers.ts)
- Dead code removal: deleted transactionRepo/webStorage dead methods deleteByAccountId, reassignCategory, breakdownByCategories, breakdownByCategoryAndTag and the orphaned CategoryBreakdown interface; removed the entire unused user repository module (userRepo.ts, webUserRepo and the userRepository export in database/index.ts); deleted unreferenced components/settings/SettingsSection.tsx; dropped internal-only exports getPeriodRange/weekEnd (formatters), MAX_AMOUNT_INTEGER_DIGITS (amountInput), iconRadius (IconBadge), CurrencyOption (currencies), NameTable (helpers) and TransactionTagLink (transactionTags).

[2026-08-03] + | FinlyApp (components/TransactionForm.tsx, utils/pendingCategory.ts)
[2026-08-03] ~ | screens/ (AddTransactionScreen.tsx, ModifyTransactionScreen.tsx, AddCategoryScreen.tsx, CreateCategoryScreen.tsx)
- TransactionForm unification: new shared TransactionForm component replaces the ~93% duplicated Add/Modify transaction form (all state, usage-sorted category grid, pending-category/usage-count focus logic, tag preload via transactionId prop, submit flow, the 3 modals and styles); AddTransactionScreen and ModifyTransactionScreen are now thin wrappers providing initial values, submit label/error keys and the create/update repo call; pending-category singleton moved to utils/pendingCategory.ts so the form and AddCategoryScreen/CreateCategoryScreen no longer import from AddTransactionScreen; Modify now loads category usage counts on focus like Add, making both screens sort categories by usage consistently.

[2026-08-03] + | FinlyApp (hooks/useBalanceVisibility.ts, hooks/useNameDuplicateCheck.ts, utils/formHints.ts, components/IconColorSection.tsx, components/AccountForm.tsx)
[2026-08-03] ~ | screens/ (HomeScreen.tsx, AccountsScreen.tsx, CreateAccountScreen.tsx, ModifyAccountScreen.tsx, CreateCategoryScreen.tsx, ModifyCategoryScreen.tsx, CreateTagScreen.tsx, ModifyTagScreen.tsx)
- Phase 2b shared form logic: new useBalanceVisibility hook (isBalanceHidden + toggleReveal, resets on focus) applied to HomeScreen and AccountsScreen, removing the duplicated isRevealed/useFocusEffect trio; new useNameDuplicateCheck hook centralizes the 6 duplicated checkNameDuplicate + useUniqueNameCheck + nameError/checkingName blocks (default-English-name resolution and optional excludeId) now used by Create/Modify Account, Create/Modify Category and Create/Modify Tag; new formHints helpers getIconColorHintText/getNameHintText replace the per-screen getHintText functions; new IconColorSection bundles SectionTitle + IconGrid + ColorGrid + ColorPickerModal (internal picker visibility) applied to Create/Modify Account and Create/Modify Category; new shared AccountForm component (name field, IconColorSection, note field, hint, delete section, submit button, keyboard spacer) used by both CreateAccountScreen and ModifyAccountScreen, which became thin stateful wrappers.

[2026-08-03] ~ | FinlyApp (constants/types.ts, screens/ (HomeScreen.tsx, AccountsScreen.tsx, AddCategoryScreen.tsx, CreateCategoryScreen.tsx, ModifyCategoryScreen.tsx, TransactionsScreen.tsx, AllTransactionsScreen.tsx, CreateAccountScreen.tsx, ModifyAccountScreen.tsx, CreateTagScreen.tsx, ModifyTagScreen.tsx, TagsScreen.tsx, CategoriesScreen.tsx, TransactionDetailsScreen.tsx, settings/SettingsScreen.tsx), components/ (AccountForm.tsx, CategoryFilterModal.tsx), screens/settings/DataScreen.tsx)
- Phase 4 small fixes: new shared `NavigationProp<RouteName>` type in constants/types.ts replacing the 15 per-screen `NativeStackNavigationProp<RootStackParamList, 'X'>` declarations (screens import the shared type and pass their route name; React Navigation types unchanged); fix ModifyAccountScreen last-account check now counts only non-Total accounts so the last real account can't be deleted while the Total pseudo-account is present; DataScreen merged duplicate closeDeleteAll/closeDeleteAllWithText helpers; CategoryFilterModal empty-sections condition simplified to `sections.every(...)`; AccountForm removed the redundant MAX_NOTE_LENGTH onChangeText guard (maxLength already caps input); HomeScreen extracted the inline balance-row style to styles.balanceRow.

[2026-08-03] + | FinlyApp (vitest.config.mts, tests/ (utils/ (calculator.test.ts, formatters.test.ts, amountInput.test.ts, categoryUtils.test.ts, transactionTags.test.ts, color.test.ts), database/helpers.test.ts)), docs/harnesses.md
[2026-08-03] ~ | FinlyApp/package.json
- Phase A test harness: added Vitest + happy-dom dev dependencies, vitest.config.mts (happy-dom environment, tests/ include), and npm scripts test / test:watch / typecheck / test:all (typecheck + lint + test). Added 71 unit tests covering pure-logic modules free of React Native imports (calculator precedence/decimals/MAX_VALUE, formatters 2-decimal rounding and DB date conversion, amount input rules, category Others-last sorting, tag map grouping, withAlpha clamping, DB query builders), with regression seeds from previously fixed bugs. Added docs/harnesses.md describing the full verification harness stack (implemented + planned phases).

[2026-08-03] + | FinlyApp (tests/database/ (sqliteMock.ts, contractTypes.ts, contractSuite.ts, sqliteContract.test.ts, webContract.test.ts, dbDrift.test.ts), package.json), docs/harnesses.md
- Phase B dual-storage contract suite: added sql.js + @types/sql.js dev deps; built an expo-sqlite → sql.js mock (sqliteMock.ts, lastInsertRowid via SELECT last_insert_rowid()) so the real native repos run against real SQLite in Node; added a shared contract suite (contractSuite.ts + contractTypes.ts) executed against both the web localStorage repos (webContract.test.ts) and the native SQLite repos (sqliteContract.test.ts); added a DB drift test (dbDrift.test.ts) asserting PRAGMA table_info vs types.ts, seed counts, user_version 3, config rows == DB_KEY_MAP and init idempotence.
- The contract suite surfaced a name-sort drift: native ORDER BY name is binary while web uses localeCompare (case-insensitive).

[2026-08-03] ~ | src/database/repositories/ (accountRepo.ts, categoryRepo.ts, transactionRepo.ts), docs/harnesses.md
- Fixed the name-sort drift by standardizing native sorts to case-insensitive collation: accountRepo.list and categoryRepo.list → ORDER BY name COLLATE NOCASE, transactionRepo.searchComments → ORDER BY description COLLATE NOCASE, transactionRepo.getCategoryUsageCounts → ORDER BY count DESC, c.name COLLATE NOCASE ASC. A mixed-case ordering test in the contract suite guards this.
- docs/harnesses.md: marked Phase B implemented and documented the sql.js mock, the six test files and the drift findings/fix.

[2026-08-03] ~ | FinlyApp/App.tsx, FinlyApp/src/components/Fab.tsx
- Web console-warning fixes: splash animations now use USE_NATIVE_DRIVER (Platform.OS !== 'web') instead of useNativeDriver: true, removing the "useNativeDriver is not supported" warning on web; Fab.tsx split the drop shadow into fabShadowNative (elevation + shadow*) and fabShadowWeb (boxShadow) via isWeb, removing the "shadow* style props are deprecated" warning. Remaining dev-only noise (gesture-handler/screens pointerEvents prop deprecation, RN DevTools message-channel error) originates in third-party libraries and is not patched.

[2026-08-03] ~ | FinlyApp/src/components/Fab.tsx
- Final shadow* warning fix: react-native-web preprocesses every style registered via StyleSheet.create at module load and warns on shadow* keys even if never applied, so the previous split (conditional at render) still warned on web. Hoisted fabShadowNative and fabShadowWeb out of StyleSheet.create into module-level plain constants; RNW no longer preprocesses them, removing the warning while keeping the native (elevation + shadow*) and web (boxShadow) shadows.

[2026-08-03] ~ | opencode.jsonc, .agents/skills/verification-loop/SKILL.md, AGENTS.md, docs/harnesses.md
- Phase C E2E verification harness: enabled the Playwright MCP server in opencode.jsonc pinned to @playwright/mcp@0.0.78 running headless system Chrome (--browser chrome, -y to skip the interactive install prompt) and added a bash permission allowlist for the loop commands (npm run test:all, npx vitest *, npx expo start*, everything else ask); rewrote the verification-loop skill as the Expo loop (test:all green first, boot npx expo start --web on 8081, fresh context + cleared localStorage, 375px viewport for mobile criteria, native-only criteria reported "not checkable on web", 3-attempt cap, dev-server cleanup); AGENTS.md gained a VERIFICATION section and its DATABASE section was corrected (PRAGMA user_version-based runner SCHEMA_VERSION 3 replacing the "no version counter" claim, repository list user→tag); docs/harnesses.md marks Phase C implemented.
[2026-08-03] ~ | FinlyApp (screens/ModifyAccountScreen.tsx, components/AccountForm.tsx, screens/CategoriesScreen.tsx), spec (022-total-account, 008-categories-screen), docs/changelog.md
- Phase C pilot verification (verification-loop skill + Playwright MCP in headless Chrome, 375px viewport): walked all acceptance criteria of 022-total-account (15) and 008-categories-screen (12) in the real Expo web app. 25/27 passed on the first pass; 2 spec deviations found, fixed and re-verified (all 27 criteria PASS, test:all 138/138 green).
- Fix 022 c10: the Total account name field is now displayed disabled/read-only (grayed out, showing the i18n 'Total') instead of being hidden. AccountForm gained a nameDisabled prop (renders editable={!nameDisabled} with textSecondary input color); ModifyAccountScreen now passes showNameField + nameDisabled={isTotal} (was showNameField={!isTotal}), keeping name out of the update payload for Total.
- Fix 008 c7: the Create control is now the spec's dashed '+ Create' tile in the last grid position (CategoryGrid showAddMore with addMoreLabel={labels.add_cat_create}) instead of a floating Fab '+'; Fab import removed from CategoriesScreen.
- Verified 022 (all PASS): Total first in Home/Transactions/AllTransactions selectors, combined data + balance = sum of non-total accounts (-25,50 EUR), excluded from Add/Modify transaction selectors with first non-Total preselected fallback, account filtering in AllTransactions, first card in Accounts, tap navigates to ModifyAccountScreen (id=2), read-only name + hidden delete + save only icon/color/note (note persistence round-trip checked), TransactionDetails from any screen, i18n name/description (en/es/ca; Catalan description verified), language switch, theme switch (dark/light), text size (Large vs Medium).
- Verified 008 (all PASS): drawer item navigates, header hamburger + title, Expenses/Income tabs with Expenses default, 4-column grid (x-coordinate check) with 21 expense / 10 income categories, colored rounded icon tiles + name below, grid scrolls when overflowing (375x500 viewport), in-grid Create tile, Create -> CreateCategory with active type, category tap -> ModifyCategory with categoryId, Spanish tab/category texts on language switch, theme and text size respected.
- Deviations documented for future spec/implementer alignment: 022 spec FR8 says the Total name field must be shown disabled; 008 spec FR4/c7 require an in-grid '+ Create' tile. Both now match the code.

[2026-08-05] + | FinlyApp/.maestro/ (flow-smoke.yaml, flow-022-total-account.yaml, flow-008-categories.yaml, flow-023-photo-attachment.yaml, flow-debug.yaml, helpers/ (state-reset.yaml, open-drawer.yaml, dismiss-dev-menu.yaml)), .agents/skills/verification-loop/SKILL.md, docs/harnesses.md, docs/changelog.md
- Mobile verification harness (Maestro + Android emulator) for native-only and native-parity criteria:
  - Switched all flows from Expo Go (`host.exp.exponent`) to the dev-client debug build (`com.anonymous.FinlyApp`). The dev-client does not register the `exp://` scheme, so every flow now starts with a new `helpers/state-reset.yaml` (stopApp + launchApp with clearState) that resets the SQLite DB to the seeded state and launches the activity directly, then runs `helpers/dismiss-dev-menu.yaml`.
  - Added `flow-023-photo-attachment.yaml` covering PhotoSection visibility on Add Transaction, the source modal with Take photo / Add from gallery, and the Settings → Personalization "Photo" checkbox toggle hiding/showing the section. Camera capture and gallery picking open system UIs Maestro cannot drive reliably on an emulator, so those criteria are verified at the modal level and the full capture path is reported "not automatable on emulator".
  - Updated `.agents/skills/verification-loop/SKILL.md` with a Mobile mode section (boot emulator, install/launch dev-client APK, adb reverse tcp:8081, run maestro flows) and `docs/harnesses.md` with the Maestro harness under Phase C.
  - Verified on the emulator (finly_test, Pixel 7 API 35): flow-smoke, flow-022-total-account, flow-008-categories and flow-023-photo-attachment all PASS on the dev-client build (2026-08-05).

[2026-08-05] + | .github/workflows/ci.yml, FinlyApp/.nvmrc, docs/harnesses.md, docs/programming-concepts.md, docs/changelog.md
- CI pipeline (GitHub Actions) enforcing the "done" gate on every change: `.github/workflows/ci.yml` runs on PRs targeting develop/main and on pushes to those branches; steps checkout -> setup-node (Node 24, npm cache via FinlyApp/package-lock.json) -> npm ci -> npm run test:all, all in working-directory FinlyApp on an ubuntu-latest runner (suite is pure Node: Vitest + happy-dom + sql.js WASM, no native build). `concurrency` cancels superseded runs. Node pinned to 24 (matching dev machines) via the workflow and the new FinlyApp/.nvmrc. Branch protection ("require status checks to pass") is a manual GitHub settings step to enable after the CI check first runs. docs/harnesses.md marks the CI pipeline implemented (harness stack row + CI subsection). docs/programming-concepts.md gained a purpose note (learning document only, not a project tooling doc) and an educational # CI/CD section (CI, CD vs CI, pipeline, GitHub Actions vocabulary, status checks / branch protection).

[2026-08-06] + | FinlyApp/tests/component/ (12 test files: AmountInput, CategoryGrid, EmptyState, EyeToggle, Fab, IconBadge, PeriodTabs, RadioButton, SearchBar, SortToggle, TabBar, TransactionGroup), FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/mocks/expo-vector-icons.tsx
- Phase D component test harness: RNTL 14 + vitest-native unit tests for the 12 presentational components (79 tests): AmountInput (10), CategoryGrid (10), TransactionGroup (10: 8 row + 2 date header), SearchBar (7), SortToggle (7), RadioButton (7), TabBar (6), PeriodTabs (6), EyeToggle (5), Fab (5), EmptyState (4), IconBadge (2).
- ConfigContext is stubbed via tests/component/helpers/configStub.ts registered as a vitest setupFile: the live stub lives on globalThis.__finlyConfigStub__ (exporting a vi.hoisted stub fails with "Cannot export hoisted variable"), the vi.mock factory reads it at call time so tests see live state, and each suite calls resetStub() in beforeEach. i18n is NOT stubbed (real t() returns English labels).
- tests/mocks/expo-vector-icons.tsx mocks @expo/vector-icons as a plain Text with IconProps = TextProps & { name: string }, aliased in vitest.config.mts.

[2026-08-06] ~ | FinlyApp/vitest.config.mts, FinlyApp/package.json, FinlyApp/package-lock.json
- vitest.config.mts: added reactNative() plugin (vitest-native), the @expo/vector-icons alias to the icons mock, setupFiles for the configStub, and include now covers *.test.{ts,tsx}.
- package.json: added dev deps vitest-native@^0.9.0, @testing-library/react-native@^14.0.1, test-renderer@1.1, @react-native/babel-preset@^0.81.5 and @babel/core@^7.29.7 (babel presets kept for vitest-native's transform).
- Full suite now 22 files / 217 tests; npm run test:all (typecheck + lint + vitest) green.

[2026-08-06] ~ | FinlyApp/src (screens/AllTransactionsScreen.tsx, navigation/AppNavigator.tsx, i18n/en.ts, i18n/es.ts, i18n/ca.ts, components/CategoryFilterModal.tsx), spec/constitution/3-roadmap.md
- Verification of 015-all-transactions-screen and 021-category-filter-modal (verification-loop skill, Playwright in headless Chrome, 375px viewport). All 40 acceptance criteria PASS; 4 spec deviations found, fixed and re-verified, then both features promoted to completed in the roadmap:
- Fix 015 c2: AllTransactionsScreen header now shows a back arrow (navigates Home) when it can go back, hamburger only on the root screen (new AllTransactionsHeaderLeft in AppNavigator using navigation.canGoBack()).
- Fix 015 c10: the category-filter pill on the screen now shows the spec label "N categories" (new filter_categories_count(n) i18n key, singular/plural) instead of the modal's "Apply (N)" label. CategoryFilterModal still uses "Apply (N)".
- Fix 015 c21: added the shared Fab so AllTransactionsScreen has the floating "+" (Add expense or income) navigating to AddTransaction, matching Home/Accounts/Categories/Tags screens.
- Fix 021 c2: the modal header label changed from "Categories" to "Select categories" / "Seleccionar categorías" / "Seleccionar categories" (filter_categories value updated in en/es/ca).
- Also verified on this pass: dynamic back arrow vs hamburger for both entry paths (stats icon and drawer), combined filters (category + account + tags + period), type tabs, account selector with Total skip-filter, date/amount sort toggle, day-grouped list, empty state, FAB, theme (dark/light) and text-size (14px→16px) scaling, and full Spanish UI switch.

[2026-08-06] ~ | FinlyApp/.gitignore
- Added `*.log` to ignore the Expo web dev-server output file (expo-web.log) created during verification runs.


[2026-08-06] + | FinlyApp/.maestro/ (flow-015-all-transactions.yaml, flow-021-category-filter.yaml), FinlyApp/src/components/ (CategoryFilterModal.tsx, SearchBar.tsx), FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/i18n/ (en.ts, es.ts, ca.ts), FinlyApp/tests/component/SearchBar.test.tsx, .agents/skills/verification-loop/SKILL.md, docs/harnesses.md
- Native Maestro flows for 015-all-transactions-screen and 021-category-filter-modal, verified on the emulator (finly_test, dev-client build com.anonymous.FinlyApp): flow-015-all-transactions and flow-021-category-filter both PASS (2026-08-06). flow-015 covers drawer entry, back arrow + title, All/Expenses/Income tabs, the "N categories" pill, Day/Week/Month/Year/Period tabs, empty state, account modal with My Wallet/Total, FAB to AddTransaction (Android hardware back), and the stats-icon entry path. flow-021 covers the full-screen modal (Select categories header + Close X, All chip, category grid with seeded categories), multi-select with the Apply count, Close without applying, and the type='expense' variant (All expense categories, no income categories, All chip -> Apply (All expenses)).
- Fix 021 native Android: the first tap inside the modal's ScrollView was swallowed on a freshly-opened Modal (and the search field's autoFocus keyboard covered the Apply footer, pruning it from the accessibility tree). CategoryFilterModal's ScrollView now sets keyboardShouldPersistTaps="handled" and SearchBar's autoFocus became a prop (default false) -- the modal search no longer auto-focuses; AddCategoryScreen (search is opt-in there) passes autoFocus explicitly. SearchBar.test.tsx updated to assert the prop path.
- 021 c2 on native: the modal close X button now carries accessibilityLabel={labels.common_close} (new common_close key: Close / Cerrar / Tanca).
- .agents/skills/verification-loop/SKILL.md: available Maestro flows list now includes flow-015-all-transactions and flow-021-category-filter.

[2026-08-07] + | FinlyApp/.maestro/ (flow-004-add-transaction.yaml, flow-007-amount-calculator.yaml, flow-016-transaction-details.yaml, flow-017-modify-transaction.yaml), FinlyApp/src/components/ (AmountInput.tsx, CommentInput.tsx, TransactionForm.tsx), FinlyApp/src/i18n/ (en.ts, es.ts, ca.ts), FinlyApp/src/screens/ModifyTransactionScreen.tsx, .agents/skills/verification-loop/SKILL.md, docs/harnesses.md, docs/changelog.md
- Native Maestro flows for the transaction-core features, verified on the emulator (finly_test, dev-client build com.anonymous.FinlyApp): flow-004-add-transaction, flow-007-amount-calculator, flow-016-transaction-details and flow-017-modify-transaction all PASS (2026-08-07).
- flow-004 covers Home "+" -> Add transaction, Expenses/Income tabs, default account My Wallet, amount input (comma separator, 42,50), category grid (Groceries), 3-day selector, inline tag creation, comment with counter, submit -> Home, persisted row in All transactions with the tag chip. flow-007 covers the calculator (123+5=128 -> Accept pastes "128", C clears, Cancel unchanged). flow-016 covers row tap -> details, header (back arrow + title), Amount/Account/Category/Date/Comment rows, Tags chip, "Created:" footer, Edit -> Modify and back, Delete confirmation (No keeps / Yes deletes -> empty list). flow-017 covers Edit from details, amount preload and replacement (42,50 -> 99,99), category switch (Groceries -> Games), comment replacement, Save -> details, list reflects the change.
- App fixes required for native parity:
  - a11y labels a11y_amount / a11y_calculator / a11y_comment added to i18n (en/es/ca) and wired into AmountInput and CommentInput so Maestro can target the fields; initialAmount prop added to TransactionForm and passed by ModifyTransactionScreen so the modify screen preloads the current amount (017 c5).
  - Bug fix (019 auto-select): handleCreateTag created the tag and refreshed the list but never added it to selectedTags, so transactions created with an inline tag were saved WITHOUT the transaction_tags link (details screen showed the "no tags" dash). The created tag is now auto-selected, matching the 019 spec ("create -> refreshTags -> auto-select -> close modal").
- Maestro/Android notes: hideKeyboard is a BACK keyevent, so when no soft keyboard is shown it pops the screen or closes the native modal; flows now use waitForAnimationToEnd after inputText instead. The details screen's native-stack back button is exposed as "Navigate up" (not "Back"); flow-016 asserts that. The amount preload is the formatted numeric value (42,5), so flow-017 asserts "42,5".
- Regression after the fixes: flow-smoke, flow-008-categories, flow-015-all-transactions, flow-021-category-filter and flow-022-total-account all still PASS; npm run test:all (typecheck + lint + 217 tests) green.

[2026-08-07] ~ | FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/eslint.config.js, FinlyApp/src/ (constants/types.ts, components/IconGrid.tsx, constants/accountIcons.ts, database/types.ts, context/ConfigContext.tsx, database/configDefaults.ts, database/webStorage.ts, database/repositories/configRepo.ts, constants/languages.ts, utils/language.ts, i18n/index.ts, constants/colors.ts, components/ColorGrid.tsx, hooks/useColorSelection.ts, screens/ModifyAccountScreen.tsx, screens/ModifyCategoryScreen.tsx), docs/harnesses.md, docs/changelog.md
- Module-boundary linting (Phase E): enforced the src/ layering with eslint-plugin-boundaries@^7.1.0 (dev dep) so inverted or cyclic imports are lint errors, guarded by the "done" gate and CI.
- eslint.config.js: added the boundaries plugin (flat config) with a boundaries/elements descriptor per src/ folder (constants, utils, i18n, database, context, hooks, components, screens, navigation; partialMatch false, patterns are the folder path) and a boundaries/dependencies policy set encoding the layer DAG — constants is a leaf (external only); utils -> constants/i18n (+ database type-only); i18n -> constants; database -> constants/utils; context -> + i18n/database; hooks -> + context; components -> + hooks; screens -> + components; navigation -> + screens — with default "disallow", an allow-to-external wildcard and a same-layer allow per element; boundaries/no-unknown-files enabled.
- Refactors breaking the 5 pre-existing cycles/inversions, all via re-exports so no test file changed:
  - IconName type moved from components/IconGrid.tsx to constants/types.ts (IconGrid re-exports it; constants/accountIcons.ts imports from constants, breaking constants -> components).
  - Config interface moved from context/ConfigContext.tsx to database/types.ts (ConfigContext imports + re-exports it; configDefaults.ts, webStorage.ts and repositories/configRepo.ts import it from database, breaking database -> context). ConfigContext also dropped its now-unused Theme-family type imports and the Language import.
  - Language type + LANGUAGES const moved from utils/language.ts to the new constants/languages.ts (utils/language.ts re-exports and keeps isCatalan; i18n/index.ts imports the type from constants, breaking the i18n <-> utils cycle).
  - QUICK_COLORS moved from components/ColorGrid.tsx to the new constants/colors.ts (ColorGrid, hooks/useColorSelection.ts and the ModifyAccount/ModifyCategory screens import from constants, breaking hooks -> components).
  - utils -> database kept only as a type-only import (categoryUtils.ts imports the Category type); the policy allows utils -> database solely for dependency kind "type", so no runtime/value dependency can sneak in.
- Windows note: folder element patterns must be the folder path WITHOUT a trailing wildcard (the plugin expands them to <pattern>/**/*, so "src/components/*" would not match files directly in src/components).
- Enforcement verified: a temporary constants -> components import in src was flagged as a boundaries/dependencies error, then removed.
- npm run test:all (typecheck + lint + 217 tests) green; eslint clean (0 errors, 0 warnings). docs/harnesses.md marks the module-boundary linting row implemented (Phase E) and moves eslint-plugin-boundaries off the deferred line (only Zod/Drizzle schemas remain deferred).

[2026-08-07] + | FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/validate.ts, FinlyApp/src/database/types.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/tagRepo.ts, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/src/database/repositories/configRepo.ts, FinlyApp/src/database/webStorage.ts, FinlyApp/tests/database/schemas.test.ts, FinlyApp/tests/database/dbDrift.test.ts, spec/infrastructure/002-database-schemas/, spec/constitution/3-roadmap.md, docs/harnesses.md, docs/changelog.md
- Zod schema layer (Phase F, infra spec 002): installed zod@^4.4.3 as the single source of truth for stored row shapes, with runtime validation at the storage boundary of both backends (SQLite native + localStorage web).
- New src/database/schemas.ts: one Zod schema per table (users, accounts, categories, transactions, tags, transaction_tags) plus configSchema, with enums built from the existing constant sets (constants/types.ts, constants/languages.ts) so the schema cannot drift from the UI options.
- src/database/types.ts is now a facade: hand-written interfaces replaced by z.infer types exported under the same names (User, Account, Category, Transaction, Tag, TransactionTag, Config); no import-site changes were needed anywhere in the app.
- New src/database/validate.ts: parseRow / parseRows / parseRowOrNull, throwing a descriptive "Data validation failed for <table>" error on invalid rows.
- Read-path validation: native repos validate full-row reads (accountRepo.list/getById, categoryRepo.list, tagRepo.list, transactionRepo.list/getById); webStorage.getStore validates every entity read; aggregate/derived queries left unvalidated.
- Config: both configRepo.get and webConfigRepo.get run stored config through configSchema via sanitizeConfig (configDefaults.ts) and fall back to DEFAULT_CONFIG on any invalid value or malformed JSON (web).
- Tests: new tests/database/schemas.test.ts (valid rows, invalid type/amount/id/missing-field cases, config accept + corrupt-value fallback); dbDrift.test.ts gained an exact-match test between Zod schema keys and migration columns for all entity tables.
- Drizzle ORM remains deferred: its expo-sqlite driver cannot cover the localStorage web backend, so adopting it would fork the dual-storage parity Phase B enforces; it stays deferred until web storage moves to a real SQLite-in-browser engine.
- npm run test:all (typecheck + lint + 229 tests, 23 files) green; eslint clean.

[2026-08-08] ~ | FinlyApp/src/database/ (sqliteWeb.ts, database.ts, engine.ts, engine.web.ts, migrations/001_initial.ts, migrations/002_seed.ts, migrations/003_config.ts), FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/database/ (sqliteMock.ts, sqliteContract.test.ts, dbDrift.test.ts), docs/ (AGENTS.md, PROMPT.md, harnesses.md), .agents/skills/verification-loop/SKILL.md
- Web storage unification: the localStorage web backend (webStorage.ts) is removed; web now runs the exact same SQLite schema as native through a shared sql.js (WASM) engine (SqlJsDatabase in sqliteWeb.ts) persisted to IndexedDB (storage/indexedDb.ts). One DatabaseHandle interface, same migrations and repositories on both platforms — no more platform-forked repos.
- engine.web.ts opens the engine with the IndexedDB-stored DB bytes; database.ts runs the same createSchema -> seed -> user_version migrations on either handle; repositories are now platform-agnostic.
- DataScreen "delete all data" now always calls resetDatabase() (resets + re-seeds the engine) instead of clearing localStorage, so web and native reset identically.
- Tests: sqliteMock.ts now reuses the shared SqlJsDatabase engine instead of a separate copy of the expo-sqlite API; deleted tests/database/webContract.test.ts (the web runner duplicated the shared engine); new tests/database/sqliteWebEngine.test.ts covers engine results (lastInsertRowId/changes), persist-on-commit + reload restore, one persist per committed transaction, no uncommitted state persisted, and full schema boot with seed counts; dbDrift.test.ts dropped the localStorage parity case (now covered by the engine itself) and now types handles as DatabaseHandle.
- Docs updated: AGENTS.md, PROMPT.md and docs/harnesses.md describe the single sql.js/IndexedDB engine; the verification-loop skill clears IndexedDB instead of localStorage.
- npm run test:all (typecheck + lint + 202 tests, 23 files) green; eslint clean.

[2026-08-08] - | FinlyApp/src/database/webStorage.ts, FinlyApp/tests/database/webContract.test.ts
- Deleted the localStorage web repository module and its dedicated contract test; the unified sql.js engine replaces both (see entry above).

[2026-08-08] ~ | spec/infrastructure/003-web-sqlite-engine/ (1-spec.md, 2-plan.md, 3-tasks.md), spec/constitution/ (3-roadmap.md, 7-platform-differences.md), docs/changelog.md
- Web verification loop (T3 + T17) PASS, run with Playwright against a live Expo web build on 8081:
  - [x] Metro serves sql-wasm-browser.wasm (200 OK at /assets/?unstable_path=.../sql-wasm-browser.wasm); the app fully boots with 0 console errors, so initSqlJs({ locateFile }) loads in a real browser.
  - [x] Fresh IndexedDB seeds the app: Home boots with the Total account, +0,00 EUR, expense/income tabs and seeded categories (My Wallet visible on AddTransaction).
  - [x] CRUD persists across a reload: added a 12,50 EUR Groceries expense, navigated Home, then did a full page reload — Home still shows -12,50 EUR and the Groceries 100% breakdown.
  - [x] "Delete all data" reseeds: Settings > Data > Delete all data > Confirm > typed DELETE > Confirm; after reload Home is back to factory seed (+0,00 EUR, no transactions).
- All 9 acceptance criteria of the 003 spec marked done; T1-T20 all checked in 3-tasks.md; npm run test:all green (typecheck + lint + 202 tests, 23 files).
- Also updated spec/constitution/7-platform-differences.md (storage matrix now SQLite on both platforms with the platform-resolved openEngine; IndexedDB limits section replaces the localStorage one; photo-on-web rationale reworded) and spec/constitution/3-roadmap.md (003-web-sqlite-engine completed).

[2026-08-08] ~ | docs/programming-concepts.md, docs/harnesses.md, spec/constitution/ (2-tech-stack.md, 3-roadmap.md), README.md, README.es.md, README.ca.md (new)
- Docs storage cleanup: live documentation no longer references the retired localStorage/webStorage architecture.
- programming-concepts.md: SQLite section now covers both platforms; new "IndexedDB (web SQLite)" concept section; "localStorage" and "Platform switching (SQLite / localStorage)" sections replaced by "Platform-resolved database engine" (engine.ts / engine.web.ts / openEngine); stale-data example rewritten around database.ts; native-vs-web migrations section replaced by "Versioned migrations across platforms" (single PRAGMA user_version runner).
- harnesses.md: verification loop clears IndexedDB (not localStorage).
- 2-tech-stack.md: database file tree reflects the current structure (engine.ts, engine.web.ts, sqliteWeb.ts, storage/indexedDb.ts; webStorage.ts and userRepo.ts removed); persistence convention now "one SQLite engine on all platforms".
- 3-roadmap.md: removed stale "(native) / localStorage (web)" phrasing from the 001/002/003/018/023 entries and the WAL-cleanup / 002-database-schemas notes; Drizzle rationale refreshed (custom DatabaseHandle needs a custom adapter).
- README.md / README.es.md: Persistence row updated (sql.js WASM + IndexedDB on web); language links now plain text ([Español] · [Català] / [English] · [Català]).
- New README.ca.md: full Catalan translation of the English README, linking [English] and [Español].
- Historical entries in spec/features/* and completed infrastructure specs were intentionally left untouched.

[2026-08-08] ~ | spec/features/024-photo-on-web/ (1-spec.md, 2-plan.md, 3-tasks.md), FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/utils/photoUtils.ts, FinlyApp/src/components/ (PhotoSection.tsx, TransactionForm.tsx), FinlyApp/src/screens/ (TransactionDetailsScreen.tsx, settings/PersonalizationScreen.tsx), FinlyApp/tests/utils/photoUtils.test.ts (new), FinlyApp/tests/component/PhotoSection.test.tsx (new), spec/constitution/ (3-roadmap.md, 7-platform-differences.md), AGENTS.md, docs/harnesses.md, docs/changelog.md
- 024-photo-on-web: photo attachment extended to web (previously 023 was iOS/Android-only, photos always null on web).
- Web persistence: picked images are read as base64 data URIs (FileReader over the picker's web `File`) and stored in the existing `transactions.photo` JSON array; the sql.js/IndexedDB engine persists the column, so photos survive full page reloads. No new dependencies; native file-URI storage is unchanged.
- Guards: removed the three 023 `isNative` gates (PhotoSection render in TransactionForm, details photo row, Settings "Show photo" checkbox — now available on all platforms). Camera stays native-only: PhotoSection hides "Take photo" on web (gallery only).
- Cleanup: `deletePhotoFile` no-ops on `data:` URIs (web photos live in the DB row); bulk delete paths need no web branch.
- Tests: photoUtils.test.ts (data-URI parse round-trips; deletePhotoFile no-op on data:, deletes on file:) and PhotoSection.test.tsx (camera hidden on web, gallery shown; remove-confirm flow).
- Docs: 7-platform-differences.md photo matrix/decision updated for 024; harnesses.md + AGENTS.md clarify web gallery picking is checkable while camera capture stays native-only.

[2026-08-08] ~ | FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, docs/changelog.md
- Fixed duplicate React key warning when the same data URI is attached twice (e.g. re-picking the same file): photo list keys changed from the raw URI to `${uri}-${index}` in both the Add/Modify PhotoSection thumbnails and the Details photo grid. Without this, duplicate keys caused a ghost duplicated thumbnail in the form.
- 024 web verification loop (T14) PASS with Playwright at 375px against a live Expo web build on 8081, all 14 acceptance criteria checked:
  - [x] PhotoSection visible on web when config.addShowPhoto is true; "Show photo" checkbox visible in PersonalizationScreen (toggle hides/shows the section on AddTransaction and the setting persists in the config table).
  - [x] "Add from gallery" opens the native file picker and the picked file renders as a base64 data-URI thumbnail (`data:image/png;base64,...` confirmed in the DOM).
  - [x] Photos persist across a full page reload (Details re-renders the data-URI thumbnails from the sql.js/IndexedDB row).
  - [x] Up to 3 photos per transaction: at MAX_PHOTOS the "+" button is no longer rendered; no console errors, no ghost thumbnails.
  - [x] "Take photo" (camera) option not shown on web — the source modal offers only "Add from gallery" and "Cancel".
  - [x] Photo removal (× + confirmation modal) works on web and the removal persists after save.
  - [x] TransactionDetailsScreen shows tappable thumbnails on web and the full-screen viewer Modal (black background, contain, close button) opens and closes cleanly.
  - [x] ModifyTransactionScreen preloads web photos and allows adding/removing in one session.
  - [x] Deleting a transaction with photos deletes the row cleanly (photo gone, balance resets, survives reload).
  - [x] deletePhotoFile no-op on data: URIs and parsePhotos data-URI round-trips are covered by unit tests (photoUtils.test.ts); multiline/es/ca texts and theme/text-size respected via the existing 023 i18n labels.
  - [x] npm run test:all green after the key fixes (typecheck + lint + 213 tests, 25 files).
- Camera capture stays "not checkable on web"; native-only criteria (camera) are out of the web loop by design.

[2026-08-08] + | FinlyApp/src/database/ (backup.ts, backupService.ts), FinlyApp/src/utils/ (backupIO.ts, backupIO.web.ts), FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/i18n/ (en.ts, es.ts, ca.ts), FinlyApp/tests/database/backup.test.ts, FinlyApp/package.json, spec/features/025-data-backup/, spec/constitution/ (3-roadmap.md, 7-platform-differences.md), docs/harnesses.md
- Feature 025 Data Export/Import (backup): export the whole database (users, accounts, categories, transactions incl. photos, tags, tag links, config) as a versioned JSON snapshot and restore it on any platform.
- src/database/backup.ts: pure DB layer (buildBackup / parseBackup / applyBackup) over the shared DatabaseHandle — snapshot schema with formatVersion 1 + schema guard, import reuses the row Zod schemas, transactional apply (FK-safe delete order, dependency-order inserts, full rollback on any violation).
- src/database/backupService.ts: exportBackup() / importBackup() facades (newer-version guard); re-exported from src/database/index.ts (split out so tests never pull the repository layer's expo-file-system import).
- src/utils/backupIO.ts (native) + backupIO.web.ts (web): native writes to documentDirectory via expo-file-system and shares via expo-sharing, imports via expo-document-picker; web downloads via Blob + <a download> and imports via a programmatic <input type="file"> + FileReader. Added expo-sharing + expo-document-picker (SDK 54) deps.
- DataScreen: "Export data" / "Import data" SettingsRows above the delete rows; import gated by a ConfirmationModal, then resetAll() + updateConfig(configRepository.get()).
- Tests (backup.test.ts, 11 tests): snapshot collections match schema tables, serialize/parse round-trip, empty-DB export, full round-trip restoring photos (data URIs) + tag links, invalid JSON/format/rows rejection, FK-violation rollback leaving data unchanged, facade round-trip and newer-version guard.
- test:all green (typecheck + lint + 224 tests, 26 files).

[2026-08-09] ~ | FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/backup.ts, FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/database/configDefaults.test.ts
- Fix: default-account config (Personalization) kept pointing at a deleted account after "Delete all data" (showed "[Nothing selected]").
- configDefaults.ts: new pure helper sanitizeDefaultAccounts(config, accounts) that nulls homeDefaultAccountId/addDefaultAccountId when the id is missing or references the total account.
- backup.ts applyBackup: transactional self-heal UPDATE that nulls home_default_account_id/add_default_account_id when the backup's config references an account not present in the snapshot (is_total = 0).
- PersonalizationScreen: selected value falls back to 'total'/'null' when the configured id no longer matches an option, so the UI never shows a dangling selection.
- Tests: backup.test.ts (config keys referencing missing/total accounts nulled; valid id preserved) + new configDefaults.test.ts for sanitizeDefaultAccounts.
- test:all green (typecheck + lint + 231 tests, 27 files).

[2026-08-09] ~ | FinlyApp/src/database/database.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/components/settings/SettingsRow.tsx, FinlyApp/src/i18n/ (en.ts, es.ts, ca.ts), FinlyApp/tests/database/resetDatabase.test.ts (new), spec/features/003-settings-screen/ (1-spec.md, 2-plan.md, 3-tasks.md), spec/infrastructure/003-web-sqlite-engine/1-spec.md, spec/constitution/3-roadmap.md
- "Delete all data" now keeps settings: new clearDataKeepSettings() in database.ts wipes transactions/accounts/categories/tags, re-seeds seed data, and preserves the config table, nulling only home_default_account_id/add_default_account_id when the referenced account no longer exists (sanitizeDefaultAccountConfig, shared with backup.ts applyBackup). Settings (language, theme, currency, defaults) are kept; defaults pointing at surviving seed accounts (e.g. "My Wallet") are preserved.
- New "Reset to factory state" destructive row (refresh-outline, red) with the same two-step type-DELETE confirmation: calls resetDatabase() (existing factory reset) which wipes data and re-seeds config to defaults (language English, dark theme, etc.).
- DataScreen reloads config after both flows (updateConfig(await configRepository.get())); deleted redundant per-repo deleteAll calls.
- SettingsRow: added optional description prop (label + description column layout, secondary color); the three destructive rows show a short multilingual description of what each option deletes/keeps.
- i18n: settings_delete_data_confirm_message reworded (settings kept); new settings_factory_reset, settings_factory_reset_confirm_title, settings_factory_reset_confirm_message, and *__description keys in en/es/ca.
- Tests: new resetDatabase.test.ts (3 tests) — factory reset restores config defaults + seed data; clearDataKeepSettings preserves language and sanitizes only dangling account defaults; defaults referencing surviving accounts kept.
- Specs updated: 003 1-spec §6.2 (delete-all keeps settings) + new §6.3 (factory reset) + Data AC; 2-plan split sections + i18n table; 3-tasks T29/T31/T31b/T32/T33/T34; web-sqlite-engine note; roadmap Data row.
- test:all green (typecheck + lint + 234 tests, 28 files).

[2026-08-10] ~ | FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/i18n/ (en.ts, es.ts, ca.ts), spec/features/026-account-initial-balance/ (1-spec.md, 2-plan.md, 3-tasks.md, new), spec/constitution/3-roadmap.md
- New optional "Initial balance" field on Create and Modify account screens (feature 026).
- AmountInput: added optional label and accessibilityLabel props (label renders above the amount row; a11y defaults to a11y_amount).
- AccountForm: added showInitialBalance/initialBalanceLabel/initialBalanceA11yLabel/initialBalanceRaw/onInitialBalanceChange props; renders a labeled AmountInput (no calculator) between the icon/color section and the Note field.
- CreateAccountScreen: initialBalanceRaw state; stores initial_balance: parseAmountValue(raw) ?? 0; non-empty invalid value disables Create.
- ModifyAccountScreen: initialBalanceRaw preloaded from the account; saves initial_balance for non-total accounts; field hidden on the Total account (showInitialBalance={!isTotal}); non-empty invalid value disables Save.
- No schema/migration changes: the initial_balance column already existed and was already included in getBalances() and the Total balance, so balances update automatically.
- i18n keys create_account_initial_balance, modify_account_initial_balance, a11y_initial_balance (en/es/ca); add_amount_error reused for invalid input.
- Specs: new 026-account-initial-balance feature folder + roadmap entry.

[2026-08-10] ~ | FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/components/ (TransactionForm.tsx, CommentInput.tsx), FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/i18n/ (en.ts, es.ts, ca.ts), FinlyApp/src/screens/ (CommentsScreen.tsx, ModifyCommentScreen.tsx, new), FinlyApp/tests/database/ (contractSuite.ts, contractTypes.ts), FinlyApp/tests/component/CommentInput.test.tsx (new), spec/features/027-comments-management/ (1-spec.md, 2-plan.md, 3-tasks.md, new), spec/constitution/3-roadmap.md, docs/changelog.md
- Feature 027 Comments management: bulk edit/delete of the comment text across all transactions that share it.
- transactionRepo: new getDistinctComments() (GROUP BY TRIM(description) with usage counts, NOCASE order), updateComment(old, new) (bulk UPDATE matched by TRIM(description), returns changed rows), deleteComment(comment) (sets description = NULL, returns changed rows), countByDescription(comment); searchComments reworked to DISTINCT trimmed values, prefix-first ranking (CASE WHEN prefix THEN 0 ELSE 1), NOCASE sort, LIMIT MAX_SUGGESTIONS.
- Normalization: TransactionForm saves description: comment.trim() || null (whitespace-only stored as none); editing food -> Food merges the two variants into one group (contract regression test).
- CommentInput: autocomplete only triggers when comment.trim().length >= MIN_COMMENT_SUGGESTION_LENGTH (2); queries with the trimmed term.
- New CommentsScreen (Drawer item after Tags, chatbubble-outline): distinct comment list with "Used in N transactions" counts, header search toggle with client-side substring filter, EmptyState, reload on focus.
- New ModifyCommentScreen ({ comment }): preloaded multiline input with 0/4096 counter, Save disabled when empty/unchanged, Delete via ConfirmationModal showing the exact usage count (countByDescription).
- i18n keys nav_comments + comments_empty/search_placeholder/used_in/modify_title/save/delete/delete_confirm_*/error_empty/merge_hint (en/es/ca).
- Tests: 6 new Phase B contract tests (searchComments trim/dedupe, getDistinctComments grouping, countByDescription, updateComment rename, merge regression, deleteComment) + 7 CommentInput component tests; test:all green (typecheck + lint + 247 tests, 29 files).
- Specs: new 027-comments-management feature folder + roadmap entry.

[2026-08-10] ~ | FinlyApp/src/screens/ModifyTransactionScreen.tsx
- Fix: ModifyTransactionScreen was reading the transaction from the stale AppContext `transactions` cache (filtered by active account/period), so after deleting or editing a comment from the Comments/ModifyComment screens, the Edit screen still showed the old comment. Now fetches the transaction directly from the DB via `useFocusLoad` + `transactionRepository.getById(transactionId)`, mirroring TransactionDetailsScreen. This ensures the form always preloads the latest comment value.

[2026-08-10] ~ | FinlyApp/src/components/CommentInput.tsx, FinlyApp/tests/component/CommentInput.test.tsx
- Fix: CommentInput's autocomplete search was firing on mount whenever a pre-filled comment exceeded the minimum length (e.g. opening ModifyTransaction with comment "Casa" immediately showed suggestion coincidences without any user interaction). Now gates the search on input focus: a `focused` state guards the search `useEffect` (`if (!focused) return`), and the TextInput's `onFocus`/`onBlur` toggle it. The parent's `onFocus` callback (used by TransactionForm for scroll-to-end) is still invoked alongside `setFocused(true)`. This means suggestions only appear after the user taps the comment input, matching the expected UX.
- Tests: updated 4 existing CommentInput tests to focus the input before expecting a search; added a regression test "does not search on mount with a pre-filled comment before focus". Test count: 248 (29 files).

[2026-08-11] ~ | FinlyApp/src/components/CommentInput.tsx, FinlyApp/tests/component/CommentInput.test.tsx
- Fix: clicking an autocomplete suggestion did nothing on web. On react-native-web, onPress/onPressIn fire only after a full press (release / 50ms active delay), but the input's blur on mousedown cleared the suggestions and unmounted the row before those handlers could fire. Replaced the suggestion row's Pressable with a View using the responder system: onStartShouldSetResponder claims the press immediately, onResponderGrant suppresses the blur-triggered clear, and onResponderRelease selects the suggestion. Press semantics are preserved (selection on release), the row keeps cursor: pointer, and native behavior is unchanged.
- Tests: updated the two selection tests to fire esponderGrant/esponderRelease instead of pressIn/pressOut/press, keeping the web blur-regression test. Test count: 249 (29 files).

[2026-08-11] ~ | FinlyApp/src/components/CommentInput.tsx
- Fix: with 5 suggestions, the last row of the autocomplete panel was cropped at its bottom. The panel had maxHeight: 180, but each suggestion row is ~38px (padding + scaled font line-height + bottom border), so 5 rows (~189px) exceeded the cap and RNW clipped the overflow without scroll. Removed maxHeight from suggestionsPanel so the panel auto-sizes to its content (safe: the list is capped at MAX_SUGGESTIONS = 5), giving every row full height at all text sizes. Also added suggestionItemLast: the last row drops its bottom border and gets 8px bottom radius to match the panel's rounded corners.

[2026-08-11] ~ | FinlyApp/src/screens/AddCategoryScreen.tsx
- Change: replaced the undocumented FAB on the Add category screen with the standard '+' 'Create' dashed tile in the last grid position, aligning it with the Categories screen and the TransactionForm when there are 7 or fewer categories. The tile was already wired (CategoryGrid onAddMore navigates to CreateCategory) but hidden (showAddMore={false}); now showAddMore + addMoreLabel=add_cat_create render it. Removed the Fab import/usage and reduced the bottom scroll padding (was 80px FAB clearance). This also fulfils the acceptance criteria of spec 005 S5 and 006 that the 'Create' button lives in the last grid position.

[2026-08-11] ~ | FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added the header search toggle to the Tags and Categories management screens, matching the Comments and Add-category screens. Both screens now show a SearchBar when the search icon in the header is pressed and filter client-side as you type: TagsScreen matches the tag name (tags are user-created, never translated); CategoriesScreen matches the current-language display name of each category via getDisplayCategoryName (multi-term, all terms must match) within the active expense/income tab, so default categories are searchable in the selected language only. Reuses the SearchBar component and existing keys add_cat_search / add_cat_no_results / filter_no_results; new i18n key tags_search added in en/es/ca. No schema or data changes.

[2026-08-11] ~ | spec/features/008-categories-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/constitution/3-roadmap.md
- Docs: updated the specs of the Categories (008) and Tags (018) management screens to document the new header search feature (search toggle in the header, SearchBar with placeholders dd_cat_search / new 	ags_search, client-side case-insensitive filtering, restore on close, and 'No results found' empty state). 008 documents that categories are matched by their current-language display name via getDisplayCategoryName within the active type tab (default categories searchable in the active language only, multi-term). Added [x] acceptance criteria for the implemented feature in both specs, and synced the roadmap (3-roadmap.md) bullets for 008 and 018.


[2026-08-11] ~ | FinlyApp/src/utils/transactionSearch.ts, FinlyApp/tests/utils/transactionSearch.test.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added free-text search to the All Transactions screen (spec 015). The header now has a search icon toggle that reveals a SearchBar below the type tabs, matching the Tags/Categories pattern. New pure helper matchesTransactionSearch() in src/utils/transactionSearch.ts defines the exact match rule: case-insensitive substring, multi-term AND (space-split). A term matches a transaction if it appears in its comment/description, its category display name (current language, via getDisplayCategoryName), its tag names, or its account name. useTransactionFilters now accepts optional categories + searchTerm and applies the text filter to the already-filtered set (composing with account/type/category/period/tag filters and sort). Closing the search bar clears and restores the list; an active search with no matches shows 'No results found'. New i18n key transactions_search added in en/es/ca. Home screen unaffected (searchTerm defaults to empty). No schema or data changes.
- Tests: 8 new matchesTransactionSearch tests (empty query, description/category/tag/account matching, case-insensitivity, multi-term AND, substring, null description). test:all green (typecheck + lint + 257 tests, 30 files).
- Docs: updated spec 015 (new 'Transaction search' section, layout, acceptance criteria) + roadmap bullet.


[2026-08-12] ~ | FinlyApp/src/utils/accountSearch.ts, FinlyApp/tests/utils/accountSearch.test.ts, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added free-text search to the Accounts screen (spec 011). The header now has a search icon toggle that reveals a SearchBar below the total balance section, matching the Tags/Categories/All Transactions pattern. New pure helper matchesAccountSearch() in src/utils/accountSearch.ts defines the exact match rule: case-insensitive substring, multi-term AND (space-split). A term matches an account if it appears in its display name (current language, via getDisplayAccountName — defaults like 'My Wallet' are translated) or its description/note (getDisplayAccountDescription). The Total account row stays always visible at the top; search filters only the real accounts below it. Closing the search bar restores the full list; an active search with no matches shows 'No results found'. New i18n key accounts_search added in en/es/ca. No schema or data changes.
- Tests: 8 new matchesAccountSearch tests (empty query, display-name matching, custom renamed account, description, name+description combined, multi-term AND, no match, substring). test:all green (typecheck + lint + 265 tests, 31 files).
- Docs: updated spec 011 (new 'Search' section, acceptance criteria) + roadmap bullet.

[2026-08-12] ~ | FinlyApp/src/constants/types.ts, FinlyApp/src/utils/limits.ts, FinlyApp/tests/utils/limits.test.ts, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added creation limits for categories and tags, enforced at the UI layer only. New constants MAX_CATEGORIES_PER_TYPE (30) and MAX_TAGS (50) in src/constants/types.ts, plus a pure helper countAtLimit() in src/utils/limits.ts. CreateCategoryScreen now counts the existing categories of the selected type (from AppContext categories, reactive to the type radio) and disables the Add button + shows 'Maximum of 30 categories per type reached' when the cap is hit; CreateTagScreen does the same for tags (50) using AppContext tags. Default seed ships 21 expense / 10 income categories, so a fresh install can add up to 9 more expense categories. New i18n keys create_cat_error_limit and create_tag_error_limit in en/es/ca. No schema, migration or repository changes.
- Tests: 3 new countAtLimit tests (below/at/above the cap). test:all green (typecheck + lint + 268 tests, 32 files).
- Docs: updated spec 006 (new section 'Limit of categories per type' + acceptance criteria) and spec 018 (tag limit) + roadmap bullets.

[2026-08-12] ~ | FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/components/TagSection.tsx
- Change: tag creation entry points are hidden once the 50-tag maximum (MAX_TAGS) is reached. On the Tags screen, the '+' FAB is replaced by the message 'Maximum of 50 tags reached' rendered centered in the same bottom slot, so the user understands why the '+' is gone. In the transaction form, the '+ Add tag' chip is removed at the cap (the existing 50 tags remain selectable and searchable; the inline create modal can no longer be opened). The CreateTag screen guard is kept as a safety net. No schema, migration, repository or i18n changes.
- Docs: updated spec 018 (FAB hidden at cap + message) and spec 019 ('+ Add tag' chip hidden at cap) + roadmap bullet.

[2026-08-12] ~ | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx
- Change: category creation entry points are hidden once the 30-per-type maximum (MAX_CATEGORIES_PER_TYPE) is reached, mirroring the Tags pattern. On the Categories page (spec 008), the 'Create' tile is removed from the grid of the active tab and replaced by the message 'Maximum of 30 categories per type reached' rendered centered below the grid; since the limit is computed per active tab, switching to the other type (expense/income) restores the tile if that type is below the cap. The Add Category screen inside the transaction form (spec 005) applies the same hide+message for its fixed type. The CreateCategory screen guard is kept as a safety net. No schema, migration, repository or i18n changes (reuses create_cat_error_limit).
- Docs: updated spec 008 (Create tile hidden at cap), spec 005 (Create tile hidden at cap) and spec 006 (note about hidden entry points) + roadmap bullet.

[2026-08-13] ~ | FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/ColorPickerModal.tsx
- Change: modal buttons now display their labels neatly when they wrap to multiple lines. The ConfirmationModal and ColorPickerModal button styles only set fontWeight on the text, so long labels (e.g. Spanish 'Eliminar permanentemente' in the delete-category confirmation modal) wrapped with left-aligned lines, and the row stretching made the shorter button's text sit at the top instead of the middle. Added textAlign: 'center' to both buttonText styles (each wrapped line is centered horizontally) and justifyContent: 'center' to both button styles (labels stay vertically centered even when the row stretches buttons to equal height). No logic, schema or i18n changes.

[2026-08-13] ~ | FinlyApp/src/components/TagFilterBar.tsx
- Change: on web the tag filter bar (Home, Transactions, AllTransactions screens) now shows a visible horizontal scrollbar when the chips overflow, so every tag chip is reachable. The root cause was `showsHorizontalScrollIndicator={false}`, which React Native Web maps to `scrollbar-width: none` on the scroll container: the bar still scrolled (touch/trackpad) but desktop users had no scrollbar and no drag-to-scroll, so chips past the viewport were clipped and unreachable. The indicator is now suppressed only on native (`showsHorizontalScrollIndicator={isWeb}`), and a web-only bottom padding (`paddingBottom: 16`) keeps the scrollbar clear of the chip text. No logic, schema or i18n changes.
- Docs: updated spec 020 (web scrollbar layout note + acceptance criterion) + roadmap bullet.

[2026-08-13] ~ | FinlyApp/src/database/repositories/tagRepo.ts, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/tests/database/contractTypes.ts, FinlyApp/tests/database/contractSuite.ts, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added multi-select bulk delete to the Tags and Comments management screens. Both headers now show a 'Select' text button (toggle to 'Done') next to the search icon that enters selection mode: each row shows a leading checkbox (`checkbox-outline`/`checkbox`) and tapping a row toggles its selection instead of navigating, while header search keeps filtering the selectable list. A new shared SelectionActionBar bottom bar (Cancel + `Delete (N)`, disabled when nothing is selected) replaces the '+' FAB on Tags during selection and appears on Comments. Deleting opens one ConfirmationModal for the whole batch ('Delete N tags?' / 'Delete N comments?'); on confirm, new repo methods run the whole batch in a single query — `tagRepo.deleteMany(ids)` (DELETE FROM tags WHERE id IN (...), junction rows cascade via ON DELETE CASCADE) and `transactionRepo.deleteComments(values)` (UPDATE transactions SET description = NULL WHERE TRIM(description) IN (...)) — then the selection resets and the list reloads (refreshTags() on Tags, getDistinctComments() in place on Comments). No schema or migration changes.
- Tests: 2 new Phase B contract tests (tags deleteMany removes tags + their transaction links; deleteComments clears several comments at once and reports the total) running against the native SQLite backend via the shared contract suite. test:all green (typecheck + lint + 269 tests, 32 files).
- Docs: updated spec 018 (multi-select bulk delete section + repo method + acceptance criteria) and spec 027 (new section 5 'Multi-select bulk delete' + acceptance criteria) + roadmap bullet.

[2026-08-13] ~ | FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added usage counters against the limits on the Tags and Categories pages. The Tags screen shows a caption above the list with the current tag count out of the 50-tag maximum (`tags_counter`, e.g. '12 of 50 tags'), hidden during selection mode so it never competes with the action bar; the '+' FAB and at-limit message behavior is unchanged. The Categories screen shows a caption below the Expense/Income tabs with the active type's count out of the 30-per-type maximum (`categories_counter`, e.g. '21 of 30 categories'), recomputed on every tab switch; the 'Create' tile hide/limit-message behavior is unchanged. New parameterized i18n keys `tags_counter` and `categories_counter` in en/es/ca. No schema, migration, repository or test changes.
- Docs: updated spec 018 (counter requirement + acceptance criterion) and spec 008 (counter requirement + acceptance criterion) + roadmap entry 034-limit-indicators.

[2026-08-14] ~ | FinlyApp/src/hooks/useNameDuplicateCheck.ts
- Change: the submit button (Create/Save) on the name-based form screens (Create/Modify Tag, Create/Modify Category, Create/Modify Account) no longer blinks while typing a name. The duplicate-name check is debounced (300 ms, DEBOUNCE_MS), but the 'checking' flag only turned on once the debounced check actually ran, so right after a keystroke the button briefly rendered enabled (no error yet, not checking), then flipped to disabled while the check queried the DB, then enabled again once it passed - a visible flicker on mobile. The scheduled check now flips the flag synchronously, so the button stays disabled for the whole validation window (debounce + query) and transitions to primary exactly once when a unique name passes. No schema, i18n, repository or test changes; all screens already derive their disabled state from the same flag.

[2026-08-14] ~ | AGENTS.md, PROMPT.md, docs/harnesses.md, docs/git-commands.md, .agents/skills/verification-loop/SKILL.md
- Change: documentation update codifying the agent process conventions. AGENTS.md gained an ENVIRONMENT section (host is Windows/PowerShell 5.1, no ripgrep in the shell - use the grep/glob/read tools, Playwright MCP at http://localhost:8081, dev-server lifecycle) and a spec-docs convention bullet (a code change updates only spec/features/<NNN>/1-spec.md + spec/constitution/3-roadmap.md and flips acceptance criteria [ ] -> [x]; never edit 2-plan.md or 3-tasks.md for feature updates); its GIT WORKFLOW now states the agent never creates or switches branches and that an explicit 'do not create a branch' instruction wins. PROMPT.md renumbered the session steps to cover branch-name-only requests, the spec-docs convention, browser/server cleanup, and the no-ripgrep Windows shell. docs/harnesses.md records the current suite baseline (32 test files / 269 tests, 2026-08-14) as a regression signal and adds a Windows/PowerShell notes block with the exact dev-server start/stop commands and PID-file cleanup. docs/git-commands.md handles 'give me the branch name' alone and the one-off 'do not create a branch' override. The verification-loop skill documents the Windows (PowerShell) start/stop commands. No code, schema, i18n or test changes.

[2026-08-14] ~ | FinlyApp/src/database/drizzle/{schema,proxy,engine}.ts, FinlyApp/src/database/repositories/{accountRepo,categoryRepo,tagRepo,transactionRepo,configRepo}.ts, FinlyApp/src/database/helpers.ts, FinlyApp/tests/database/{drizzleProxy,drizzleDrift,helpers}.test.ts, FinlyApp/package.json
- Change: adopted Drizzle ORM as the query layer of the data access layer. Repositories stop composing raw SQL strings and use the Drizzle query builder against a new `src/database/drizzle/schema.ts` (7 tables mirroring migration 001, including the `transaction_tags` composite primary key). A `sqlite-proxy` adapter (`proxy.ts`) maps the Drizzle remote callback onto the shared `DatabaseHandle`: `run` -> `runAsync` (returning `{ rows: [{ lastInsertRowId, changes }] }`, surfaced by `runResultOf`), `get` -> `getFirstAsync` (`{ rows: null }` when absent), `all`/`values` -> `getAllAsync` as positional arrays (Drizzle maps rows by column index). `engine.ts` exposes a lazy `getDrizzle()` singleton and `withTransaction(task)` wrapping `withTransactionAsync`; Drizzle's own `db.transaction()` is deliberately unused so web keeps its persist-on-commit IndexedDB batching. All writes use `.run()` (never `.returning()`, which executes via `getAllAsync` and would skip web persistence); creates read `lastInsertRowId` from the run result. Collations/functions the builder cannot express (COLLATE NOCASE ordering, LOWER() name checks, TRIM()/LIKE comment queries, COALESCE(SUM(CASE ...)) balances, NOT EXISTS untagged filters) stay as parameterized `sql` fragments. Multi-statement ops (deleteAllTransactions, category delete/reassign, createWithTags/updateWithTags) keep transaction semantics. Backup/import tooling, migrations (`PRAGMA user_version`), Zod validation and `photoCleanup` remain on the raw handle. `buildUpdateQuery`/`buildNameExistsQuery` helpers and their test cases are deleted (`UNTAGGED_ID`/`isTotalAccount` kept). Public exports of `src/database/index.ts` unchanged; no screen/context edits.
- Tests: 2 new Phase B files — `drizzleProxy.test.ts` (adapter run/get/all/values semantics, positional rows, `{ rows: null }`, error propagation) and `drizzleDrift.test.ts` (drizzle columns equal `PRAGMA table_info` after migration, NOT NULL skipped for PK columns). `helpers.test.ts` trimmed. Contract suite passes unchanged. test:all green (typecheck + lint + 271 tests, 34 files).
- Docs: new spec `infrastructure/004-drizzle-orm` (spec/plan/tasks all [x]), roadmap entry 004-drizzle-orm (Status: completed), `docs/programming-concepts.md` Drizzle entries, AGENTS.md ## DATABASE updated (repos written with Drizzle `sqlite-proxy` over `DatabaseHandle`; no drizzle-kit).

[2026-08-14] ~ | FinlyApp/src/context/AppContext.tsx
- Change: fixed Home showing stale chart/category data after an account was created or deleted while viewing the Total account. `refreshAccounts()` bumped `transactionsVersion` (recomputing top-bar totals and balances) but never reloaded the `transactions` state, so the chart (`activeCategories`) and category/tag breakdown kept the removed account's transactions. Added `transactionsVersion` to the dependency array of the transactions-loading effect so any account change also reloads the transaction list; all derived data (totals, balances, transactions) now reacts uniformly to the version counter. Verified in browser: create account -> add transaction -> Total view shows it -> delete account -> Total chart and category list reset correctly. test:all green (typecheck + lint + 271 tests, 34 files).

[2026-08-14] ~ | FinlyApp/src/components/form/LabeledTextField.tsx
- Change: fixed input hint (placeholder) text being too dark to read in dark mode. The shared `LabeledTextField` did not set `placeholderTextColor`, so every screen using it (Create/Modify account name, Create category name, Create/Modify tag name, Modify comment) fell back to the platform default placeholder color, which is nearly invisible on the dark background. Added `placeholderTextColor={c.textSecondary}` (dark theme `#94A3B8`), the same color already used by `CommentInput`, `AmountInput`, `SearchBar`, `TagSection`, `ModifyCategoryScreen`, and `DataScreen`. Audited all `TextInput` usages with `placeholder`; only `LabeledTextField` was missing the prop. Verified in browser (375px, dark theme): Account name, Comment, Amount "0", Category name, and Tag name placeholders all render `rgb(148, 163, 184)`. test:all green (typecheck + lint + 271 tests, 34 files).

[2026-08-14] ~ | FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx
- Change: hidden the Select and Search header actions on the Tags and Comments screens when their lists are empty. Both screens rendered these actions unconditionally, so a brand-new user with no tags/comments saw useless Select + Search buttons. `TagsScreen` now gates `headerRight` on `tags.length > 0` (tag list comes from context) and `CommentsScreen` on `comments.length > 0` (loaded on focus), adding `tags.length`/`comments.length` to the `useLayoutEffect` dependency arrays so the header reacts when the list appears or disappears. Empty search results still keep the buttons, since they only hide when the underlying list has zero items. Accounts and Categories screens were left unchanged (Total account is always present; categories are seeded). Verified in browser: empty Tags/Comments show no header actions; adding one tag or one comment (via a transaction) makes them appear; 0 console errors. test:all green (typecheck + lint + 271 tests, 34 files).

[2026-08-14] ~ | FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/utils/formatters.ts, FinlyApp/tests/utils/formatters.test.ts
- Change: kept the total centered in the donut chart fully visible inside the hole. The center text was an absolutely-positioned, width-unconstrained `Text` (18px bold), so large formatted amounts (e.g. `1.234.567,89 €`) overflowed the hole, which is only `(60 − 15/2) × 2 = 105px` wide. Now: (1) the center container is constrained to the hole's inner diameter; (2) the font size auto-shrinks via the new pure util `fitFontSize(text, baseSize, maxWidth, { factor = 0.6, safety = 0.95, minSize = 10 })` in `src/utils/formatters.ts` — short strings keep the base size, long ones shrink proportionally, never below the minimum and never truncated; (3) the donut proportions were widened for more room (radius 60 → 66, strokeWidth 15 → 13; hole 105 → 119px, outer ring still inside the 160px viewBox). The calculation is deterministic JS so it behaves identically on iOS/Android/web; RN's `adjustsFontSizeToFit` was rejected because react-native-web does not implement it, and `onTextLayout` is unsupported on web as well. Tests: 5 new `fitFontSize` unit tests. Verified in browser (375px): with transactions summing to `1.234.567,89 €`, the center total text's bounding box stays inside the 119px hole. test:all green (typecheck + lint + 276 tests, 34 files).

[2026-08-15] ~ | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/tests/database/contractTypes.ts, FinlyApp/tests/database/contractSuite.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Change: added multi-select bulk delete to the Categories screen. The header now shows a 'Select' text button (toggle to 'Done') next to the search icon, only when the active type has at least one category, that enters selection mode: each grid tile shows a checkmark and tapping toggles its selection instead of navigating to Modify category, while the 'Create' tile, the limit message and the counter are hidden and the header search keeps filtering. Selection is scoped to the active type (switching the Expense/Income tabs exits selection mode and clears it). A shared SelectionActionBar bottom bar (Cancel + `Delete (N)`, disabled when nothing is selected) drives the flow. Deleting enforces at least one category per type: selecting every category of the active type blocks with 'You cannot delete all the categories of a type. Keep at least one.' If no selected category has transactions, one ConfirmationModal confirms the batch; if any does, the modal offers 'Move transactions first' (a new shared CategoryTransferModal target picker listing same-type categories not selected) or 'Permanent delete'. New repo methods run the batch atomically: `categoryRepo.deleteMany(ids)` (photo cleanup, then transactions + categories deleted by IN clause inside one transaction) and `categoryRepo.reassignManyAndDelete(ids, targetId)` (transactions moved to the target, categories deleted); `transactionRepo.countByCategoryIds(ids)` detects in-use categories. After any delete `refreshCategories()` and `refresh()` reload the data and the screen exits selection mode. ModifyCategoryScreen was refactored to reuse the extracted CategoryTransferModal (previously inline). No schema or migration changes.
- Tests: 3 new Phase B contract tests (category deleteMany removes several categories + their transactions; reassignManyAndDelete moves transactions of several categories to the target; transaction countByCategoryIds counts across the given categories). test:all green (typecheck + lint + 279 tests, 34 files).
- Docs: updated spec 008 (new section 6 'Multi-select bulk delete' + acceptance criteria incl. the pending 034 counter/limit flips) and spec 018 (pending 034 counter/limit flips) + roadmap entry 037-categories-bulk-delete.

[2026-08-15] ~ | spec/features/008-categories-screen/1-spec.md
- Change: browser verification of the Categories screen (037-categories-bulk-delete, Playwright at 375px against the Expo web build). Exercise the full bulk-delete flow on a fresh seed: drawer -> Categories (header hamburger + title, two tabs with Expenses default, 4xN grid with icon + color + name, scrollable, Create tile last, counter '21 of 30 categories'); tile tap -> ModifyCategory (Allowance, income) and back; Create tile -> CreateCategory; Select toggle -> selection mode (checkmarks, Create tile/counter hidden, action bar Cancel + disabled Delete (0)); delete a no-transaction category (Clothing) -> single confirmation 'The selected categories will be permanently deleted.' -> removed, counter drops to '20 of 30'; added a 50 EUR expense on Groceries, deleted it via 'Move transactions first' -> shared CategoryTransferModal 'Move transactions to' lists the 19 same-type categories excluding Groceries, selecting Others and confirming reassigns the transaction (All transactions shows -50,00 EUR under Others) and the counter drops to '19 of 30'; tab switch (Expense -> Income) exits selection mode and clears it; selecting all 10 income categories and pressing Delete blocks with 'You cannot delete all the categories of a type. Keep at least one.'; 0 console errors. Flipped 9 remaining 008 acceptance criteria [ ] -> [x] (drawer navigation, header, tabs, 4xN grid, icon/color/name, scroll, Create position + navigation, tile -> ModifyCategory navigation). Language/theme/text-size criteria left unchecked (app-wide, consistent with 009). test:all green (typecheck + lint + 279 tests, 34 files).

[2026-08-15] ~ | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/components/{BulkCategoryTransferModal,CategoryTransferModal}.tsx, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/tests/database/{contractTypes,contractSuite}.ts, FinlyApp/src/i18n/{en,es,ca}.ts
- Change: bulk category delete now resolves transactions per category instead of with a single target. The first confirmation modal states how many of the selected categories have transactions ('categories_bulk_delete_confirm_message_tx(n, total)', plural-aware) instead of always claiming all selected categories will be deleted with their transactions. 'Move transactions first' opens a new BulkCategoryTransferModal ('categories_bulk_move_title') listing only the selected categories that have transactions (icon + name + count, 'categories_bulk_move_transactions(n)'); each row opens a nested CategoryTransferModal (extended with an optional destructive 'Delete transactions' option, 'categories_bulk_move_delete_option', shown as a red radio + trash row) and unresolved rows read 'Choose…' ('categories_bulk_move_choose'); the 'Move & delete' confirm ('categories_bulk_move_confirm') stays disabled until every listed category has a decision, and a footer note ('categories_bulk_move_note') explains that categories without transactions are deleted directly. Confirming runs the new `categoryRepo.bulkDeleteWithTargets(items)` ({ id, targetId }[] where targetId null means delete): photo cleanup for delete-only ids, then one transaction that moves each moved category's transactions to its target and deletes every listed category; empty batches are a no-op. `transactionRepo.countByCategoryIdsMap(ids)` feeds the accurate message and the resolution list. ModifyCategoryScreen adapts to the widened onSelect type by filtering out the 'delete' value. Removed the now-unused `categories_bulk_delete_confirm_message` and `categories_bulk_select_title` i18n keys. No schema or migration changes.
- Tests: 3 new Phase B contract tests (category bulkDeleteWithTargets moves-or-deletes per category, empty batch no-op; transaction countByCategoryIdsMap per-category counts). test:all green (typecheck + lint + 282 tests, 34 files).
- Docs: spec 008 section 6 rewritten for per-category resolution + 1 new acceptance criterion, roadmap entry 037 updated.

[2026-08-15] ~ | spec/features/008-categories-screen/1-spec.md
- Change: browser verification of the per-category resolution flow (Playwright at 375px against the Expo web build). On a fresh seed added a 10 EUR expense (Education) and a 20 EUR expense (Entertainment) via the Add Transaction screen, then in Categories selected Education + Entertainment + Health (no transactions): Delete showed the accurate plural message '2 of the 3 selected categories have transactions...' with the single Confirm + 'Move transactions first'/'Permanent delete' actions; 'Move transactions first' opened the new resolution modal listing only Education and Entertainment (each '1 transaction') with the 'Categories without transactions will be deleted.' note and a disabled 'Move & delete'; resolving Education -> Others and Entertainment -> 'Delete transactions' enabled 'Move & delete'; confirming removed all three categories (counter 19 -> 16 of 30), moved Education's transaction to Others (Home total -80,00 EUR -> -60,00 EUR, only Others 100%) and deleted Entertainment's transaction. Second pass: selecting Family (no tx) + Others (2 tx) showed the singular message '1 of the 2 selected categories has transactions...' and the resolution modal listed only Others; selecting Family + Games (no tx) showed 'The selected categories will be permanently deleted.' with no move option, and Permanent delete removed them (counter 16 -> 14 of 30). 0 console errors. Flipped the new 008 acceptance criterion 'Bulk delete with transactions lets choosing a different destination per category ("Delete transactions" included) and confirms only once every category with transactions has a decision.' [ ] -> [x]. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-15] ~ | FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/screens/CategoriesScreen.tsx
- Change: the "keep at least one category per type" guard modal showed two identical 'Close' buttons (both cancelLabel and confirmLabel were set to the same string). `ConfirmationModal.cancelLabel` is now optional and the cancel button is only rendered when a label is provided; the CategoriesScreen guard modal passes just `confirmLabel` ('common_close') and drops `cancelLabel`, leaving a single 'Close' button that dismisses the modal and keeps the selection intact. Other callers are unaffected (all still pass `cancelLabel`). Verified in browser (375px): selecting all 10 income categories and pressing Delete shows 'Delete 10 categories?' with 'You cannot delete all the categories of a type. Keep at least one.' and exactly one 'Close' button; clicking it closes the modal and stays in selection mode; 0 console errors. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-16] ~ | spec/features/003-settings-screen/1-spec.md, spec/features/010-app-logo/1-spec.md, spec/constitution/3-roadmap.md, docs/changelog.md, FinlyApp/dist/ (build artifact)
- Change: Task 1 of the 2.0 QA audit — full browser verification of the Settings (003) and App logo (010) features against their acceptance criteria (Playwright at 375px against the Expo web dev server, plus code review and asset inspection). All 41 Settings criteria flipped [ ] -> [x]: main screen (4 subsection rows with icon/label/chevron, navigation), Appearance (theme Dark/Light/System incl. live system-follow, text size, account/category icon shapes), Regional (language en/es/ca, currency EUR/USD/GBP/JPY, decimal comma/period, first day Monday/Sunday all immediate), Personalization Home (default account persists across reload, default period persists), Personalization Add (default account excludes Total, 'Not selected' fallback, pre-selection, 3 optional-field checkboxes default all on, toggling hides/shows the Add/Modify sections), Privacy (hide-balances on/off, masked '•••••' with textSecondary gray + no sign, eye reveal, reset on navigation, no timer), Data (Delete all transactions single modal, Delete all data double-confirm + reseed keeping settings + fallback-account rule, Reset to factory double-confirm + full defaults, all via resetAll(), config persists across restarts). Spec-drift notes recorded in the roadmap (not blockers): first data modal's primary button reads 'Confirm' instead of 'Delete all'/'Reset'; the spec mentions toast confirmations but no toast/snackbar system exists; an NFR mentions web localStorage but the implementation uses IndexedDB (sql.js). 010: flipped [x] favicon in tab (#82/#88, production export injects `<link rel="icon" href="/favicon.ico">` and generates the ico from web.favicon — verified with `npx expo export --platform web`), all files referenced in app.json (#86), drawer header logo + 'Finly' (#87, 36x36 with radius-10 clipping + cyan text). 010 findings (not flipped, recorded in roadmap): web SplashScreen is missing the 'Finly' text (criterion #85 fails); MIN_SPLASH_MS is 2000 in App.tsx vs the spec's 3000 (measured ~2000ms exit); favicon.png is 1024x1024 (spec 48x48) and splash-icon.png 1024x1024 (spec 1284x2778) though both work; android-icon-foreground.png (1.36 MB) and android-icon-monochrome.png (1.26 MB) exceed the 1 MB NFR; native-only criteria #79-#81/#83/#84 not checkable on web (config verified). No code changes. test:all not re-run (doc-only change).

[2026-08-16] ~ | FinlyApp/src/navigation/AppNavigator.tsx, spec/features/011-accounts-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/changelog.md
- Change: Task 2 of the 2.0 QA — the header-left button on `drawerMenu` screens now follows navigation state instead of a static flag. `AllTransactionsHeaderLeft` is generalized into a shared `StackHeaderLeft` (`navigation.canGoBack()` ? `HeaderBackButton` : `DrawerMenuButton`) used by all five drawer screens (Accounts, Categories, AllTransactions, Tags, Comments), so a pushed copy shows a back arrow while a root copy keeps the hamburger. To keep the hamburger when those management screens are opened from the drawer, `CustomDrawerContent` now resets the Main stack to root for Home/Accounts/Categories/Tags/Comments (`navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen } }] })`) instead of plain `navigate`, which also stops the stack from accumulating hidden history; AllTransactions and Settings keep the push behavior so they show a back arrow / native back button per 015 #116 and 003 §1. Verified in browser (Playwright, 375px): hamburger on Home/Accounts/Categories/Tags/Comments and it opens the drawer; back arrow on AllTransactions reached both from the drawer and from the Home statistics icon (pressing Back returns Home); native back "Home, back" on Settings and "Settings, back" on Appearance; Categories drill-down (tile -> ModifyCategory) unaffected; 0 console errors. Flipped [ ] -> [x]: 011 #82 (Accounts hamburger + title), 018 #102 (Tags hamburger + title), 015 #115/#116 (AllTransactions drawer + stats-icon access, back arrow + title); 008 #77 re-verified, no regression. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-16] ~ | FinlyApp/App.tsx, spec/features/010-app-logo/1-spec.md, spec/constitution/3-roadmap.md, docs/changelog.md
- Change: Task 2b of the 2.0 QA — the web splash is now duration-driven instead of timer-driven. `SplashScreen` in `App.tsx` shows only while the database initializes and exits as soon as `initDatabase` resolves. Removed `MIN_SPLASH_MS`, the `splashTimerDone` state and its `setTimeout`, and the fake progress bar (the `lineWidth` animation plus the `lineTrack`/`lineFill` styles): the bar filled to 100% on a timer with no real progress behind it, an anti-pattern. Kept the logo entrance (800ms fade + spring 0.8 -> 1.0) and the 400ms exit fade/scale (1.0 -> 1.1). The spec was outdated relative to the intended design (the "Finly" text had been removed on purpose and the hold time changed from 3000ms to 2000ms earlier): 010 §3b now specifies a logo-only splash with no artificial minimum, no progress bar and no text, and criterion #85 is flipped [x] after browser verification (logo shows with entrance animation, no bar/text, exits promptly to Home once loaded; 0 console errors). Remaining 010 findings (asset dimensions/sizes) still pending. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-16] ~ | FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/scripts/optimize-icons.mjs, FinlyApp/assets/android-icon-foreground.png, FinlyApp/assets/android-icon-monochrome.png, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/screens/settings/DataScreen.tsx, spec/features/010-app-logo/1-spec.md, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/changelog.md
- Change: Task 2c of the 2.0 QA — resolves the remaining Task-1 findings. (1) Assets: `android-icon-foreground.png` and `android-icon-monochrome.png` exceeded the 1 MB NFR (1.36 MB / 1.26 MB). Added `sharp` as a devDependency and a committed script `scripts/optimize-icons.mjs` (palette quantization + compressionLevel 9) that re-encoded them to 396.7 KiB and 52.9 KiB, 1024x1024 preserved; pixel-diff vs the git originals shows quantization noise only (foreground avg 0.76/255, monochrome 2.11/255). The originals were 100% opaque, so the dropped alpha channel is a non-issue. 010 §1 table updated to the real dimensions: `favicon.png` 1024x1024 (Expo downsizes to 16/32/48 at export) and `splash-icon.png` 1024x1024 (centered via `contain`). (2) 003 button labels: the first "Delete all data" modal now reads "Delete all" and the first "Reset to factory state" modal reads "Reset" (new i18n keys `settings_delete_all_data_confirm` / `settings_factory_reset_confirm` in en/es/ca), matching the spec; the "Delete" and "Confirm" buttons already matched. (3) 003 spec reworded to match the implementation: §6.1/§6.2 "A toast/snackbar confirms" -> "An alert dialog confirms" (the app uses `Alert.alert`; there is no toast system), and the persistence NFR now says IndexedDB via sql.js instead of localStorage (web backend moved in infra 003). Verified in browser (375px): Data modals show "Delete all"/"Reset" then "Confirm"; delete-transactions and factory-reset flows still work; app renders with the re-encoded icons; 0 console errors. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-17] + | FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/i18n/{en,es,ca}.ts, spec/features/027-comments-management/1-spec.md, spec/constitution/3-roadmap.md
- Change: added a comment-count counter above the Comments list. A `<Text>` caption shows the number of visible comments (e.g. "2 comments") between the search bar and the FlatList, matching the Tags/Categories counter pattern from 034-limit-indicators. When a search filters the list, the counter updates live to reflect the filtered count. Only visible when there is at least 1 comment and not in selection mode. i18n key `comments_counter(n)` (en/es/ca) with pluralization. 027 spec new criterion added and flipped [x] after browser verification (Playwright, 375px): counter shows "2 comments" with 2 distinct comments; searching "lun" updates to "1 comment"; 0 console errors. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-17] + | FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/src/i18n/{en,es,ca}.ts, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/changelog.md
- Change: added multi-select bulk delete to the AllTransactions screen. `transactionRepo.deleteMany(ids)` cleans up photos, removes junction rows, and deletes transactions in a single database transaction. `TransactionRow` extended with optional `selectMode`/`selected` props (checkbox via `ListItemRow` `leading`). AllTransactionsScreen gains selection state (`selectMode`, `selectedIds`, `deleteModalVisible`), header "Select"/"Done" toggle (hidden when 0 transactions), `SelectionActionBar` (Cancel + `Delete (N)`, disabled when 0 selected), and `ConfirmationModal` ("Delete N transactions?"). FAB hidden in select mode. Selection persists across all filter changes (type tab, account, categories, period, tags, search). i18n keys `transactions_select`, `transactions_select_done`, `transactions_bulk_delete(n)`, `transactions_bulk_delete_confirm_title(n)`, `transactions_bulk_delete_confirm_message` (en/es/ca). 015 spec section 11 added + 4 new criteria flipped [x] after browser verification (Playwright, 375px): select 2 transactions → "Delete (2)" → confirmation → both deleted, empty state, header hides buttons, 0 console errors. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-17] ~ | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useBalanceVisibility.ts, spec/constitution/3-roadmap.md, docs/changelog.md
- Change: fixed navigation jank and header-left button mismatch. **Fix A:** replaced `navigation.reset()` (which reset the entire navigator tree and caused a visible re-mount/flash) with nested `CommonActions.reset()` dispatched via Drawer's own navigation, setting the Stack state directly. Root drawer screens (Home, Accounts, Categories, Tags, Comments) reset the Stack to `[{name: screen}]` only (no Home), so `canGoBack()` returns false and the hamburger shows; AllTransactions and Settings keep `navigation.navigate()` push behavior with a back arrow. Added `animationTypeForReplace: 'push'` to Stack screenOptions. **Fix B:** `useFocusEffect` in `useFocusLoad` no longer sets `loading=true` on every focus (which caused a flash to the skeleton); only the initial load shows the spinner, subsequent focuses refresh silently. **Fix C:** removed the `useFocusEffect` in `useBalanceVisibility` that reset `isRevealed=false` on every focus, so the eye-toggle state persists across navigation. Browser-verified (Playwright, 375px): Home→Categories (hamburger ✓), Categories→Back (no back, hamburger only ✓), Categories→AllTransactions (back arrow ✓), AllTransactions→Back→Categories (correct ✓), Categories→Home (correct ✓), Home→Settings (native back ✓), 0 console errors. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-18] ~ | FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useBalanceVisibility.ts, FinlyApp/src/screens/*.tsx, FinlyApp/src/components/SelectToggleButton.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/utils/tagFilter.ts, FinlyApp/src/components/ScreenShell.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx
- Change: Scope B refactoring — extracted `useSelectAndSearch<T>` hook (Tags/Comments/Categories/AllTransactions), added `handleNameChange(value, setName)` to `useNameDuplicateCheck` (6 screens), deleted `useUniqueNameCheck` (inlined), standardized `ModifyAccountScreen` to `useFocusLoad`. Scope P2 refactoring — extracted `toggleTagInArray` utility (dedup tag-filter logic in AppContext + useTransactionFilters), added `closeSearch` to `useSelectAndSearch` (4 screens), added `categoriesById` to AppContext (single source of truth, removed 2 local useMemo blocks + 1 inline Map), extracted `ScreenShell` component (14 screens standardized). net -118 lines across 20 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-18] ~ | spec/features/*/1-spec.md
- Change: flipped 338 unchecked acceptance criteria `[ ]`→`[x]` across 21 completed features (001, 006, 007, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 020, 021, 022, 023, 024, 026, 027). Features 002, 003, 004, 005, 019, 025 were already fully checked. Specs now reflect the implemented state of the codebase.

[2026-08-18] ~ | FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/hooks/useNameDuplicateCheck.ts
- Change: extracted `useSelectAndSearch<T>` hook (dedup select/toggle/search logic in Tags/Comments/Categories/AllTransactions), added `handleNameChange(value, setName)` to `useNameDuplicateCheck` (6 screens), deleted `useUniqueNameCheck` (inlined), standardized `ModifyAccountScreen` to `useFocusLoad`. net -30 lines across 13 files.

[2026-08-18] + | FinlyApp/src/components/ErrorBoundary.tsx, FinlyApp/App.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/i18n/{en,es,ca}.ts
- Change: added `ErrorBoundary` class component (catches render errors, shows crash screen with "Restart app" button, wraps `<AppNavigator />` in `App.tsx`). Wrapped chart/form components in `React.memo` (BarChart, CalendarPicker, CategoryGrid, CategoryList, DonutChart, TagFilterBar). Added `error_operation_failed` i18n key (en/es/ca). Improved error handling in useFocusLoad, useSelectAndSearch, and 7 form screens (user-facing alerts via `Alert.alert` instead of silent failures). net +125 lines across 21 files.

[2026-08-19] ~ | FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx
- Change: added user-facing error alerts to AccountModal (failed account loading), wrapped `renderItem` in useCallback in AccountsScreen/CategoriesScreen/CommentsScreen/TagsScreen/TransactionsScreen, removed unused imports. net +1 line across 9 files.

[2026-08-19] + | FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx
- Change: extracted `useSelectableScreen<T>` hook (encapsulates selectMode state + headerRight setOptions for Tags/Comments/Categories/AllTransactions). net -15 lines across 5 files.

[2026-08-19] + | FinlyApp/src/utils/errors.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx
- Change: extracted `showErrorAlert(labels)` utility (single source for `Alert.alert` error messages), replaced 7 inline `Alert.alert` error blocks across AppContext, ConfigContext, and 5 screens. +12 lines in errors.ts, net -11 lines across 11 files.

[2026-08-19] + | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/hooks/useTransactionForm.ts
- Change: extracted `useTransactionForm` hook from TransactionForm (242 lines moved out of the 233-line component). TransactionForm now delegates all form logic (state, validation, save, photo handling) to the hook. -206/+269 lines across 2 files.

[2026-08-19] ~ | FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts
- Change: split `transactionRepo.ts` (499 lines) into three files: `transactionRepo.ts` (re-exports), `transactionRepo.reads.ts` (373 lines — list, getById, getMonthlyAverages, getMonthlyTotals, getTotalsByCategory, getTotalsByTag, search), `transactionRepo.writes.ts` (131 lines — create, update, delete, deleteMany, deleteByCategory, deleteByAccount). Same `transactionRepository` export surface. -494/+509 lines across 3 files.

[2026-08-19] + | FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/DataRow.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx
- Change: extracted `HomeHeader` component (account selector + balance + period tabs from HomeScreen), extracted `DataRow` component (label/value row used in TransactionDetails), extracted `PhotoViewer` component (full-screen photo modal). HomeScreen reduced from ~100 lines of header code to a simple `<HomeHeader />` render. TransactionDetailsScreen uses `DataRow` + `PhotoViewer` instead of inline JSX. -143/+222 lines across 5 files.

[2026-08-19] + | FinlyApp/src/utils/formatters.ts, FinlyApp/src/screens/TransactionDetailsScreen.tsx
- Change: extracted `formatDateTimeShort(dateStr)` utility (reused in TransactionDetailsScreen). -15/+12 lines across 2 files.

[2026-08-20] ~ | FinlyApp/App.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/constants/types.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/database/drizzle/engine.ts, FinlyApp/src/database/helpers.ts, FinlyApp/src/database/sqliteWeb.ts, FinlyApp/src/hooks/useDebouncedCallback.ts, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/i18n/{en,es,ca}.ts, FinlyApp/src/i18n/index.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/utils/color.ts, FinlyApp/src/utils/language.ts, FinlyApp/src/utils/platform.ts, FinlyApp/src/utils/tagFilter.ts
- Change: code review findings — added `DB_VERSION` constant to `types.ts`, fixed `drizzle/engine.ts` snapshot callback typing, added `isWeb` to `platform.ts`, `isCatalan` to `language.ts`, `hexToHsl` to `color.ts`, merged 3 `useFocusEffect` blocks in AppContext into single `refreshAll()`, improved `ConfigContext` error handling (try/catch around locale detection), added `activityName`/`activityClass` to `expo-notifications` web stub, fixed `usePhotos` cleanup (cancel stale operations), added `useDebouncedCallback` cancel-on-unmount. net +109 lines across 30 files.

[2026-08-20] ~ | FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/EyeToggle.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/PeriodTabs.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/SelectToggleButton.tsx, FinlyApp/src/components/SelectorInline.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/components/calendars/NavArrows.tsx, FinlyApp/src/components/settings/CheckboxRow.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/database/repositories/configRepo.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/tests/database/sqliteContract.test.ts, FinlyApp/src/i18n/{en,es,ca}.ts
- Change: a11y improvements — added `accessibilityLabel`/`accessibilityRole` to EyeToggle, SearchBar, SelectorInline, SelectToggleButton, TagFilterBar, PeriodTabs, NavArrows, CheckboxRow, PhotoViewer, BulkCategoryTransferModal, CategoryTransferModal, ListItemRow, HomeHeader. Fixed `photoCleanup` stale-ref bug (was using closure `dir` instead of refreshed `dir`), added `deleteTransactionPhotos` safety check. Improved `configRepo` error handling (try/catch around locale detection). Added `AccountTrigger` a11y label. Removed dead `useNameDuplicateCheck` cleanup. Added `error_operation_failed` to backupIO/backupIO.web. Added `formatDateTimeRange` to formatters. Added `sqliteContract` test placeholder. Added i18n keys for a11y labels (en/es/ca). net +65 lines across 41 files.

[2026-08-20] ~ | FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/DrawerMenuButton.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/settings/ToggleRow.tsx, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/hooks/useColorSelection.ts, FinlyApp/src/hooks/useFontSize.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/i18n/{en,es,ca}.ts
- Change: Phase 4 Batch A–H fixes — `parseDbDate` (transactionRepo.reads), `escapeLikePattern` (transactionRepo.reads), `photoCleanup` stale-ref fix, `deleteTransactionPhotos` safety in accountRepo/categoryRepo, `withTransaction` in configRepo, `setRef` in useTransactionForm. a11y: ToggleRow (accessibilityRole/State), AccountTrigger, ConfirmationModal, DrawerMenuButton, calendars (DayPicker/MonthGrid/YearGrid). Removed dead `setBorderColor` in useColorSelection, dead `hasAndroidNotch` in useFontSize. Fixed `formatPeriodText` (useTransactionFilters). Added `photo_save_error`/`photo_delete_error` i18n keys (en/es/ca). net +29 lines across 18 files.

[2026-08-21] ~ | FinlyApp/src/components/TagSection.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx
- Change: minor cleanup — removed unused `escapeLikePattern` import from TagSection, fixed `formatPeriodText` call in useTransactionFilters, removed dead `setDeleting(false)` in useTransactionForm, fixed AccountsScreen `useFocusEffect` import, fixed ModifyCommentScreen `setOptions` call. net 0 lines across 5 files.

[2026-08-21] ~ | FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx
- Change: standardized header bar and smooth screen transitions. Stripped HomeHeader to centered account/balance section. HomeScreen uses `ScreenShell`. StackHeaderLeft always shows hamburger; Home added to screens array with `drawerMenu: true`. AppNavigator: `_stackNav` module-level ref + `HomeNavCapture` + `openDrawerScreen()` dispatches `CommonActions.reset` on inner stack nav + `navigation.closeDrawer()`. TransactionForm SafeAreaView `edges={['bottom']}`. CategoriesScreen removed `paddingTop: 16`. useFocusLoad stale-while-revalidate with `hasLoaded` ref. useTransactionForm fire-and-forget refresh. AppContext merged 3 refetch effects into `refreshAll()` with `Promise.all`. AllTransactionsScreen/TransactionsScreen removed ActivityIndicator. ModifyTransactionScreen split loading guard. net -55 lines across 11 files.

[2026-08-21] ~ | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx
- Change: fixed back-button header flicker (3 root causes). (1) Memoized `screenOptions` and `screens` array in `HomeStack` with `useMemo` (prevents navigator-level header re-render on every parent render). (2) Replaced inline `setOptions` callbacks in AllTransactionsScreen, useSelectableScreen, AccountsScreen with ref-pattern (`headerRightRef.current` + `useLayoutEffect` with primitive deps only — `filters.sections.length > 0` instead of `filters.sections` array ref). (3) `useFocusLoad` now skips `setData` when result is referentially equal to previous data (`dataRef.current`), preventing unnecessary re-render cascades. net +18 lines across 5 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-21] ~ | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/components/DrawerMenuButton.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx
- Change: eliminated remaining header flicker during back navigation (3 fixes). (1) `HeaderTitle` and `StackHeaderLeft` wrapped with `React.memo` — prevents re-renders when props/context haven't changed, even when `setOptions` triggers a full header re-render. (2) `options` objects moved into the `useMemo`-ed `screens` array (not in the `.map()`), so the `headerTitle`/`headerLeft` function references are stable across renders and React Navigation never sees new `options` references. (3) `DrawerMenuButton` wrapped with `React.memo` — prevents unnecessary re-renders from `useConfig()` context. (4) `AddCategoryScreen` `setOptions` stabilized with ref-pattern (removed `c.text` from deps). net +22 lines across 3 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-21] ~ | FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useDeferredRefresh.ts (new), FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx
- Change: eliminated remaining header flicker during back/confirm navigation (2 root causes). (1) `useFocusLoad` gained an optional `areEqual` comparator — AllTransactionsScreen and TransactionsScreen pass `(a, b) => a.length === b.length` so `setData` is only called when the transaction count changes (not on every focus, where `repository.list({})` returns a new array reference every time). (2) New `useDeferredRefresh` hook wraps `refreshCategories`/`refresh`/`refreshAccounts`/`refreshTags` in `InteractionManager.runAfterInteractions` so the AppContext state update fires after the pop animation completes, not during it — applied to 7 screens (ModifyCategory, CreateCategory, ModifyAccount, CreateAccount, TransactionDetails, CreateTag, ModifyTag). The deferred pattern: DB write runs immediately, then `goBack()` starts the native animation, and the context refresh runs after the animation finishes (returning screen sees updated data on first render, no re-render flicker). net +40 lines across 11 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-21] ~ | FinlyApp/src/hooks/useDeferredRefresh.ts, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx
- Change: eliminated remaining header flicker during back/confirm navigation (Round 4, 4 fixes). (1) `useDeferredRefresh` — removed cleanup effect (was killing refresh on unmount after `goBack()`), replaced `InteractionManager.runAfterInteractions` with `requestAnimationFrame` (InteractionManager doesn't track native stack animations). (2) Flipped ordering in 7 screens + TransactionForm — `goBack()` first, then deferred refresh fire-and-forget (so the outgoing screen unmounts before the refresh callback fires, not during). (3) `useFocusLoad` — now skips `setLoading(false)` when data is referentially equal (prevents flicker from redundant state updates on focus). net +45 lines across 10 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/hooks/useDeferredRefresh.ts, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/App.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx
- Change: thorough header flicker fix (Approach C, 4 layered fixes). (1) `useDeferredRefresh` — replaced single `requestAnimationFrame` (~16ms) with frame-counting loop (21 frames = ~350ms at 60fps) so the deferred refresh fires AFTER the native pop animation completes, not during it. (2) `useFocusLoad` — subsequent focus events (re-opens after pop) defer the loader by 400ms via `setTimeout` so the async DB query + `setState` happen after the animation finishes, not mid-transition. (3) `HomeStack` wrapped with `React.memo` + `freezeOnBlur: true` added to `screenOptions` — prevents parent `AppDrawer` re-renders (from `useConfig`/`useFontSize`/`t()`) from cascading into the navigator, and freezes inactive screens so they don't re-render while hidden. (4) `enableFreeze(true)` from `react-native-screens` called at module level in `App.tsx` — makes `freezeOnBlur` the global default for all native-stack screens. `useTransactionForm` switched from raw `requestAnimationFrame` to `useDeferredRefresh`. `navigation.setOptions()` retained for dynamic `headerRight` (native-stack caches options by reference — only setOptions re-evaluates). net +80 lines across 12 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/utils/headerRightStore.ts (deleted)
- Revert: removed `headerRightStore.ts` module-level ref store approach for dynamic `headerRight` — native-stack evaluates `headerRight` from `options` once on push and caches the result; a memoized `options` reference means the native layer never re-evaluates, so dynamic buttons (select, search) never appear or always show stale state. Restored `navigation.setOptions()` with ref pattern in AddCategoryScreen, AccountsScreen, AllTransactionsScreen, and `useSelectableScreen` hook (CategoriesScreen, TagsScreen, CommentsScreen). The ref pattern + primitive deps in `useLayoutEffect` ensures `setOptions` only fires on actual content changes, not during pop animations. net -30 lines across 8 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/AllTransactionsScreen.tsx
- Fix: added `refresh()` call after bulk delete in AllTransactionsScreen — previously only updated local `useFocusLoad` state, so HomeScreen (which reads from AppContext) showed stale data until a full context refresh was triggered elsewhere. net +2 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/AllTransactionsScreen.tsx
- Fix: synced AllTransactions account picker to global AppContext — when user selects an account in AllTransactions, it now also calls `selectAccount()` from AppContext so the AddTransaction FAB defaults to the selected account (when no explicit default is configured in Personalization). Previously the account picker was local-only (`useTransactionFilters`), so AppContext's `activeAccount` stayed stale and AddTransaction always used the old value. net +3 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx
- Fix: removed length-only comparator `(a, b) => a.length === b.length` from `useFocusLoad` in TransactionsScreen and AllTransactionsScreen — was blocking data refresh when individual transactions were modified (comment, tags, amount) since array length stays the same. Without comparator, `useFocusLoad` uses strict reference equality (`result === dataRef.current`), which always detects the new array from `transactionRepository.list()`. No flicker regression thanks to Approach C's 400ms defer + freezeOnBlur. net 0 lines across 2 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/hooks/useDeferredRefresh.ts, FinlyApp/src/hooks/useFocusLoad.ts
- Revert: removed artificial timing delays — reverted `useDeferredRefresh` from frame-counting loop (21 frames ≈ 350ms) back to single `requestAnimationFrame` (~16ms), and removed 400ms `setTimeout` defer from `useFocusLoad` subsequent-focus path. The delays were causing noticeable lag when updating/adding data and did not resolve the native-stack pop animation flicker (which is inherent to `react-native-screens`' native animation showing both screens' headers simultaneously). Kept all other structural fixes: `React.memo(HomeStack)`, `freezeOnBlur: true`, `enableFreeze(true)`, `hasLoaded` ref, and `areEqual` comparator. net -12 lines across 2 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] + | FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Feature: bulk account deletion in AccountsScreen — added select mode with checkbox toggle, `SelectionActionBar`, and delete confirmation modal. Total account (`is_total`) excluded from selection. Guard modal prevents selecting all non-total accounts ("at least 1 account" rule). Config cleanup after delete: resets `homeDefaultAccountId` and `addDefaultAccountId` if they reference deleted accounts. DB layer: `accountRepo.deleteMany(ids)` mirrors `categoryRepo.deleteMany` pattern (photo cleanup → delete transactions → delete accounts). `transactionRepo.countByAccountIdsMap(ids)` added for future use. 4 i18n keys added in en/es/ca. net +90 lines across 6 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/AccountsScreen.tsx
- Fix: added `refreshAccounts()` call after bulk account delete — AppContext's `accounts` array was only set during initial load and never re-fetched after deletion, so PersonalizationScreen still showed deleted accounts as options. net +2 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx
- Change: hide select button when only 1 item remains — `showHeader` changed from `> 0` to `> 1` in both CategoriesScreen (per-type) and AccountsScreen (total non-total), since deleting the last category/account is never allowed. net 0 lines across 2 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx
- Fix: sync `activeType` in AppContext after adding/modifying a transaction — when user switches type (expense/income) in the form, `changeType(data.type)` is now called after the DB write so HomeScreen shows the matching tab on return. Previously, if user added an Income transaction while Home showed Expenses, they wouldn't see the new transaction until manually switching tabs. net +6 lines across 2 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] ~ | FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/AddTransactionScreen.tsx
- Fix: AllTransactions type tab sync with AddTransaction — FAB now passes `type` param (defaults to "expense" when "All" tab is selected); AddTransactionScreen reads `route.params?.type` as `initialType` (fallback to `activeType`); AllTransactionsScreen syncs local `typeTab` with `activeType` on change so the tab matches the type of the just-added transaction. "All" tab stays unchanged (sync is skipped when `typeTab === 'all'`). net +10 lines across 2 files. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/components/ConfirmationModal.tsx
- Fix: invisible Cancel button in ConfirmationModal — cancel button background was `c.surface` (identical to ModalShell modal background), making it invisible. Changed to `c.background` which contrasts with the modal surface, matching the SelectionActionBar cancel button style. Affects all ConfirmationModal usages (category delete, transaction delete, account delete). net 0 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Docs | spec/features/001-home-screen/1-spec.md, spec/features/004-add-transaction-screen/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md
- Docs: updated 4 spec docs to reflect type-sync and FAB type-param code changes — 001: added auto-switch type tab behavior after add/modify; 004: FR §1 (AllTransactions FAB route param), FR §2 (route param priority over activeType); 015: FR §10 (FAB passes type param), new FR §12 (type tab sync after return from AddTransaction); 017: FR §10 (changeType sync on save). All acceptance criteria updated. net +20 lines across 4 files.

[2026-08-24] Fix | FinlyApp/src/components/ConfirmationModal.tsx
- Fix: ConfirmationModal cancel button repositioned and restyled — moved cancel button below the Move/Delete action row (was above); added `flex: 0` override when stacked to fix thin-line rendering bug caused by `flex: 1` in column layout. When no move action, cancel stays in row layout with `flex: 1` sharing width equally with confirm. net 0 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/components/ConfirmationModal.tsx
- Fix: ConfirmationModal cancel button position standardized — in 2-button modals, Cancel now always appears on the LEFT with Confirm/Delete on the RIGHT (was reversed). Consistent across all 17 ConfirmationModal instances. 3-button stacked modals (category delete with transactions) unaffected: Cancel stays full-width below Move/Delete. No spec docs needed updating (none specified left/right order). net 0 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/components/CalendarModal.tsx
- Fix: CalendarModal Cancel/OK buttons overflow on mobile — increased `maxHeight` from default 70% to 85% and wrapped calendar content in `ScrollView` so buttons stay sticky at the bottom even when content (especially PeriodPicker with embedded DayPicker) exceeds available space. Fixes overflow on iPhone 812px and smaller devices. net +3 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/screens/AllTransactionsScreen.tsx
- Fix: AllTransactions "Period" tab no longer auto-opens calendar — added `handlePeriodChange` callback that opens the calendar picker when "Period" is selected, matching HomeScreen behavior. Previously `changePeriod` was passed directly to PeriodTabs without auto-open logic. net +4 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Docs | spec/constitution/5-validations.md, spec/features/015-all-transactions-screen/1-spec.md
- Spec sync: updated ConfirmationModal Cancel button color in 5-validations.md from `surface bg` to `background bg` to match code; corrected stacked button layout order (two-button row first, Cancel full-width below); added explicit note in 015 spec §5 that selecting "Period" tab auto-opens the calendar picker (matching HomeScreen behavior).

[2026-08-24] Feat | FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx
- Feat: replace inline chip selectors with modal picker for Currency and Default Account settings — new `OptionPickerModal` (reusable searchable picker modal with `ModalShell` + `ListItemRow` + radio selection + Cancel/Confirm) and `SettingsPickerRow` (trigger card with label + selected value + chevron-down that opens the modal). Currency picker is searchable; both default account pickers (Home and Add Transaction) use scrollable modal. Inline `SelectorInline` chips remain for small fixed lists (Theme, Language, Text Size, Icon Shapes, Decimal Sep, First Day, Period). net +160 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx
- Fix: deleting an account now correctly resets default account config — both `homeDefaultAccountId` and `addDefaultAccountId` reset to null (Total / Not selected) when the referenced account is deleted. Previously `addDefaultAccountId` was incorrectly reassigned to the first remaining account. Replaced duplicated inline logic with existing `sanitizeDefaultAccounts` helper from `configDefaults.ts` (was dead code in production). test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx
- Fix: OptionPickerModal radio buttons now always on the left side (consistent with AccountModal pattern) — icon (if any) renders between radio and label instead of pushing radio to the right. Account picker options now show account icon (`IconBadge`) next to the account name for visual identification. net +4 lines. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Feat | FinlyApp/src/constants/currencies.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts
- Feat: expand currency list from 4 to 30 curated currencies — added CHF, CAD, AUD, NZD, SEK, NOK, DKK, PLN, CZK, HUF, RON, TRY, BRL, INR, KRW, CNY, THB, SGD, MYR, PHP, IDR, VND, ZAR, ILS, AED, SAR. Renamed old i18n keys (`currency_dollar` → `currency_usd`, `currency_pound` → `currency_gbp`, `currency_yen` → `currency_jpy`). Searchable picker in Settings > Regional handles 30 items well. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/components/OptionPickerModal.tsx
- Fix: OptionPickerModal FlatList duplicate key crash — currencies with the same symbol (SEK/NOK/DKK all `kr`, JPY/CNY both `¥`) caused "two children with the same key" errors. Changed `keyExtractor` from `item.value` to `item.label` since labels are always unique. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Fix | FinlyApp/src/constants/currencies.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/src/screens/settings/RegionalScreen.tsx
- Fix: currency picker radio selection — currencies with the same symbol (e.g. SEK/NOK/DKK all `kr`) caused all matching radios to highlight when one was tapped. Root cause: config stored raw symbol (`kr`) which wasn't unique. Solution: config now stores `labelKey` (e.g. `currency_nok`) which is always unique. Added `getCurrencySymbol()` helper in `currencies.ts` that maps `labelKey` → symbol for display in `formatCurrency()`. Added `symbol` field to `CurrencyOption` type. `DEFAULT_CURRENCY` changed from `'€'` to `'currency_euro'`. Initial seed (`003_config`) uses the new format automatically — requires fresh database. Fixed `AmountInput.tsx` to wrap `config.currency` with `getCurrencySymbol()` so the Add Transaction screen shows the symbol instead of the raw key. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-24] Refactor | ErrorBoundary.tsx, DonutChart.tsx, en.ts, es.ts, ca.ts, accountRepo.ts, categoryRepo.ts, tagRepo.ts, AccountsScreen.tsx, ModifyCommentScreen.tsx, useTransactionFilters.ts, useTransactionForm.ts, TransactionForm.tsx, AllTransactionsScreen.tsx, TransactionsScreen.tsx, TagsScreen.tsx, CommentsScreen.tsx, CategoriesScreen.tsx, AccountModal.tsx, OptionPickerModal.tsx + SelectSearchHeader.tsx, ScreenSearchBar.tsx, ModalFooter.tsx, GuardModal.tsx
- Tier 1 bug fixes: ErrorBoundary now uses `darkColors` import instead of 5 hardcoded hex values (renders correctly in light mode). DonutChart pre-computes arc offsets via `useMemo` instead of mutating during render (safe under Strict Mode double-render). Removed 8 unused i18n keys (`common_back`, `home_view_transactions`, `a11y_toggle_on/off`, `a11y_select_account/confirm/cancel/menu`) from en/es/ca. Fixed `unknown[]` → `SQL[]` type in `existsByName` conditions across 3 repos (accountRepo, categoryRepo, tagRepo), removing unsafe casts. Surfaced 5 swallowed `.catch(console.error)` error handlers — AccountsScreen and ModifyCommentScreen now show `showErrorAlert()` on failure; `useTransactionForm` and `useTransactionFilters` accept optional `onError` callbacks, with callers passing `showErrorAlert`.
- Tier 2 deduplication: Created 4 new reusable components — `SelectSearchHeader` (select toggle + search icon header button, used by 5 screens), `ScreenSearchBar` (conditional SearchBar wrapper with consistent padding, used by 4 screens), `ModalFooter` (cancel/confirm button row, used by AccountModal and OptionPickerModal), `GuardModal` (non-destructive "can't delete all" confirmation, used by AccountsScreen and CategoriesScreen). Refactored 5 screens (Accounts, Categories, Tags, Comments, AllTransactions) and 2 modals (AccountModal, OptionPickerModal) to use the new components, removing ~150 lines of duplicated JSX and styles. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Refactor | DaySelector.tsx, TransactionsScreen.tsx, AllTransactionsScreen.tsx, CreateTagScreen.tsx, ModifyCategoryScreen.tsx, RegionalScreen.tsx, ColorPickerModal.tsx, PhotoViewer.tsx, PeriodPicker.tsx, TransactionForm.tsx, PersonalizationScreen.tsx
- Tier 3-5 quick wins (9 items): Deleted 4 unused styles (`loadingContainer` x2, `container`, `sectionTitle`). Memoized 3 `new Date()` calls in DaySelector via `useMemo`. Extracted inline `{ marginTop: 12 }` to `styles.tagFilter` in TransactionsScreen and AllTransactionsScreen. Fixed `ReactNode` import in RegionalScreen (moved from react-native to react). Replaced hardcoded `'#22D3EE'` fallback with `c.primary` in ColorPickerModal, added missing `c.primary` useEffect dep. Added `accessibilityLabel` to PhotoViewer close button and `accessibilityRole="checkbox"` to PeriodPicker allTime toggle. Fixed TransactionForm to use project's `RootStackParamList` type instead of raw `@react-navigation/native` import. Renamed `PERIODS` → `PERIOD_OPTIONS` in PersonalizationScreen to avoid shadowing. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Refactor | ModifyTransactionScreen.tsx, IconGrid.tsx, AccountForm.tsx, TransactionsScreen.tsx, SettingsScreen.tsx, EmptyState.tsx, IconBadge.tsx, IconColorSection.tsx, SortToggle.tsx, SettingsRow.tsx, useDeferredRefresh.ts
- Remaining tier 3-5 quick wins (3 items): Replaced direct `SafeAreaView` usage in ModifyTransactionScreen with `ScreenShell` for consistency with all other screens. Consolidated `IconName` imports from 2 paths (IconGrid re-export vs canonical constants/types) to single source in `constants/types.ts` across 8 files, removed re-export from IconGrid. Fixed `useDeferredRefresh` to `await` the async function call and catch errors with `console.error` instead of silently swallowing them. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Refactor | DataRow.tsx, TransactionDetailsScreen.tsx, photoCleanup.ts
- Item #14: Removed internal styling props (`c: ColorPalette`, `fs: (s: number) => number`) from `DataRow` component — now calls `useConfig()` and `useFontSize()` internally. Removed `ColorPalette` type import. Updated 7 `<DataRow>` usages in `TransactionDetailsScreen` to stop passing `c={c} fs={fs}`.
- Item #26: Rewrote `photoCleanup.ts` to use Drizzle ORM query builder instead of raw `getDatabase()` + `db.getAllAsync()` SQL. Uses `getDrizzle()`, `db.select().from(transactions).where(...)` with `sql` template literals for dynamic column and NULL checks. Column map (`COLUMN_MAP`) maps string column names to typed Drizzle column objects. Same error handling and file deletion logic preserved. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Feat | languages.ts, language.ts, schemas.ts, i18n/index.ts, en.ts, es.ts, ca.ts, fr.ts, de.ts, pt.ts, it.ts, RegionalScreen.tsx
- Added 4 new languages: French, German, Portuguese, Italian. Added to `LANGUAGES` constant and Zod `languageSchema`. Added `isFrench/isGerman/isPortuguese/isItalian` helpers to `utils/language.ts`. Created 4 full i18n translation files (fr.ts, de.ts, pt.ts, it.ts) with ~405 keys each. Added `lang_fr/de/pt/it` labels to all 7 i18n files. Replaced `SelectorInline` language picker with `SettingsPickerRow` combobox (same pattern as currency picker) — supports 7 languages with search and radio selection. Added emoji flags for fr (🇫🇷), de (🇩🇪), pt (🇧🇷), it (🇮🇹). Registered all 4 new languages in `i18n/index.ts`. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Fix | ModalFooter.tsx
- Changed `ModalFooter` default `destructive` from `true` to `false`. This fixes `AccountModal` and `OptionPickerModal` (languages, currencies, default accounts) showing red confirm buttons — they now correctly show blue (`c.primary`). `ConfirmationModal` usages are unaffected (they use their own inline buttons). test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Fix | fr.ts, de.ts, pt.ts, it.ts, formatters.ts, RegionalScreen.tsx, CalendarModal.tsx, SortToggle.tsx, PeriodPicker.tsx, AccountForm.tsx, CreateAccountScreen.tsx, ModifyAccountScreen.tsx, CreateCategoryScreen.tsx, ModifyCategoryScreen.tsx
- Added `Language` type annotations to `fr.ts`, `de.ts`, `pt.ts` so missing/extra keys are caught at compile time.
- Corrected French `settings_delete_data_confirm_placeholder` from English "Type DELETE here" to "Tapez DELETE ici".
- Fixed Italian `settings_import_success_message` typo "stati" (states) → "dati" (data).
- Added web flag icons (France, Germany, Portugal, Italy) to `FLAG_WEB` in `RegionalScreen` — previously fr/de/pt/it showed no flag on web.
- Fixed stale temp state in `CalendarModal` — added `useEffect` to reset `tempDate`/`tempRangeStart`/`tempRangeEnd` when the modal reopens.
- Fixed `SortToggle` — removed `stopPropagation` (a no-op in React Native) by restructuring the arrow icon as a sibling touchable, so pressing the arrow no longer also fires the sort toggle.
- Fixed `PeriodPicker` — reset `allTime`/`selecting` when the range changes (modal reopen).
- Fixed `AccountForm` — `inputStyle` no longer receives `false` (now ternary `nameDisabled ? {...} : undefined`).
- Changed `parseDbDate` to return epoch sentinel `new Date(0)` for invalid input instead of current date, preventing corrupt dates from sorting as "today".
- Added `Keyboard.dismiss()` before submit in `CreateAccountScreen`, `ModifyAccountScreen`, `CreateCategoryScreen`, `ModifyCategoryScreen` for consistency with tag/comment screens.
- test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Fix | TagSection.tsx, PhotoSection.tsx, CategoryTransferModal.tsx, BulkCategoryTransferModal.tsx, ColorPickerModal.tsx, CalendarModal.tsx, CalculatorModal.tsx
- Unified modal button colors across all modals to match the standard pattern (`ConfirmationModal`/`ModalFooter`): Cancel is now a ghost/outline button (`c.background` fill + `c.border` border + `c.text`), confirm buttons use `c.primary` with `c.background` text (destructive stays `c.red` + `WHITE`).
- `TagSection` (Add tag): Cancel changed from `c.surface` fill to ghost outline.
- `PhotoSection` (Add photo): Cancel changed from `c.surface` fill to full-width ghost outline.
- `CategoryTransferModal` / `BulkCategoryTransferModal`: Cancel changed from `c.surface`+`c.border` fill to ghost outline; confirm text `WHITE` → `c.background` (removed unused `WHITE` import in Bulk).
- `ColorPickerModal`: Cancel changed from `c.surface`+`c.border` to ghost outline; OK text `WHITE` → `c.background` (removed unused `WHITE` import).
- `CalendarModal`: Cancel changed from `c.surface` fill to ghost outline (added `borderWidth`).
- `CalculatorModal`: Cancel changed from `c.surface` fill to ghost outline; Accept text `WHITE` → `c.background`.
- Added `accessibilityRole="button"` to all cancel/confirm touchables for consistency.
- test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Fix | CalculatorModal.tsx
- Fixed calculator modal height changing while typing/calculating. The display area now has a fixed height (computed from the current font-size setting) that always reserves 2 expression lines + 1 result line with comfortable line-height (1.4), so the modal no longer grows when the expression wraps to a second line, and the error/result text is not cropped at the bottom. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Fix | DonutChart.tsx
- Rewrote donut chart segment rendering to fix tiny slices (e.g. 4€ vs 99€) drawing as distorted triangles/"weird lines". Segments are now drawn as explicit SVG arc `<Path>` elements computed from each category's percentage/angles instead of `<Circle strokeDasharray>` (which renders small dashes incorrectly). Single 100% segments fall back to a plain full circle. Same dimensions, colors, rotation and flush segment caps preserved. test:all green (typecheck + lint + 282 tests, 34 files).

[2026-08-26] Fix | formatters.ts, usePhotos.ts, TransactionDetailsScreen.tsx
- Fixed `formatDateLong` producing Spanish-style dates for fr/de/it (e.g. "3 de mars de 2024"). Now each language renders its own format: fr "3 août 2026", de "3. August 2026" (month casing preserved), it "3 agosto 2026", ca "3 d'agost de 2026" (with `d'` elision before vowel-initial months, e.g. "3 de març de 2026" otherwise); es/ca/pt keep "3 de agosto/agost/agosto de 2026" and en "August 3, 2026". Added per-language unit tests.
- Extracted duplicated photo copy-to-storage logic in `usePhotos.ts` into a shared `copyPhotoToStorage` helper (both camera take and gallery pick paths).
- Removed a redundant first `getTagsByTransactionId` DB query in `TransactionDetailsScreen.loadTags` (result was discarded; the follow-up `getTagsByTransactionIds` already returns `[]` when empty).
- Wrapped `TransactionDetailsScreen.handleDelete` in `useCallback` to avoid recreating it on every render. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-26] Refactor | usePeriodNavigation.ts, HomeScreen.tsx, AllTransactionsScreen.tsx, CalculatorModal.tsx
- Extracted the duplicated `handlePeriodChange`/`handleRangeChange` period-navigation logic (previously verbatim in `HomeScreen` and `AllTransactionsScreen`) into a new shared `usePeriodNavigation(openCalendar)` hook; screens now call the hook and keep only their local `calendarVisible` state.
- Fixed the misleading `handleButton` `useCallback` in `CalculatorModal.tsx`, which depended on `expression` but only the `equals` branch used it (recreating the handler on every keystroke). Added an `expressionRef` so the handler now has stable `[]` deps with identical behavior. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-28] Fix | PeriodPicker.tsx, CalendarModal.tsx
- Fixed custom period (start day → end day) range selection collapsing: the `useEffect` in `PeriodPicker` reset `selecting` back to `'start'` on every `tempStart`/`tempEnd` update, so after picking a start day the next tap was treated as a new start instead of the end day, collapsing the range to the last tap. Removed that effect (timing/behavior is now driven only by taps) and reset the phase to `'start'` when toggling the All checkbox; `CalendarModal` now remounts `PeriodPicker` on each open (`key={visible ? 'open' : 'closed'}`) so a fresh open always starts in the start-date phase. Verified in the browser (selected "1 Aug" → "10 Aug", applied range "from 1 Aug to 10 Aug 2026"; All toggle still resets cleanly). test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-28] Refactor | DaySelector.tsx, ErrorBoundary.tsx, it.ts, pt.ts
- `DaySelector`: renamed the `useMemo` local `const t = new Date()` to `now` so it no longer shadows the imported `t()` translator (3 references updated).
- `ErrorBoundary`: guarded the `componentDidCatch` `console.error` with `if (__DEV__)` so the caught-stack trace is only logged in development, not production.
- `it.ts`: replaced angular imperative "Ne conserva almeno una." with the natural Italian "Conservane almeno una." in `categories_bulk_delete_min_one`.
- `it.ts` / `pt.ts`: added the missing prepositions in the settings section headings — pt "FORMA ÍCONE CATEGORIA/CONTA" → "FORMA DE ÍCONE DE CATEGORIA/CONTA"; it "FORMATO MONETA" → "FORMATO VALUTA" and "FORMA ICONA CATEGORIA/CONTO" → "FORMA DELL'ICONA DELLA CATEGORIA/DEL CONTO".
- Note: audit candidate "remove `PRAGMA foreign_keys = ON;` in `sqliteWeb.ts`" was investigated and *rejected* — a test (`sqliteWebEngine.test.ts`) proves `db.export()` resets `foreign_keys` to OFF, so that line re-enables it after each persist and is required. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-28] Refactor | types.ts, calculator.ts, amountInput.ts, formatters usage, accountRepo.ts, configDefaults.ts, configRepo.ts, PersonalizationScreen.tsx, colors.ts, themes.ts, seedData.ts, TransactionDetailsScreen.tsx, DonutChart.tsx
- `MAX_AMOUNT` (999999999.99) is now the single source in `constants/types.ts`, with `MAX_AMOUNT_INTEGER_DIGITS` derived from it; `calculator.ts` (`MAX_VALUE`) and `amountInput.ts` (inline `9`) now import these instead of re-declaring the same limit.
- `TransactionsScreen` and `AllTransactionsScreen` now use the existing `formatSignedCurrency` (identical `amount >= 0` sign semantics) instead of inline `+`/`''` prefixes; `TransactionDetailsScreen` keeps its type-based sign but folded it into one expression.
- `accountRepo.ts` balance SQL now compares against `TRANSACTION_TYPES.income` instead of the raw `'income'` literal, so renaming the constant can't silently flip every balance's sign.
- Config `'null'` sentinel centralized as `CONFIG_NULL_SENTINEL` in `configDefaults.ts`; `sanitizeDefaultAccountConfig` now derives the affected DB keys from `DB_KEY_MAP` (with a validated `dbKeyFor` helper) instead of hard-coding `home_default_account_id`/`add_default_account_id`, and `configRepo.ts` + `PersonalizationScreen` reuse the sentinel.
- Runtime palette single-sourced in `constants/colors.ts` (`PRIMARY`, `RED`, `GREEN`, `AMBER`, `PINK`, `BLUE`, `ACCENT`, plus the full category palette `SKY`, `PURPLE`, `SLATE`, `FUCHSIA`, `ROSE`, `ORANGE`, `INDIGO`, `TEAL`, `PINK_DARK`, `EMERALD`, `YELLOW`, `DARK_INDIGO`, `RED_BRIGHT`, `SKY_BRIGHT`, `YELLOW_BRIGHT`, `VIOLET`, `MAGENTA`, `GREEN_BRIGHT`, `SLATE_DARK`); `QUICK_COLORS`, `darkColors` (primary/accent/green/red), and every `seedData.ts` account/category hue now reference these constants — no color literals remain in the seed. Only the immutable DB migration/schema column-default strings stay as literal snapshots.
- `TransactionDetailsScreen` reuses the already-computed `transactionDate` memo for the created-date line instead of calling `parseDbDate(transaction.date)` twice.
- `DonutChart` derives `SIZE` (160) and `CENTER = SIZE / 2` from one constant and uses them in the `<Svg>` viewBox and the `rotate(-90, cx, cy)` transform, removing the duplicated raw `160`/`80` literals. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-28] Refactor | formatters.ts, TransactionGroup.tsx, TransactionDetailsScreen.tsx
- Added `AMOUNT_SIGNS` (`positive: '+'`, `negative: '-'`) in `utils/formatters.ts` and re-used it everywhere a currency amount's sign is rendered: `formatCurrency`, `formatSignedCurrency`, `TransactionGroup` (income `+` / expense `-`) and `TransactionDetailsScreen` (expense `-` / income `+`). Removes the duplicated `'+'`/`'-'` literals (the `add`/`subtract` MathOp symbols in `constants/types.ts` are a separate concern and were left untouched). test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-28] Refactor | PersonalizationScreen.tsx
- Extracted the "Total account" picker sentinel as `HOME_TOTAL_OPTION` (`'total'`), used in the 3 spots of the home-default-account picker; it is distinct from `CONFIG_NULL_SENTINEL` (`'null'`, means "not selected" for the add-account field) so the two are not merged.
- `PERIOD_OPTIONS` now reference the shared `PERIODS.day/week/month/year` constants instead of re-declaring `'day'`/`'week'`/`'month'`/`'year'` literals.
- Note: the `seedData.ts` type strings (`'income'`/`'expense'`, 31×) and the migration CHECK constraints were intentionally left as literals — they are DB-boundary data written once at seed/migration time, consistent with the project's "immutable schema/default strings stay as snapshots" boundary. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-29] Refactor | RadioButton reuse, search dedup, category type helpers, transaction totals, badge dedup
- Reused the existing `RadioButton` component in `AccountModal.tsx` and `OptionPickerModal.tsx` instead of duplicating inline `radio`/`radioInner` styles and JSX (identical visuals: 20px, `c.textSecondary` border).
- Added `searchTerms(query)` + `matchesAllTerms(query, ...haystacks)` to a new `utils/search.ts`, and a new `useSearchFilter<T>(items, query, getHaystacks, keep?)` hook; `utils/accountSearch.ts` + `utils/transactionSearch.ts` now delegate to `matchesAllTerms`, and `TagsScreen`, `CommentsScreen`, `CategoriesScreen`, `AddCategoryScreen`, `CategoryFilterModal` use the hook/helper instead of inline tokenizer/filter logic.
- Added `categoriesOfType(categories, type)` + `countCategoriesOfType(categories, type)` to `utils/categoryUtils.ts`; migrated the ~11 inline `categories.filter(c => c.type === ...)` / `.length` sites across `CategoryFilterModal`, `AppContext`, `AddCategoryScreen`, `AllTransactionsScreen`, `CategoriesScreen`, `CreateCategoryScreen`, `useTransactionForm` (the extra-condition filter in `ModifyCategoryScreen` kept inline).
- Added `roundTo2(n)` + `netTransactionTotal(transactions)` to `utils/calculator.ts`; `TransactionsScreen` (category total) and `AllTransactionsScreen` (account balance) now compute net totals via the shared helper instead of re-implementing the sign sum.
- Added a local `NamedEntityBadge` component in `TransactionDetailsScreen.tsx` for the two near-identical account/category detail rows (same 28px badge + name layout); `PersonalizationScreen`'s option-icon nodes (24px, Option.icon ReactNode) were left as-is since their structure differs (row vs bare icon node).
- Note: R6 (`toggleTagInArray` reuse for category/tag filter toggles) was rejected earlier because `toggleTagInArray` carries UNTAGGED-exclusivity semantics specific to tag filtering. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-29] Fix | ConfirmationModal.tsx
- Fixed the Cancel button in the delete-category-with-transactions confirmation (3-button layout: Move, Delete, Cancel) looking thin/broken. Two issues: (1) the modal's `styles.button` was missing `borderWidth: 1` (with transparent default), so the Cancel's `c.border` outline never rendered — unlike the canonical ghost button in `ModalFooter`/`CategoryTransferModal`; (2) the Cancel is a direct child of the stacked column whose `flex: 1` basis of `0%` collapsed its height to the text line while the Move/Delete buttons above were 64px tall (their long label wraps to two lines in the side-by-side row), so the Cancel read as slim. Fixed by adding the visible border and by giving all three stacked buttons a uniform 56px height (`actionRow` fixed height + `stackedButton` minHeight, `numberOfLines={2}` on the wrapped labels). Verified in the browser at 375px: Move 126×56, Permanent delete 126×56, Cancel 263×56, label text centered without clipping. The plain 2-button Cancel variant also now shows the outline. test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-29] Fix | ConfirmationModal.tsx - buttons flowing outside the modal on short screens
- When a delete-with-transactions confirmation (category: Move/Delete/Cancel; account: longer 2-button message) had enough content, the modal hit `ModalShell`'s `maxHeight: '70%'` cap and the buttons kept their full height, sticking out below the rounded modal box (user report: Cancel half outside the modal on mobile).
- Fixed by wrapping the message + `children` in a `ScrollView` (flexShrink 1, flexGrow 0) so the content area compresses and scrolls instead of pushing the buttons out, with the buttons container pinned (`flexShrink: 0`) and `scrollContent` `paddingBottom: 16` for the gap the message's margin used to provide. The `ScrollView` also gets its own explicit `maxHeight` (70% of window minus modal padding, header budget and the fixed button heights): a native `ScrollView` only becomes bounded when it has a definite max height - it ignores `flexShrink` inside a parent that carries only `maxHeight`, which was the real on-device failure (the buttons were pushed below the capped modal box while web hid the same bug). Also hardened `ModalShell` itself: the percentage `maxHeight: '70%'` (reliable in CSS but flaky inside native Yoga's flex layout when the bound is a percentage) is now resolved to an explicit pixel cap via `useWindowDimensions()` (`Math.round(h * 0.7)`), giving every modal a deterministic bounded height on native and web alike. Verified in the browser with the app text size set to Large (worst case): 375x667 modal 172->496 with Cancel 416->472 inside; 375x568 modal 122->446 with Cancel 366->422 inside; cap-forcing 375x440 modal caps at exactly 308 (70%) with Cancel 294->350 inside and the message area scrolling internally (clientH 100, scrollH 116). test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-29] Fix | ConfirmationModal.tsx - structural footer pinning (Cancel pinned inside the modal box)
- The user still saw Cancel half outside the modal on their device after the ScrollView + pixel-cap fixes (re-tested including a clean build), even though the layout provably fits in web (Playwright) and native (yoga-layout WASM repro at 667/568/480 heights, 28-150 msg heights: footer always lands inside the capped card). Root cause theory: on-device the native `ScrollView` measured its content larger than the computed `maxHeight` budget, so it grew and shoved the footer out of the card - a case regular flex rules could not constrain.
- Fix: the buttons are now structurally pinned instead of participating in the column flow. The buttons container is `position: 'absolute'` pinned to the modal box (`left/right/bottom: 0`) with the modal's own `paddingHorizontal: 24` + `paddingBottom: 24` replicated inside it, so the pressable buttons sit exactly where they did before but can never leave the card: an absolutely-positioned child is anchored to the modal's bounds regardless of how tall the scroll area or message grows. To prevent content from hiding under the pinned footer, `scrollContent` now gets a dynamic `paddingBottom` clearance (footer height + 12: 124+12 for the stacked Move/Delete/Cancel, 56+12 for the 2-button variant), and `scrollMaxHeight` was simplified to `70% window - 24 padding - header budget - 4` (since the absolute footer no longer consumes flow space, the old footer-clearance subtraction was double-counting). Yoga repro confirms the absolute footer's bottom edge equals the card's bottom edge exactly in every scenario (buttons then sit 24px above the card edge via the internal padding).
- Verified in the browser at app text size Large: stacked delete-category-with-transactions at 375x667 modal 174->494 (Cancel 414->470, 24px from card bottom), 375x568 modal 124->444 (Cancel 364->420), cap-forcing 375x440 modal 92->349 (Cancel 269->325, scroll inner area); plain 2-button delete-category message at 375x440 modal 114->326 (Cancel + Permanent delete 234->302, no overlap with the message). test:all green (typecheck + lint + 283 tests, 34 files). Awaiting device confirmation - if the user still sees it, a screenshot + device model/OS/font-size is required since the case cannot be reproduced on web.

[2026-08-29] Fix | ModifyCategoryScreen.tsx, CreateCategoryScreen.tsx, AccountForm.tsx, form/formStyles.ts, form/KeyboardSpacer.tsx (-)
- User report: Modify category screen showed a big empty gap below the Save button. Cause: the form screens ended with `KeyboardSpacer`, an Android-only `<View style={{height: 200}}>` appended to the content of the `FormScrollView`, which reserved a fixed 200px band under the last control at all times (not just when the keyboard was open). Since `MainActivity` already sets `windowSoftInputMode="adjustResize"` (the window shrinks to the keyboard area and the form `ScrollView` stays scrollable, so the last field/button is always reachable), the spacer was redundant and only produced dead space at the bottom of the scroll content.
- Fix: removed the `KeyboardSpacer` usages from `ModifyCategoryScreen`, `CreateCategoryScreen` and `AccountForm` (Create/Modify category and Create/Modify account screens), deleted `form/KeyboardSpacer.tsx`, and dropped the `keyboardSpacer` style from `form/formStyles.ts`. Now the scroll content ends at the button with the regular `scrollContent` bottom padding (32); on iOS/web it renders nothing (it already was null there). test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-30] Refactor | Search/select dedup (shared ScreenSearchBar, useSelectableScreen header re-emission, empty-state helper)
- All 6 list screens (Tags, Comments, Categories, Accounts, AllTransactions, AddCategory) now use `ScreenSearchBar` (`visible`/`autoFocus`/`onClose`) instead of hand-rolled `{searchActive && <SearchBar autoFocus/>}` blocks. `ScreenSearchBar` gained an optional `style` so Categories/AddCategory (which render inside a 16px-padded content) keep their exact current padding without doubling the horizontal inset.
- `AddCategoryScreen` dropped its local search state + `headerRightRef`/`useLayoutEffect` one-shot in favor of `useSelectableScreen` (search-only header). The raw `SearchBar` import is gone from all screens.
- `useSelectableScreen` now re-emits `navigation.setOptions` when `selectMode` changes (`select.selectMode` added to the effect deps): native-stack headers only re-render on a `setOptions` emit, so toggling select mode previously left the header button stale (checkbox "Enter select mode" icon instead of the close "Exit select mode" icon) on every screen using the hook. Browser-verified in Accounts/Categories/AllTransactions: the header flips between the two states.
- `AllTransactionsScreen` keeps its conditional header (buttons only when the filtered list has sections) with its own gated `useLayoutEffect`, because the gate value (`hasSections`) is derived after the hook call and can't be expressed through `useSelectableScreen`. This also restored the buttons after data load: the initial hook adoption had broken them (the one-shot `setOptions` registered a header that read `hasSections=false` from the first render and never re-emitted).
- Added `emptyStateProps(searchActive, idleIcon, idleMessage)` to `EmptyState.tsx`, used in Tags, Comments, Categories and AllTransactions: a failed search now shows `filter_no_results` ("No results found") instead of the screen's idle message. Fixes a real bug in `CommentsScreen`, which always showed "No comments yet" even after a failed search; CategoriesScreen now also flips correctly during search.
- Verified in the browser at 375px (viewport): Categories/AllTransactions/AddCategory search (open, filter, no-results state, close restores list); AllTransactions header buttons after load + select-mode toggle; Accounts select-mode header toggle; Comments failed search now shows "No results found". test:all green (typecheck + lint + 283 tests, 34 files).

[2026-08-30] Fix | utils/search.ts matchesAllTerms case-insensitive haystacks
- User report: searching a list by prefix showed nothing on the Comments, Tags, Categories (and AddCategory) screens even though matching items existed (e.g. comment "Baena", typing "B" or "Ba"); All Transactions search worked fine.
- Root cause: `matchesAllTerms(query, ...haystacks)` lowercased the query via `searchTerms` but compared each term with `haystack.includes(term)` against the RAW haystack, so "Baena".includes("b") was false and every capitalized row was filtered out. All Transactions and Accounts worked only because their helpers (`matchesTransactionSearch`, `matchesAccountSearch`) pre-lowercase the haystacks before delegating; Tags/Comments/Categories/AddCategory pass raw strings through `useSearchFilter`, which surfaced the bug.
- Fix: `matchesAllTerms` now lowercases each haystack at compare time (`haystack.toLowerCase().includes(term)`), so every caller — account/transaction helpers and the four `useSearchFilter` screens — is case-insensitive regardless of haystack case. Pre-lowering at the existing call sites is now redundant but harmless (left untouched, zero churn).
- Tests: new `tests/utils/search.test.ts` (10 tests) covers `searchTerms` tokenization and `matchesAllTerms` (empty query, case-insensitive match, substring at any position, multi-word AND, multi-haystack OR, no match).
- Verified in the browser at 375px (fresh IndexedDB seed): seeded comment "Baena" by adding a 5 EUR Groceries expense, then Comments search "B" and "Ba" both keep the Baena row and "zzz" shows "No results found"; created tag "Work", Tags search "W" keeps it; Categories search "gro" keeps only Groceries; All Transactions search "gro" still keeps the Baena/Groceries transaction (no regression). test:all green (typecheck + lint + 293 tests, 35 files).

[2026-08-31] Refactor | dead-code cleanup (unused exports and dead language/platform guards)
- Trimmed exports that were never imported anywhere in the codebase (src/ + tests/): dropped the `export` keyword on internal-only symbols used solely within their own file — `isValidHexColor` (utils/color.ts, only used by `withAlpha`), `IconColorHintKeys` (utils/formHints.ts, only used by `getIconColorHintText`), `FitFontSizeOptions` and `AmountSign` (utils/formatters.ts; `AmountSign` was fully dead — removed entirely, no internal use), `PICKING_PHASE` + `PickingPhase` (components/calendars/PeriodPicker.tsx, used ~9 times internally only), `CurrencyLabelKey` (constants/currencies.ts, only used by `CurrencyOption`). Removed the dead `export type { TransactionDraft }` re-export in `components/TransactionForm.tsx` (the type stays imported and used internally by its Props interface).
- Deleted read-only convenience predicates that no module imports: the six language guards that aren't in the app's 3-language set (`isEnglish`, `isSpanish`, `isFrench`, `isGerman`, `isPortuguese`, `isItalian`) in `utils/language.ts` (`isCatalan` is live in RegionalScreen and was kept, as were the heavily-used `LANGUAGES`/`Language`), plus `isAndroid`/`isIOS` in `utils/platform.ts` (only `isWeb`/`isNative` are used; the `isAndroid` string in a test is an unrelated mock property name).
- No behavior change. Verified in the browser at 375px: Tags (Work row + "1 of 50 tags" counter), Comments (Baena row), Settings > Regional (language/currency/separator/calendar options render — confirms `isCatalan` import intact), and Home > Add expense or income (TransactionForm renders). test:all green (typecheck + lint + 293 tests, 35 files).

[2026-08-31] Fix | DataScreen.tsx - remove web default focus outline on modal text inputs
- User report: on web, the confirm "Type DELETE" text box in Settings > Data (delete-all-data and factory-reset modals) showed a light ring/area around it when focused that was cropped on the left and right sides; it worked fine on mobile.
- Root cause: these are the only `TextInput`s in the app rendered inside a modal (`ConfirmationModal`). React Native Web renders them as `<input>`, which the browser paints a default focus outline on (`outline: ... auto 1px`). The input spans the modal content width exactly, flush against `ConfirmationModal`'s `ScrollView` (`overflowX: hidden`), so the outline's left/right 1px edges are clipped by that overflow — the broken ring the user saw. Native has no focus ring, and form inputs (e.g. Add Transaction) are inset by the 16px scroll-content padding, so their outline renders without clipping — which is why only modal inputs showed the issue.
- Fix: a web-only `outlineStyle: 'none'` on the two confirm `TextInput`s (appended via a local `webInputFocusReset` style, `isWeb`-gated, `null` on native so it's a no-op there). `outlineStyle` is supported by react-native-web at runtime but not in RN's TS `TextStyle` type, so it's applied with the codebase's existing `as unknown as` cast pattern. No changes to `ConfirmationModal`/`ModalShell` or form inputs.
- Verified in the browser at 375px: focused "Type DELETE here" input now computes `outline-style: none` (was `auto`), with its own `borderColor` intact; Add Transaction Comment input still computes `outline-style: auto` (unaffected, confirms the fix is scoped to modal inputs as reported). test:all green (typecheck + lint + 293 tests, 35 files).

[2026-08-31] Refactor | utils/errors.ts runWithErrorAlert - dedupe repetitive try/catch error handling
- Added `runWithErrorAlert(fn, prefix, labels?)` to `src/utils/errors.ts`: wraps an async operation in try/catch that, on failure, logs `console.error('<prefix>:', err)` and calls the existing `showErrorAlert(labels)`, returning `undefined` on error (mirrors what each call site already did manually).
- Migrated the 13 uniform `catch (err) { console.error('Failed to ...', err); showErrorAlert(labels); }` blocks across 10 screens to the helper: CommentsScreen (delete comments), TagsScreen (delete tags), CategoriesScreen (permanent delete + confirm resolution), AccountsScreen (bulk delete), CreateAccountScreen (create), CreateTagScreen (create), CreateCategoryScreen (create), ModifyAccountScreen (update + delete), ModifyCommentScreen (update + delete), ModifyCategoryScreen (update + permanent delete + reassign-and-delete).
- Left intentionally untouched (non-uniform: extra catch logic or no console.error, so not a drop-in for the helper): ModifyTagScreen (catch calls showErrorAlert without console.error), TransactionDetailsScreen (catch has extra setDeleting/setDeleteModalVisible cleanup), AllTransactionsScreen (catch omits console.error), and the context-layer handlers in AppContext/ConfigContext.
- No behavior change. Removed the now-stale `labels` dep from AccountsScreen's handleBulkDelete useCallback. Verified in the browser at 375px (fresh IndexedDB seed): created tag "SmokeTest" via Create Tag (CreateTagScreen) -> row appeared (2 of 50 tags); bulk-selected and deleted it via the delete-confirm modal (TagsScreen) -> back to 1 of 50 tags, select mode exited, no error alert, 0 console errors. test:all green (typecheck + lint + 293 tests, 35 files).

[2026-08-31] Refactor | hooks/useBulkDelete - extract shared bulk-delete orchestration
- Added `useBulkDelete({ selectedIds, exitSelectMode, deleteFn, afterDelete?, errorPrefix, labels? })` to `src/hooks/useBulkDelete.ts`: owns the delete-confirm modal state (`deleteModalVisible`) plus `openDeleteModal`/`closeDeleteModal`, and a single `confirmBulkDelete` that closes the modal, runs `runWithErrorAlert(async () => { await deleteFn([...selectedIds]); exitSelectMode(); await afterDelete?.(); }, errorPrefix)` (reusing the error helper added in the prior step).
- Migrated the near-identical `handleBulkDelete` + confirm-modal state from three screens to the hook (the JSX `SelectionActionBar`/`ConfirmationModal`/`Fab` wiring stays in each screen, since the non-select-mode fork differs per screen): TagsScreen (deleteMany + refreshTags), CommentsScreen (deleteComments + loadComments), AllTransactionsScreen (deleteMany + its custom reload: `list({})` -> `setAllTransactions` -> `refresh()` passed as `afterDelete`).
- Behavior notes: AllTransactions' previous catch body only called `showErrorAlert` (no console.error); routing it through `useBulkDelete`/`runWithErrorAlert` now also logs `console.error('Failed to delete transactions:', err)` on the failure path, matching every other screen and purely additive (invisible to users). Its success-path post-delete reload is preserved verbatim via `afterDelete`.
- Left intentionally out of scope (different orchestration, per the S1b plan): CategoriesScreen (transfer-vs-delete resolution + `bulkDeleteWithTargets`), AccountsScreen (`sanitizeDefaultAccounts` config update + reload + refresh inside the callback), and the single-entity Modify* screens.
- No behavior change on any migrated success path. Verified in the browser at 375px (fresh IndexedDB seed) for all three migrated flows: Tags (created "SmokeS1b" -> select mode -> Delete (1) -> confirm -> back to 1 of 50, select mode exited); Comments (selected seeded "Baena" -> Delete (1) -> confirm -> empty state "No comments yet", select mode exited); AllTransactions (selected seeded Groceries -5,00 e -> Delete (1) -> confirm -> Total recomputed to +0,00 e, empty state "No transactions", select mode exited). 0 console errors throughout. test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Refactor | components/settings/SettingsSection - shared settings section wrapper
- Added `SettingsSection` (`src/components/settings/SettingsSection.tsx`): moves a settings section's header (`settingsStyles.section`, `textSecondary` title at `fs(12)`) and optional `settingsStyles.card` wrapper (`card` prop, default `true`) out of each screen into one shared component; internalizes the `useConfig`/`useFontSize` reads needed for those styles.
- Migrated all 10 section-header sites across the three settings screens to `<SettingsSection>`: AppearanceScreen (4 sites, default `card={true}`; dropped now-unused `View`, `useFontSize`/`fs` imports), RegionalScreen (3 sites, `card={false}`; `View`/`Text`/`useFontSize` kept for the option icons), PersonalizationScreen (3 sites, `card={false}`; the inline "Optional fields" and "Hide account balances" card children stay as explicit `<View>` inside their section).
- No behavior or style change. Verified in the browser at 375px for all three screens (Section: headers + content render correctly, card-wrapped vs card-less sections as before, inline cards intact). 0 console errors (remaining `pointerEvents` deprecation warning is pre-existing and unrelated). test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Fix | components/CategoryGrid - center grid rows
- Added `justifyContent: 'center'` to `CategoryGrid`'s `styles.grid` (flex-direction row + flex-wrap). Previously wrapped lines defaulted to `flex-start`, so a partial final row (e.g. the Categories screen's last row with 2 tiles: "Others" + "Create") was pinned to the left, leaving empty space on the right.
- With flex-wrap + `justifyContent: 'center'` each wrapped row line is centered independently: full 4-tile rows keep their layout (shift ~1px from left-aligned), and partial last rows become centered. Layout-only change; no colors/tokens affected.
- Applies uniformly to the three shared `CategoryGrid` usages: CategoriesScreen, AddCategoryScreen, TransactionForm (transaction form category picker). Verified in the browser at 375px: Categories screen last row ("Others"/"Create") now centered symmetrically (full rows start at x=25, last row at x=108 within a 343px grid), and the transaction-form grid (8 tiles, 2 full rows) also centers. 0 console errors. test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Refactor | Tags/Comments - consolidate rows onto ListItemRow
- Replaced the hand-rolled selectable row (TouchableOpacity + checkbox + text + chevron) in TagsScreen and CommentsScreen with the shared `ListItemRow` component, matching the pattern AccountsScreen already uses.
- TagsScreen: `title={item.name}` (`titleSize={15}`), select-checkbox passed via `leading`, chevron via `right` (both conditionally rendered on `selectMode`), `divider` for the bottom border, `style={{ backgroundColor: c.surface, padding: 14 }}`. Removed the `row` (layout props now built-in), `tagName` and `checkbox` style blocks, dropped the `TouchableOpacity` import, and removed the now-unused `fs` from the renderItem useCallback deps (title size is static).
- CommentsScreen: same migration, with the two-line middle (comment + `labels.comments_used_in(count)`) replaced by `title` + `subtitle` (`ListItemRow` already renders subtitle at `fs(12)`). Removed the `row` layout props, `rowText`, `commentText`, `commentCount` and `checkbox` style blocks, and dropped the `TouchableOpacity` import.
- Layout notes: row vertical padding now `14` via the `style` prop; the checkbox gap is `12` (`ListItemRow` default `badgeGap`) versus the previous 10 — an imperceptible 2px change, consistent with other ListItemRow usages. `accessibilityRole="button"` dropped (TouchableOpacity is natively interactive). No behavior change.
- Verified in the browser at 375px (fresh IndexedDB seed): Tags list view renders the row with chevron; entering select mode swaps the chevron for a left checkbox and shows the SelectionActionBar (Delete (0)). Comments screen renders (empty state here; uses the identical shared ListItemRow as Tags/Accounts). 0 console errors (pre-existing `pointerEvents` deprecation warning only). test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Refactor | ModifyTag - consolidate save/delete onto runWithErrorAlert
- Replaced the two remaining direct try/catch + showErrorAlert blocks in ModifyTagScreen (handleSave, handleDelete) with the shared runWithErrorAlert helper, completing the N1 error-handling consolidation story for entity save/delete screens (now matches CreateTag, CreateCategory, CreateAccount, ModifyAccount, ModifyCategory, ModifyComment).
- Prefixes follow the existing convention: 'Failed to update tag' / 'Failed to delete tag' (mirrors 'Failed to create tag' in CreateTagScreen and the ModifyCategory update/delete prefixes).
- The helper adds a console.error with the prefix on failure (purely additive, invisible to users); showErrorAlert import fully removed from the file. No behavior change on the success path.
- Explicitly out of scope (documented rationale): ModifyCommentScreen load catch, TransactionDetailsScreen delete catch (has extra state resets), and the filter onError one-liners in TransactionsScreen/AllTransactionsScreen/TransactionForm (not try/catch blocks).
- Verified in the browser at 375px (fresh IndexedDB seed): renamed the seeded 'Work' tag to 'Work2' via Save (list updated, navigated back), then reopened and deleted it via the ConfirmationModal (empty state '0 of 50 tags' shown). 0 console errors. test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Refactor | Error prefixes - centralize runWithErrorAlert/useBulkDelete log prefixes
- Introduced an exported typed `ERROR_PREFIXES` const in src/utils/errors.ts (the same module that defines runWithErrorAlert), with all 16 developer-only console.error prefixes: account/category/tag/comment create-update-delete (singular) plus accounts/categories/tags/comments/transactions bulk-delete (plural).
- Migrated every call site from inline string literals to the const: CreateAccountScreen, ModifyAccountScreen, AccountsScreen, CreateCategoryScreen, ModifyCategoryScreen (x3), CategoriesScreen (x2), CreateTagScreen, ModifyTagScreen (x2), TagsScreen, CommentsScreen, AllTransactionsScreen, ModifyCommentScreen (x2). CommentsScreen and TagsScreen gained a new utils/errors import; AllTransactionsScreen/AccountsScreen/ModifyCommentScreen extended their existing named imports.
- These are log-only strings (never surfaced to the user), so they deliberately do NOT use the i18n system. Values are typed via `as const`; strict TS now fails on any typo at a call site.
- Explicitly out of scope: the inline `console.error('Failed to ...:', error)` strings in contexts, DataScreen, photo utils/cleanup and database layer (Scope B), which follow a different pattern; and the i18n user-facing messages that share similar wording.
- No runtime behavior change. test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Refactor | Tabs - extract shared typeTabs helper
- Added a `typeTabs` factory (plus its `TypeTab` type) to src/components/TabBar.tsx that returns the expense/income tab array from the i18n labels, removing the 4 duplicated inline arrays across the codebase.
- Migrated all TabBar consumers: TransactionForm (inline useMemo -> `typeTabs(labels)`, dropping its now-unused TRANSACTION_TYPES import), CategoriesScreen, HomeScreen, and AllTransactionsScreen (which now builds `[{ key: TYPE_FILTERS.all, ... }, ...typeTabs(labels)]`).
- Accessibility improvement: the factory sets a11y labels (a11y_show_expenses / a11y_show_income) on every tab. Home already supplied them; AllTransactions, Categories and TransactionForm previously rendered their tabs without an accessibilityLabel, so they now expose the same labeled buttons.
- Homed in TabBar.tsx rather than constants/types.ts to avoid an i18n <-> constants import cycle. No runtime/visual change; verified in the browser at 375px across all 4 screens (Home, Add Transaction, Categories, All Transactions): tabs render and switch with 0 console errors. test:all green (typecheck + lint + 293 tests, 35 files).

[2026-09-01] Test | Hooks - cover useBulkDelete and useSelectAndSearch
- Added the first hook unit tests under the new tests/hooks/ directory (auto-discovered by vitest include glob), using @testing-library/react-native v14 renderHook/act (async API).
- tests/hooks/useBulkDelete.test.tsx (6 tests): delete modal starts hidden; open/close; confirmBulkDelete calls deleteFn with the exact selected ids then exitSelectMode + afterDelete and closes the modal; when deleteFn rejects, exitSelectMode/afterDelete are NOT invoked (runWithErrorAlert swallows); afterDelete optional; confirm routed through runWithErrorAlert (module-mocked) with the error prefix.
- tests/hooks/useSelectAndSearch.test.tsx (8 tests): default state + hasItems passthrough; toggleItem add/remove; multiple independent ids; toggling select mode on preserves the existing selection; turning select mode off clears the selection; exitSelectMode clears selection and leaves select mode; toggleSearch/closeSearch manage searchActive and reset searchText.
- No prod code changed. test:all green (typecheck + lint + 307 tests across 37 files).

[2026-09-01] Test | Hooks - cover useNameDuplicateCheck
- Added tests/hooks/useNameDuplicateCheck.test.tsx (9 tests) using vi.useFakeTimers + advanceTimersByTimeAsync to drive the 300ms debounce in useDebouncedCallback.
- Covers: initial clean state; handleNameChange sets the local value + enters checking and clears prior error; non-duplicate resolves to no error; duplicate resolves to the duplicateErrorKey; resolves the default English name first and checks it; rejection is treated as no-duplicate (clears error); clearNameError; excludeId is forwarded to existsByName; blank input settles without a check.
- No prod code changed. test:all green.

[2026-09-01] Test | Hooks - cover useTransactionFilters filtering
- Added tests/hooks/useTransactionFilters.test.tsx (15 tests) mocking src/database so the tag-link effect resolves via a controllable getTagsByTransactionIds stub.
- Covers the core filter/sort pipeline: default selected account (first non-total) and isTotal; selecting an activeAccount incl. total; selectAccount + modal open/close; account filter vs all-accounts; type filter (expense/income/all); category filter; period range; tag filter incl. UNTAGGED_ID; search with category context; date desc default sort; handleToggleSort field + direction toggle; handleClearTagFilter; section grouping by date.
- No prod code changed. test:all green.

[2026-09-01] Test | Tabs - cover the typeTabs factory
- Added tests/component/typeTabs.test.ts (3 tests) asserting typeTabs returns exactly two tabs (expense then income), maps labels + accessibility labels from a translations object, and that runtime keys stay 'expense'/'income'.
- Guards the shared TabBar helper shipped earlier. No prod code changed. test:all green (typecheck + lint + 334 tests across 40 files).

[2026-09-02] Refactor | UI - drop redundant showErrorAlert labels and centralize FAB padding
- Dropped the redundant `labels` argument at the 5 remaining `showErrorAlert(labels)` call sites (AllTransactionsScreen, TransactionsScreen, TransactionForm default onError, ModifyCommentScreen, TransactionDetailsScreen). `showErrorAlert` already falls back to `t()` internally, and every site passed `labels = t()`.
- Added src/constants/layout.ts exporting `LIST_BOTTOM_FAB_PADDING: ViewStyle = { paddingBottom: 80 }` (single source for the list bottom clearance behind the FAB) and applied it via spread to the 5 list/scroll styles that previously hardcoded `paddingBottom: 80` (AllTransactionsScreen, TransactionsScreen, CategoriesScreen, AccountsScreen, TagsScreen).
- Removed a now-unused eslint-disable directive in ModifyCommentScreen and an unnecessary `labels` dependency in TransactionDetailsScreen's delete handler (lint side effects of dropping the arg).
- No behavior change. test:all green (typecheck + lint + 334 tests), browser smoke of the 4 FAB screens at 375px with 0 console errors.

[2026-09-02] Feature | Transactions screen - search and multi-select bulk delete
- TransactionsScreen (014) now matches the AllTransactions implementation: top-right `SelectSearchHeader` (selection toggle + search icon) registered via `navigation.setOptions` in a `useLayoutEffect`, both hidden when the screen has 0 transactions via a `headerRightRef`.
- Search: `ScreenSearchBar` toggling below the category section; client-side case-insensitive multi-term (AND) over comment/description, category display name, tag names and account name via `useTransactionFilters({ searchTerm: searchText, categoriesById })`; composes with the account selector and tag filter; "No results found" empty state via `emptyStateProps`.
- Select: `useSelectAndSearch` + `useBulkDelete`; transaction rows toggle selection instead of navigating (`selectMode`/`selected` on `TransactionRow`); `SelectionActionBar` (Cancel / `Delete (N)`) swaps the FAB; single `ConfirmationModal`; `transactionRepository.deleteMany` cleans photos + junction rows, then reloads via `setData` + AppContext `refresh`.
- FAB restored on this screen (spec §5) and navigates to AddTransaction with the route `type`.
- Updated spec/features/014-transactions-screen-from-home/1-spec.md (objective, two new sections "Transaction search" + "Multi-select bulk delete", NFR layout string, 12 new acceptance criteria flipped [x]) and spec/constitution/3-roadmap.md (new entry `## 2.1 transactions screen search and select`, Status: completed.).
- Verified in the browser at 375px: created Groceries "coffee" 10,00 and "bread" 5,00 plus Transport "bus" 3,00; drilled Home -> Groceries -> Transactions; search "coffee" narrowed to 1 row (total updated to -10,00), search "coffee xyz" showed "No results found" (total +0,00), close search restored both rows; Select mode -> checkboxes on both -> Delete (2) -> "Delete 2 transactions?" confirm -> both removed, total +0,00, empty state "No transactions", FAB restored, header Select/Search hidden at 0 rows. 0 console errors. test:all green (typecheck + lint + 334 tests, 40 files).

[2026-09-02] Feature | Transactions screen - show active period in header
- The Transactions screen (014) filters data by category AND period (day/week/month/year/custom) but only surfaced the category; added a Row 3 period indicator sub-line in the category header so the user always sees the active period and understands why an out-of-period transaction doesn't appear.
- New `periodLabel` useMemo in TransactionsScreen builds `<period label> · <date/range>` from the route params (`period`, `startDate`, `endDate`): Day -> `formatDateLong` (e.g. "Day · September 2, 2026"); Week -> start–end range via `formatDateLong`; Month -> localized month + year via `getMonthName` (e.g. "Month · September 2026"); Year -> the year; Custom -> start–end range via `formatDateLong`. Period labels reuse existing `period_*` i18n keys; dates are localized per active language (`config.language`). Parses route dates with `parseDbDate`.
- Added the `categoryPeriod` style (secondary color, fs(13), centered under the total). No new i18n keys, no icons, no period-changing interaction (purely informational).
- Updated spec/features/014-transactions-screen-from-home/1-spec.md (category section Row 3 with per-period formats, new acceptance criterion) and spec/constitution/3-roadmap.md (2.1 entry extended with the period indicator note).
- Browser-verified (Playwright, 375px): Transactions header shows the period line correctly for Day ("Day · September 2, 2026"), Month ("Month · September 2026") and Custom range ("Period · January 1, 2026 – September 2, 2026"), localized; 0 console errors. test:all green (typecheck + lint + 334 tests, 40 files). 014 criteria flipped [x].

[2026-09-02] Feature | Home period picker - explain the "All" range
- The custom period picker (PeriodPicker, used by Home's "Period" tab) had an "All" checkbox that means "the whole current year so far" (Jan 1 of the current year `MIN_DATE` to today), but the range text above the picker only showed the literal "All" label with no dates, leaving the user unsure what period that covers.
- Changed PeriodPicker's `rangeText` so that when `allTime` (All) is checked it shows the resolved range explicitly: `All (from 1 Jan to 2 Sep 2026)`, e.g. `"${labels.cal_all} (${labels.cal_from} ${MIN_DATE.getDate()} ${shortMonths[MIN_DATE.getMonth()]} ${labels.cal_to} ${today.getDate()} ${shortMonths[today.getMonth()]} ${today.getFullYear()})"`. Reuses the existing localized `cal_all`/`cal_from`/`cal_to`/`months_short` keys; no new i18n keys, no new computation (MIN_DATE + today already in scope).
- The non-All custom-range text is unchanged and still shows `from 1 Jan to 2 Sep 2026`.
- Updated spec/features/001-home-screen/1-spec.md (period picker bullet + new acceptance criterion) and spec/constitution/3-roadmap.md (001 entry note).
- Browser-verified (Playwright, 375px): checking "All" shows `All (from 1 Jan to 2 Sep 2026)` and hides the day grid; unchecking returns to `from 1 Jan to 2 Sep 2026` with the "Select start date" grid. 0 console errors. test:all green (typecheck + lint + 334 tests, 40 files). 001 criteria flipped [x].

[2026-09-02] Refactor | Unify the two transaction list screens
- `AllTransactionsScreen.tsx` and `TransactionsScreen.tsx` shared ~60% duplicated logic: the `useSelectAndSearch` + `useLayoutEffect` header wiring, the `useBulkDelete` wiring with the identical afterDelete reload body, the `useTransactionFilters` invocation, and the identical `handleTransactionPress`/`keyExtractor` callbacks.
- New shared hook `src/hooks/useTransactionListScreen.tsx` now owns the common plumbing: `useTransactionFilters`, `useBulkDelete` (with the shared afterDelete that reloads via `loadTransactions` → `setTransactions` → `onAfterDelete`), plus `handleTransactionPress` and `keyExtractor`. Both screens now pass their screen-specific pieces (load function, filter options, delete fn, refresh callback) into the hook.
- Both screens moved off the raw `useSelectAndSearch` + `useLayoutEffect` header wiring onto the shared `useSelectableScreen` hook, making them consistent with `CategoriesScreen`/`AccountsScreen`/`TagsScreen`/`CommentsScreen`. Header visibility (`showHeader`) is now driven by the loaded transaction count (`allTransactions.length > 0`), matching the pre-existing "hide Select/Search when there are no transactions" criterion.
- Screen-specific parts stay in the screens: category banner + route-filtered loading + `TabBar`/category-filter/period tabs + global `selectAccount` side-effect in the account modal. Component-dependent render helpers (`renderItem`/`renderSectionHeader`) also stay in the screens — the project's lint `boundaries/dependencies` rule forbids hooks from importing components, so these live with their component imports.
- Exported `UseTransactionFiltersOptions` from `useTransactionFilters.ts` so the new hook can type its `filters` input.
- Behavior is unchanged; no spec criteria changed. Added `tests/hooks/useTransactionListScreen.test.tsx` (6 cases: filters/bulk-delete modal state, modal open/close, confirmBulkDelete → deleteFn/reload/setTransactions/onAfterDelete, navigation vs selection in handleTransactionPress, keyExtractor).
- test:all green (typecheck + lint + 340 tests, 41 files). Browser-verified (Playwright, 375px): AllTransactionsTabBar/selection-mode checkbox/bulk-delete ConfirmationModal/search toggle/empty state/restore, and Transactions category banner + period indicator + selection-mode all render correctly after the refactor; 0 console errors.

[2026-09-02] Style | Center the category grids in the "Select categories" filter modal
- The `CategoryFilterModal` (opened from All Transactions → "All categories") rendered its category grids left-aligned, unlike the already-centered grids used in the category-picking screens (`CategoryGrid` has `justifyContent: 'center'`).
- Added `justifyContent: 'center'` to the `grid` style in `CategoryFilterModal.tsx` so the Expenses and Income grids in the "Select categories" modal are centered, matching the previous grid-centering work.
- Browser-verified (Playwright, 375px): both the Expenses (21 items) and Income (10 items) grids in the modal report `justify-content: center`. test:all green (typecheck + lint + 340 tests, 41 files). 0 console errors.

[2026-09-03] Refactor | Tier-2 cleanup: unify existsByName, drop redundant cascade cleanup, remove dead flag, fix double-cast
- `existsByName` signature now uniform across account/category/tag as `(userId, name, excludeId?)`, and account/category now filter by `user_id` (previously they matched by name without user scoping). All six screen call sites (`CreateAccount/CreateCategory/ModifyAccount/ModifyCategory/CreateTag/ModifyTag`) bind `USER_ID`; the `useNameDuplicateCheck` hook passes the name straight through (screens own the user binding), so no hook change was needed. Updated `contractTypes` + account/category `existsByName` contract tests to pass `USER`.
- `transactionRepo.deleteMany` no longer explicitly deletes `transaction_tags` rows (writes.ts) — the junction relies on `REFERENCES transactions(id) ON DELETE CASCADE` (defined in migration `001_initial`, with `PRAGMA foreign_keys = ON` on both native and sql.js web engines), matching the single `delete()` path.
- `getCategoryUsageCounts` now wraps `COUNT(...)` in `COALESCE(..., 0)` (reads.ts), making Drizzle infer `count: number` and removing the `as unknown as CategoryUsageCount[]` double-cast in favor of a plain cast.
- Removed the never-read `drawerMenu` flag from the `ScreenDef` type and its 6 screen entries in `AppNavigator.tsx`; drawer/hamburger-vs-back behavior is driven by navigation state, not this flag.
- photoCleanup (item 6) left unchanged by design: DB delete must succeed even if a photo file fails to remove, so failures stay log-only (`console.error`).
- No spec criteria changed (refactor only). test:all green (typecheck + lint + 340 tests, 41 files).

[2026-09-03] Tests | Tier-3 coverage pass 1: 9 hooks + first 2 screen smoke tests
- New helper `tests/component/helpers/appStub.ts`: per-file AppContext mock (`useApp`/`AppProvider`) with a `vi.mock` factory plus `buildAppMock`, `getAppStub`, `setAppData`, `setAppState`, `resetAppStub` and re-exported repository types. Used via `vi.mock('../../src/context/AppContext', () => ({ useApp: () => buildAppMock(), AppProvider: ... }))`; the lazy `useApp` closure keeps the hoisted mock free of top-level module references. (Not added to global setupFiles; imported per test file, as chosen.)
- New leaf-hook suites: `useFontSize` (size factors 0.85/1.0/1.15 via configStub), `useDebouncedCallback` (fake-timer debounce + clear-on-unmount), `useBalanceVisibility` (toggle), `useSearchFilter` (blank passthrough, multi-term, keep predicate, recompute on change), `useColorSelection` (quick vs custom + setters), `useDeferredRefresh` (rAF resolution, error-log path, latest-fn-ref).
- New navigation/hook suites: `usePeriodNavigation` (appStub changePeriod / custom opens calendar / range clamped to day boundaries), `useFocusLoad` (loader success, areEqual replace-vs-keep, error-log path, setData), `usePhotos` (image-picker + file-system mocked; permission/cancel/copy/error/remove paths).
- New screen smoke tests `tests/screens/TransactionsScreen` and `AllTransactionsScreen` (mock `@react-navigation/native` + `../database` + appStub; assert account trigger, empty state, row rendering, repository list load). `useTransactionForm` deferred (heaviest, per plan).
- Verification: `test:all` green — typecheck + lint + 52 files / 389 tests (was 41 / 340). No source code or spec criteria changed (tests only).
[2026-09-03] Tests | Tier-3 completion: useTransactionForm hook suite
- New `tests/hooks/useTransactionForm.test.tsx` (14 tests): closes the last in-scope Tier-3 coverage gap. Mocks `../../src/database` (`getTagsByTransactionId`, `getCategoryUsageCounts`, `tagRepository.create`), `@react-navigation/native` (async factory with `React.useEffect` for `useFocusEffect`), appStub, `expo-image-picker` and `expo-file-system` (the latter two required because the hook pulls in `usePhotos`). Builds a typed `UseTransactionFormProps` locally (the hook does not export its props type).
- Covers: canSubmit gating (amount + account), initial amount parse, type/account/date/category setters, tag toggle, `handleCreateTag` success/duplicate/error paths (with refreshTags), `handleSubmit` draft shape + goBack + refresh, guarded submit on invalid state, tag preload via `transactionId`, and category-usage ordering of `visibleCategories`.
- Verification: `test:all` green - typecheck + lint + 53 files / 403 tests (was 52 / 389). No source code or spec criteria changed (tests only). Tier-3 coverage pass 1 is now complete.
[2026-09-03] ~ | FinlyApp/src/i18n/de.ts
- Tier-4 item 9: reformatted `de.ts` to match the section-comment style of `en.ts`/`fr.ts`/`it.ts`/`pt.ts` by inserting the same 33 `// Section` header comments (Generic, Settings, Tabs, Category filter, Periods, Calendar modal, Calendar picker display, Day/month abbreviations, Home, Account modal, Add/Modify/Create category, Categories, Accounts, Transactions, Navigation, Day letters, Currencies, Languages, Accessibility, Calculator, Transaction details, Modify transaction, Tags, Comments, Home tag filter, Color grid, Accessibility labels). No translation values changed.

[2026-09-03] ~ | FinlyApp/src/screens/settings/DataScreen.tsx + FinlyApp/tests/screens/DataScreen.test.tsx
- Tier-4 item 10: extracted a local `ConfirmWithTextModal` helper in `DataScreen.tsx` that wraps `ConfirmationModal` with the shared "type DELETE to confirm" `TextInput` + `confirmDisabled` gating, replacing the two near-identical `deleteAllModal2` / `factoryResetModal2` blocks (~30 duplicated JSX lines). Removed the now-unused `canDeleteAll`/`canFactoryReset` locals and parent `useFontSize`.
- Added `tests/screens/DataScreen.test.tsx` smoke test (3 tests): renders the five data actions, confirms "delete all transactions" (calls `deleteAllTransactions` + `resetAll`), and verifies the "delete all data" two-step flow requires typing DELETE before the confirm is enabled (uses `userEvent.press` + awaited `fireEvent.changeText`, since RNTL 14 returns promises). Mocks `../../src/database`, `../../src/database/database`, `../../utils/backupIO`, appStub and `expo-file-system`.
- Verification: `test:all` green - typecheck + lint + 54 files / 406 tests (was 53 / 403).

[2026-09-03] Refactor | Tier-2 repo parity: category/tag getById + drop redundant junction delete
- Added `getById(id)` to `categoryRepo` and `tagRepo` (mirroring `accountRepo` and `transactionRepo`), each returning the parsed entity or `null` via `parseRowOrNull`. `ContractCategoryRepo` / `ContractTagRepo` in `tests/database/contractTypes.ts` now declare `getById` for interface parity, so the contract suite runs it against the native sqlite backend.
- Added contract coverage: `tests/database/contractSuite.ts` now verifies `category.getById` (read-back + null case) and `tag.getById` (read-back + null case).
- `transactionRepo.deleteAllTransactions` no longer explicitly deletes `transaction_tags` rows - the junction relies on `REFERENCES transactions(id) ON DELETE CASCADE` (migration `001_initial`, with `PRAGMA foreign_keys = ON`), matching the already-normalized `delete`/`deleteMany` paths. The existing contract test "deleteAllTransactions clears transactions and links but keeps accounts and tags" still passes, confirming the cascade clears the links.
- AccountsScreen/CategoriesScreen `useBulkDelete` unification intentionally dropped: both screens have richer delete flows (accounts: guard + config sanitization; categories: in-use check + transfer resolution) that `useBulkDelete`'s simple `deleteFn` contract cannot express, so keeping their explicit state is the correct design.
- No spec criteria changed (refactor only). test:all green - typecheck + lint + 54 files / 408 tests (was 54 / 406).

[2026-09-04] Tests | Tier-3 screen smoke tests (Option B, Phase 1): lists, home, details and settings
- Added 9 screen smoke suites in `tests/screens/`: `TagsScreen`, `CommentsScreen`, `AccountsScreen`, `TransactionDetailsScreen`, `HomeScreen` (lists/home/details), and `SettingsScreen`, `AppearanceScreen`, `PersonalizationScreen`, `RegionalScreen` (settings). Each is a render/basic-state smoke plus one core interaction that is testable without the navigator header:
  - Tags: row `navigate('ModifyTag', { tagId })`; Comments: row `navigate('ModifyComment', { comment })`; Accounts: row `navigate('ModifyAccount', { accountId })`.
  - TransactionDetails: delete flow through the `ConfirmationModal` (async `userEvent.press` + `findByRole('button', { name: 'Yes' })`, asserts `transactionRepository.delete(id)` + `navigation.goBack`); mocks `expo-file-system` for `photoUtils`, and `react-native-svg` (inline mock) is not needed here.
  - Home: fab opens `AddTransaction`; mocks `transactionRepository.breakdownByCategoriesAndTags` and `react-native-svg` (DonutChart uses the default `Svg` export, so the inline mock returns both `default` and named `Svg`/`G`/`Circle`/`Path` stubs, kept fully inside the `vi.mock` factory to avoid the hoisted-factory TDZ).
  - Settings: rows render + open `SettingsAppearance`; Appearance selects 'Light' -> `updateConfig({ theme: 'light' })` via `SelectorInline`; Personalization toggles 'Hide account balances' -> `updateConfig({ hideBalances: true })` (ToggleRow); Regional is render-only (language/currency/format options; its pickers open modals, so left as a smoke render; labels like 'LANGUAGE' and 'Default account' appear twice - section header + row label - so those asserts use `getAllByText`).
- Select-mode / bulk-delete flows are deliberately not exercised through the header button: the select-mode entry lives in the navigator `headerRight` (set via `useSelectableScreen` -> `navigation.setOptions`), which the screen-only `@react-navigation/native` mock does not render (the existing `TransactionsScreen`/`AllTransactionsScreen` suites also render-only). Bulk-delete logic itself remains covered by the `useBulkDelete`/`useSelectAndSearch` hook suites.
- Fixed a latent hang in the shared `tests/component/helpers/appStub.ts`: `buildAppMock()` returned a fresh `activeCategories: []` on every call, so any screen with an effect depending on `activeCategories` (HomeScreen's tag-breakdown loader) re-ran the effect forever -> infinite render loop that hung the whole vitest run. `activeCategories`, `activeTagIds`, `filteredTransactions` and `tagsByTransaction` are now stable module-level empty references, preserving identity across renders.
- Verification: `test:all` green - typecheck + lint + 63 files / 430 tests (was 54 / 408). Phase 2 (account/category/tag + transaction create/modify forms, needs `reanimated-color-picker`, `expo-image-picker`/`expo-file-system` mocks) still pending by plan.

[2026-09-04] Tests | Tier-3 screen smoke tests (Option B, Phase 2): account/category/tag + transaction create/modify forms
- Added 8 screen smoke suites in `tests/screens/`: `CreateTagScreen`, `ModifyTagScreen`, `CreateAccountScreen`, `ModifyAccountScreen`, `CreateCategoryScreen`, `ModifyCategoryScreen`, `AddTransactionScreen`, `ModifyTransactionScreen`. Each is a render/basic-state smoke plus one core interaction, mirroring Phase 1 patterns (nav mock with mutable `routeParams` for `useRoute`, `vi.mock('../../src/database')`, appStub + configStub, `useFocusLoad` via `React.useEffect`).
- Debounced-duplicate-check handling: `useNameDuplicateCheck` keeps `checkingName` true until the 300 ms debounce fires and `existsByName` resolves, so Create/Save stay disabled in between. Tests use `vi.useFakeTimers()` + `await fireEvent.changeText` (the async handler must be awaited so the state update flushes) + `await act(() => vi.advanceTimersByTimeAsync(300))` to resolve the check, then assert the button becomes enabled before pressing.
  - CreateTag: type name -> debounce resolves -> press Create -> `tagRepository.create({ user_id: USER_ID, name })` + `goBack`; also verifies Create is disabled before any name and right after typing (checking).
  - ModifyTag: preloads the tag name into the field (`getByDisplayValue`); core interaction is the delete flow via `ConfirmationModal` (async `userEvent.press` + `findByRole('button', { name: 'Delete' })` -> `tagRepository.delete(id)` + `goBack`).
- Color forms use a shared `reanimated-color-picker` mock (redirect-imports: `ColorPicker` renders its `children`, `Panel1`/`HueSlider`/`OpacitySlider`/`Preview` render null), fully inline in the `vi.mock` factory since `AccountForm`/`IconColorSection`/`ColorPickerModal` pull the lib in.
  - CreateAccount / CreateCategory: core interaction is typing a name -> the icon+color hint appears ('Select an icon and a color', `create_account_error_icon_color` / `create_cat_hint_icon_color`) and Create/Add stays disabled until an icon AND color are chosen (no icon/color grid driving needed).
  - ModifyAccount: preloads via `useFocusLoad(accountRepository.getById)` + `useEffect` (name/icon/color/initial balance); mocks `sanitizeDefaultAccounts` (delete path); core interaction is edit name -> debounce -> Save -> `accountRepository.update(id, { name, ... })` + `goBack`. `is_total: 0` keeps the name editable and Save enabled.
  - ModifyCategory: category resolved from appStub `categories`; mocks `categoryRepository.existsByName/update` and `transactionRepository.list`; core interaction is edit name -> debounce -> Save -> `categoryRepository.update(id, { name, icon, color })` + `goBack`. Delete/transfer-modal modal flows are left out of scope (guard logic), matching the plan.
- Transaction forms reuse the `useTransactionForm.test.tsx` mock set (`expo-image-picker`, `expo-file-system` with a `File` class + `mockFsFile`, `transactionRepository.getTagsByTransactionId/getCategoryUsageCounts/searchComments/createWithTags|updateWithTags`, `tagRepository.create`) plus a stubbed `requestAnimationFrame` and appStub accounts/categories/categoriesById/tags. `CategoryTile`/`IconBadge` need no svg mock (Ionicons, already aliased).
  - AddTransaction: renders the full TransactionForm; asserts the initial hint 'Select a category and enter an amount' (`add_hint_category_amount`) and that submit ('Add') is disabled until a category + positive amount are chosen.
  - ModifyTransaction: preloads via `useFocusLoad(transactionRepository.getById)`; asserts the preloaded form enables Save and that `getTagsByTransactionId(transactionId)` is called.
- Minimal-arg mock declarations (e.g. `vi.fn(async (_filter: unknown) => ...)`) keep typecheck green (a zero-arg fn called with an argument is a TS2554 in the include-set).
- Verification: `test:all` green - typecheck + lint + 71 files / 446 tests (was 63 files / 430 tests). Phase 3 (remaining screens: Categories/AddCategory/CategoryFilter/Data screens etc.) not yet scoped by plan.

[2026-09-04] Refactor | ConfirmationModal dedup (Option C, Feature 1): extract useDeleteConfirmation hook + BulkDeleteConfirmationModal
- New `src/hooks/useDeleteConfirmation.ts`: single-item delete confirmation hook that standardizes the previously-inconsistent modal-closing behavior across the four Modify screens. It returns `{ visible, open, close, confirm }`; `confirm()` closes the modal first, then runs the delete through `runWithErrorAlert` (error prefix + generic alert), then runs `onSuccess` only if the delete succeeded. Modeled exactly on `useBulkDelete` (same error-wrapping + prefix pattern).
- Refactored to the hook (each passes its repo delete as `deleteFn` and the navigate-back/refresh as `onSuccess`):
  - ModifyTagScreen: `deleteFn` = `tagRepository.delete(id)`, `onSuccess` = goBack + deferredRefreshTags. Replaces the inline `onConfirm` wrapper that closed the modal then called `handleDelete`.
  - ModifyCommentScreen: `deleteFn` = `transactionRepository.deleteComment(comment)`, `onSuccess` = goBack. Replaces `handleDelete` (which closed the modal first then ran the delete).
  - ModifyAccountScreen: `deleteFn` = `accountRepository.delete(id)` + `sanitizeDefaultAccounts`/`updateConfig` cleanup, `onSuccess` = goBack + deferredRefreshAccounts. Replaces `handleDeleteConfirm` (which had relied on goBack-unmount to close the modal).
  - TransactionDetailsScreen: `deleteFn` = photo cleanup (`deletePhotoFile` per parsed photo) + `transactionRepository.delete(id)`, `onSuccess` = goBack + deferredRefresh. Replaces the bespoke `handleDelete` with its own try/catch + `deleting` re-entry guard; the modal now closes first so the guard is redundant, and error reporting is unified through `runWithErrorAlert` with `ERROR_PREFIXES.transactionsDelete`. Drops the now-unused `showErrorAlert` import/state.
- New `src/components/BulkDeleteConfirmationModal.tsx`: thin wrapper over `ConfirmationModal` for the identical bulk-delete JSX that four list screens were repeating. Refactored AllTransactionsScreen, TransactionsScreen, CommentsScreen and TagsScreen to use it (same props; no behavior change) with the `useBulkDelete` `{ deleteModalVisible, confirmBulkDelete, closeDeleteModal }` values.
- Deliberately out of scope (documented): the 6 DataScreen usages (step-1/step-2, type-DELETE text confirm, import confirm), the CategoriesScreen/ModifyCategoryScreen `move`/`onMove` + guard-message variants, and AccountsScreen/CategoriesScreen bulk deletes gated behind pre-checks — these stay bespoke.
- Tests: new `tests/hooks/useDeleteConfirmation.test.tsx` (6 tests mirroring `useBulkDelete.test.tsx`: starts hidden, open/close, confirm closes + deletes + onSuccess on success, no onSuccess on reject, routed through runWithErrorAlert, skips onSuccess when absent). Existing ModifyTag/ModifyComment/ModifyAccount/TransactionDetails + list-screen + `useBulkDelete`/`useSelectAndSearch` suites still pass unchanged.
- Verification: `test:all` green - typecheck + lint + 72 files / 452 tests (was 71 files / 446 tests).

[2026-09-04] Refactor | Tier-5 codebase cleanup audit (Option D, Feature 1): dead exports + shared helpers
- Removed 10 dead exports (no public API change); each symbol stays local to its module: `parseRow` (`database/validate.ts`), `BackupSnapshot` (`database/backup.ts`), `ProxyMethod` + `DrizzleRunResult` (`database/drizzle/proxy.ts`), `DrizzleDb` (`database/drizzle/engine.ts`), `TransactionFilters` + `CategoryTagBreakdown` + `CategoryUsageCount` (`database/repositories/transactionRepo.reads.ts`), `TypeTab` (`components/TabBar.tsx`), `UseTransactionListScreenOptions` (`hooks/useTransactionListScreen.tsx`).
- New `src/database/repositories/repoHelpers.ts` with one canonical `existsByName(table, columns, userId, name, excludeId?)`; `accountRepo`/`categoryRepo`/`tagRepo` delegate to it and drop their triplicated LOWER(name) duplicate-check queries (now-unused `ne`/`SQL` imports trimmed). SKIPPED + documented: a shared `patchUpdate` was not worth it - the three `update` scaffolds copy different per-entity fields, so a generic would add indirection without real dedup.
- New `formatAmount(amount, config)` (`utils/formatters.ts`, uses `Pick<Config, 'currency' | 'decimalSeparator'>`); the 9 `formatCurrency(x, config.currency, config.decimalSeparator)` call sites (AccountModal, BarChart, CategoryList, DonutChart, HomeHeader x2, TransactionGroup, AccountsScreen, TransactionDetailsScreen) now call it.
- New private `countByGroup(column, ids)` in `transactionRepo.reads.ts`; `countByCategoryIds` / `countByCategoryIdsMap` / `countByAccountIdsMap` collapsed onto it without changing public names, signatures or results (single COUNT(*) of a filtered set equals the grouped counts summed).
- Hoisted the exactly-matching text style variants into `components/componentStyles.ts`: `LIMIT_TEXT_STYLE` (used by AddCategoryScreen + CategoriesScreen) and `COUNTER_STYLE` (used by TagsScreen + CommentsScreen). Kept local where the style genuinely differs: TagsScreen `limitText` lives inside an absolute `limitWrap` and omits margin/padding; CategoriesScreen `counter` has its own 8/12 padding.
- New `src/hooks/useResetOnOpen.ts` (`useResetOnOpen(visible, reset)` where callers memoize `reset` via `useCallback`, preserving each effect's original dependency semantics exactly). Applied to the 5 modals with the open-time reset pattern: AccountModal, OptionPickerModal, ColorPickerModal, CategoryFilterModal, CalendarModal.
- SKIPPED + documented (would break behavior-preserving rule): routing the three active-flag async effects through `useFocusLoad`. HomeScreen refetches on filter-dep changes (not focus) with a conditional early-return; ModifyCommentScreen runs on mount/prop-change and surfaces errors via `showErrorAlert` (useFocusLoad logs silently); CommentsScreen needs a programmatic reload after bulk delete, which `useFocusLoad` does not expose.
- Cleanup-audit result recorded: nothing to do on i18n (all 409 `en.ts` keys are used, es/ca/fr/de/pt/it parity exact, no missing-key usages). ESLint config intentionally has no import/order rule - import placement stays free.
- Tests: new `tests/hooks/useResetOnOpen.test.tsx` (4 tests: reset on open, no reset while hidden, re-run when the callback changes while visible, no re-run on a no-op rerender) + 3 new `formatAmount` cases in `tests/utils/formatters.test.ts`.
- Verification: `test:all` green - typecheck + lint + 74 files / 464 tests (was 73 files / 457 tests).

[2026-09-06] Upgrade | Expo SDK 54 -> 57 (Expo Go SDK 57 compatibility)
- package.json: expo ^57.0.20 (was ^54), react-native 0.86.3, react 19.2.3, react-dom 19.2.3, react-native-web ~0.21.0. Peer ecosystem aligned to SDK 57 via `npx expo install`: @react-native-community/datetimepicker 9.1.0, react-native-gesture-handler ~2.32.0, reanimated 4.5.1 + react-native-worklets 0.10.1, react-native-screens ~4.26.0, react-native-safe-area-context ~5.7.0, react-native-svg 15.15.4, @expo/vector-icons ^15.0.2, and the expo-* modules at ~57.x. New direct dep expo-splash-screen ~57.0.8 (SDK 57 splash handling). devDeps: eslint-config-expo ~57.0.2, typescript ~6.0.3, @types/react ~19.2.4, @react-native/babel-preset ^0.86.3 (must track react-native, or vitest-native falls back to its mock engine and host nodes change). Removed stale direct deps hermes-compiler ^0.15.1 and @react-native/babel-preset ^0.81.5. `npx expo install --check` reports "Dependencies are up to date"; `expo-doctor@latest` -> 21/21 checks passed.
- FinlyApp/.npmrc (new): `legacy-peer-deps=true`, fixing the npm install ERESOLVE conflicts of the SDK 57 tree on npm 12 / Node 24. package.json gained `allowScripts: { "unrs-resolver": true }` and the user-global `~/.npmrc` reverted to `ignore-scripts=false` only: npm/npx propagate any `allow-scripts` env value into child processes and throw EALLOWSCRIPTS even for allow-listed packages, so the object form (read directly, never env-propagated) is the working fix — both `npm install` and `npx expo install --fix` now succeed.
- app.json: removed the top-level `splash` field (gone from the SDK 57 app schema) and moved splash config into the `expo-splash-screen` plugin: `["expo-splash-screen", { "image": "./assets/splash-icon.png", "resizeMode": "contain", "backgroundColor": "#0F172A" }]`.
- Deleted the stale `android/` directory (SDK 54-era prebuild artifact, gitignored) so the next `expo prebuild` regenerates it from the SDK 57 template.
- src/components/calendars/DayPicker.tsx: replaced `StyleSheet.absoluteFillObject` (removed from RN 0.86 styles types) with an explicit absolute-fill style (typecheck fix).
- eslint.config.js: set to "off" the four React-Compiler-era `react-hooks` rules eslint-config-expo 57 enables (`refs`, `set-state-in-effect`, `immutability`, `preserve-manual-memoization`), since the project does not enable the React Compiler; all other rules stay active (lint green again).
- 11 component test files (EmptyState, ErrorBoundary, Fab, TransactionGroup, IconBadge, AmountInput, SortToggle, PeriodTabs, RadioButton, SearchBar, TabBar): upgraded their local `flattenStyle` to the recursive walk-and-flatten helper that CategoryGrid already had — RN 0.86's real test-renderer returns styles as nested arrays, which the non-recursive flattener missed.
- tests/screens/DataScreen.test.tsx: mocked `expo-sharing` and `expo-document-picker` (native modules) so the suite no longer loads real `expo-modules-core`. That package is a transitive dep of expo@57 whose `main` ships as TypeScript (`src/index.ts`); vitest-native's Node loader cannot strip TS under node_modules, which crashed the DataScreen suite (Cannot find package / named-export interop). A `transform` + alias experiment on `vitest.config.mts` / `tests/mocks/expo-modules-core.ts` was tried and reverted in favor of the module mocks. expo-modules-core must NOT be a direct dependency (expo-doctor flags it).
- Verification: `test:all` green - typecheck + lint + 74 files / 464 tests (DataScreen's 3 tests run again). Web smoke via `npx expo start --web`: app boots; drawer, Home (Total -3,00 euro, Income 0,00 / Expenses 3,00, Transport 100% breakdown) and the AllTransactions list (tabs, sort, period selector, seeded "bus / -3,00 euro" row) all render with 0 console errors — only a benign RN 0.86 `props.pointerEvents` deprecation warning. Target remains Expo Go (SDK 57) on the user's devices.

[2026-09-06] Refactor | silence RN 0.86 InteractionManager deprecation in dev (third-party drawer-layout)
- New `src/utils/devWarningSuppressions.ts`: `LogBox.ignoreLogs(['InteractionManager has been deprecated'])`, imported first in `index.ts` (before `./App`) so it registers before `@react-navigation/drawer` → `react-native-drawer-layout` module evaluation touches the deprecated `InteractionManager` getter. The warning is dev-only (LogBox), runtime unaffected, and upstream's `try/catch` in drawer-layout 4.2.10 only covers future RN removal, not the 0.86 deprecation warn.
- Verification: `test:all` green - typecheck + lint + 74 files / 464 tests.

[2026-09-06] Fix | release-readiness phase A: photo/DB delete ordering, ErrorBoundary + backup i18n, a11y, misc
- Photo-vs-DB delete ordering (data-loss fix): `src/database/photoCleanup.ts` API reshaped into `collectTransactionPhotos(column, ...values)`, `collectAllTransactionPhotos()` and best-effort `deletePhotoUris(uris)` (per-file try/catch — an unlink failure no longer aborts sibling files). All delete flows now capture photo URIs first, delete DB rows inside `withTransaction`, and clean files only after the commit: `transactionRepo.writes` `delete`/`deleteMany`/`deleteAllTransactions`, `accountRepo` `delete`/`deleteMany`, `categoryRepo` `delete`/`deleteMany`/`bulkDeleteWithTargets`. Previously files were removed before the DB delete, losing photos if the row delete failed; critical-path deletes never block on photo bookkeeping (collect is best-effort and returns `[]` on DB read failure).
  - Tests: new `tests/database/photoCleanup.test.ts` (5 tests) and `tests/database/transactionWrites.test.ts` (5 tests, call-order regression incl. "no photo cleanup when the DB transaction fails" and "no bookkeeping for empty deleteMany"). `sqliteContract.test.ts` photoCleanup mock updated to the new API.
- ErrorBoundary i18n: the three hardcoded English strings (title/message/retry) now come from `t()` via new keys `error_boundary_title`/`error_boundary_message`/`error_boundary_retry` in all 7 languages (en/es/ca/fr/de/pt/it). English values unchanged, so the `ErrorBoundary.test.tsx` suite passes as-is.
- Backup error i18n: `BackupValidationError` now carries a typed `code` (`invalid_json` | `invalid_format` | `newer_version`) while keeping its diagnostic English message; `src/screens/settings/DataScreen.tsx` maps the codes to translated alerts and shows a distinct newer-version alert (`settings_import_newer_title`/`settings_import_newer_message`, all 7 languages) instead of the misleading generic invalid-backup message. `tests/database/backup.test.ts` now asserts the three codes.
- a11y: `SelectSearchHeader` search icon is now a real button (`accessibilityRole="button"` + label from new `a11y_search` key, 7 languages); `CommentInput` suggestion rows get `role="button"` + `accessibilityLabel` + `onAccessibilityTap` (responder press handling preserved verbatim so the existing 9-test suite passes unchanged).
- `componentStyles.ts`: raw `Platform.OS === 'web'` replaced with the centralized `isWeb` — no raw `Platform.OS` gates remain in `src/` outside `utils/platform.ts`.
- docs: AGENTS.md I18N + project-structure lines now list all 7 languages (were en/es/ca).
- Verification: `test:all` green - typecheck + lint + 76 files / 474 tests (was 74 files / 464 tests).

[2026-09-06] Refactor | phase B1: shared ModalFooter (row/single/stacked) consumed by all 5 modals + ACTION_BUTTON_HEIGHT
- `src/constants/types.ts`: new `FOOTER_LAYOUTS` (`row`/`single`/`stacked`, `as const`) + `FooterLayout` type, following the existing `as const` string-enum convention (CALC_KEYS, SORT_BY, ...). No magic layout strings at call sites.
- `src/components/componentStyles.ts`: new `ACTION_BUTTON_HEIGHT = 56` (shared footer-button height constant).
- `src/components/ModalFooter.tsx` extended (defaults keep current Account/OptionPicker output): optional `cancelLabel`/`onCancel`, `layout` (`row`/`single`/`stacked`), `borderTop` (themed hairline + 16 top padding), `verticalPadding`, `minHeight`, `textSize`, `disabledBg`, `disabledTextColor`, `horizontalInset`, `containerPaddingBottom`, and `moveLabel`/`onMove` for the stacked variant. Stacked confirm now also gets `accessibilityRole="button"`/`accessibilityLabel` (they were missing inline).
- Consumers now use it and their inline footers are gone: `ColorPickerModal` (row + borderTop), `CalculatorModal` (row + borderTop + fs16 + disabled `c.border` + horizontal inset 16 + bottom padding), `CategoryTransferModal`/`BulkCategoryTransferModal` (row + minHeight 44 + `disabledBg c.textSecondary`/WHITE, replacing the local `PrimaryButton` confirm), `ConfirmationModal` (layout chosen from `hasMove`/`cancelLabel`; absolute wrapper + scroll clearance preserved and now sized from `ACTION_BUTTON_HEIGHT`).
- Micro-unifications (accepted): transfer-modals confirm text fs 15→14; Calculator hairline top padding 16 vs 12. Everything else (colors, radii, disabled/destructive states, 56px stacked buttons) preserved.
- `Fab`/`TagsScreen` `56`s left untouched (different semantics: FAB geometry / list clearance).
- Verification: `test:all` green - typecheck + lint + 76 files / 474 tests (unchanged).


[2026-09-06] Tests | Phase C test expansion: utils, hooks, contexts, screens and components
- New util suites in tests/utils/ (7): badgeShape (shape resolution/color lookup from BADGE_SHAPES), tagFilter (tags-by-query filtering), language (Language checks/isSpanish/isEnglish/isCatalan/isLanguage), platform (isWeb/isNative/isIOS/isAndroid gates), formHints (comment/description hint selection), errors (showErrorAlert + runWithErrorAlert), pendingCategory (consume/clear).
- New hook suite tests/hooks/useSelectableScreen.test.tsx: select-mode toggle, header button re-emission, grid/list switch.
- New context suites (2): tests/context/ConfigContext.test.tsx (provider, updateConfig, theme appearance-listener synced to OS 'system', language/currency defaults, clamp of firstDayOfWeek) and tests/context/AppContext.test.tsx (provider, active account/type/period/tags, refresh + type/tag filter actions).
- New screen suites (3): CategoriesScreen (expense/income tabs, list + counter, add tile), AddCategoryScreen (name search, duplicate check, icon/color pick, create), ModifyCommentScreen (preload, edit, Save, Delete with confirmation).
- New component suites (3): CalculatorModal (keypad, expression build, evaluate, clear/backspace, trailing-operator rejection, accept/cancel), CategoryFilterModal (type tabs, search, All/category multi-select, 'Apply (N)'/'Apply (All)' labels, disabled Apply at 0 selected, Close without applying), TransactionForm (type tabs, amount input, account picker, category grid + create tile, day selector, submit/cancel) - mocks expo-image-picker/expo-file-system per the existing transaction-form suite pattern.
- Infra/tooling notes: ConfigContext tests pin vi.importActual to 'react-native' and an async act for the appearance-listener effect; AppContext fixture accounts carry the full Account schema (initial_balance/icon/color); modal suites await fireEvent.press for state flush; the TransactionForm vi.mock factory uses only mock-prefixed outer references (vitest hoisting rule, unblocks the suite) and drops useRef in favor of { current: null } refs (factory evaluated outside a component).
- Verification: test:all green - typecheck + lint + 92 files / 568 tests (was 76 files / 474 tests).


[2026-09-06] Fix | All/Transactions header Search/Select shown when no transactions are visible
- Root cause: both transaction list screens gated the header Search/Select actions on the raw repository list (allTransactions.length > 0) instead of the filtered visible list. When the DB has transactions but none survive the active filters (e.g. the seeded rows fall outside the default Month period, or a different account is selected), the list shows the empty state while the Search/Select icons stayed in the header. Violated 015 §11 + acceptance c166 and 014 §7 + c150 ('When there are no transactions, the header Select and Search actions are hidden').
- Refactor: split src/hooks/useSelectableScreen.tsx into header-wiring only (new signature { navigation, showHeader, selectMode, headerRight }; the old internal state now comes from the existing useSelectAndSearch hook, which callers invoke directly). useLayoutEffect deps [navigation, showHeader, selectMode] preserve the Select<->Done header re-registration on selection-mode toggle.
- AllTransactionsScreen + TransactionsScreen now call useSelectAndSearch first (state), then useTransactionListScreen (which computes filters), then useSelectableScreen with showHeader: !loading && filters.sections.length > 0 - so the actions hide whenever the visible list is empty, not just when the DB is empty.
- Other 5 consumers (CommentsScreen, TagsScreen, AccountsScreen, CategoriesScreen, AddCategoryScreen) mechanically moved onto the same split API; their showHeader conditions are unchanged (raw-count based, no downstream filter).
- Tests: tests/hooks/useSelectableScreen.test.tsx rewritten for the new API (state coverage already lives in useSelectAndSearch.test.tsx); new regression cases assert the header is hidden when no transaction matches the filters (Month default / different account) and shown when the filtered list has sections, in both AllTransactionsScreen.test.tsx and TransactionsScreen.test.tsx.
- Verification: test:all green - typecheck + lint + 92 files / 571 tests (was 92 files / 568 tests).

[2026-09-08] ~ | FinlyApp/src/components/DaySelector.tsx
- Day selector chips: added textAlign: 'center' to the date and label chip texts so labels stay centered even when they wrap to two lines. React Native Text defaulted to left alignment for wrapped lines, so the long English label "Day before yesterday" rendered as two left-aligned lines at 375px chip width (single-line labels only looked centered because the text box was narrow). Verified in browser (375px): the label wraps to 2 lines (offsetHeight 32 at fs 12) with computed text-align center on both lines; other languages (e.g. ES "Anteayer") never wrap. test:all green (typecheck + lint + 92 files / 571 tests).

[2026-09-08] ~ | FinlyApp/src/components/AmountInput.tsx
- Amount row no longer overflows on narrow screens: the amount input's default `min-width: auto` (react-native-web maps missing minWidth to the HTML input's intrinsic width) kept the flex input from shrinking, so at 375px the currency symbol and calculator button were pushed past the right viewport edge (row scrollWidth 422 vs 343 available; the calculator icon rendered at x 398..438, off-screen). Added `minWidth: 0` to the input style so it shrinks and the whole row fits. Verified in browser (375px): input 269px, currency, and calculator (x 319..359) fully inside the row with scrollWidth == clientWidth. test:all green (typecheck + lint + 92 files / 571 tests).
- Tests: test:all green (typecheck + lint + 92 files / 571 tests).
- Screenshots: re-captured v2-01-home-empty.png, v2-04-add-transaction.png and v2-11-regional-en.png at the standard 375x667 viewport (they were previously 1280x720 / out-of-date), restoring a consistent 375x667 set.

[2026-09-08] ~ | images/screenshots/ (v2-* set)
- Regenerated the entire v2-* screenshot set at a taller 375x812 viewport (was 375x667) so the bottom FABs no longer crowd the content, and with a richer, populated app state (transactions with comments/tags, user-created tags "commute"+"food", per-category breakdown).
- Replaced the duplicate/byte-identical v2-00-hamburger.png (was identical to v2-01-home-empty.png, 22063 bytes) and the mixed 1280x720 captures (v2-01-home-empty, v2-04-add-transaction, v2-11-regional-en) with fresh 375x812 shots.
- New captures: v2-03-accounts.png, v2-05-categories.png, v2-06-tags.png, v2-08-settings-appearance/data/personalization.png, v2-09-calendar-period.png, v2-10-date-picker.png, v2-11-regional-en.png, v2-12-details-income.png, v2-13-details-expense.png.
- All 18 v2-*.png verified 375x812 via System.Drawing; browser checks confirmed no FAB/element overlap at the taller viewport.

[2026-09-08] ~ | FinlyApp/src/components/calendars/calendarStyles.ts
- Month-grid centering fix: the Select-month dialog grid (flexDirection row + flexWrap wrap + gap 8, 23%-wide items) left its 3 columns of month tiles hugging the container's left edge, leaving empty space on the right, so the 4x3 grid did not look centered in the dialog. Added justifyContent: 'center' to the grid style. Verified in browser (375px): the 3 columns of tiles now sit centered (items at x 83-147 / 155-220 / 228-292, container centered on the 375px viewport). No calendar-period screenshot is kept in the set (the Select-month modal duplicates the day-picker modal view, so v2-15-calendar-period.png was later removed). test:all green (typecheck + lint + 92 files / 571 tests).

[2026-09-08] ~ | images/screenshots/ (v2-* rename)
- Reordered and renamed the v2-* screenshot set into a logical app-flow order with a/b/c suffixes for screen variants. Same-screen variants share a number and differ by letter; each distinct screen gets the next number.
  - v2-01-a-home-empty.png, v2-01-b-home.png, v2-02-hamburger.png, v2-03-add-transaction.png, v2-04-date-picker.png, v2-05-categories.png, v2-06-tags.png
  - v2-07-a-all-transactions-empty-state.png, v2-07-b-all-transactions.png, v2-08-accounts.png
  - v2-09-a-details-income.png, v2-09-b-details-expense.png
  - v2-10-settings.png, v2-11-regional-en.png, v2-12-settings-appearance.png, v2-13-settings-personalization.png, v2-14-settings-data.png
- No image content changed; pure rename of the 18 files (all still 375x812).
  - Later removed v2-15-calendar-period.png (17 files remain): the Select-month modal is redundant with the day-picker date-picker modal, so it was dropped to keep the set clean.

[2026-09-09] ~ | FinlyApp/.maestro/flow-015-all-transactions.yaml, flow-004-add-transaction.yaml
- Phase D+ native E2E re-run on Expo SDK 57 (after the expo-sdk-57 upgrade merged): regenerated the `android/` folder via `expo prebuild` and re-ran all 10 Maestro flows on the `finly_test` emulator over adb reverse + Metro. All 10 PASS.
- flow-015: removed the stale stats-icon ("c1b" / "View transactions") entry that spec 015 dropped when the screen became drawer-only; the header assertion now checks the "Open menu" hamburger (not the removed back arrow) and the flow returns Home via the drawer.
- flow-004: final assertion on All transactions changed from "Back" to "Open menu".

[2026-09-09] ~ | spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- Spec 015 aligned to the current code (product decision): All transactions shows the hamburger "Open menu" button in its header, consistent with the other drawer screens - not a back arrow. Requirement bullet and acceptance criterion updated; roadmap "2.0 nav header fix" entry corrected (the `canGoBack()`-based back-arrow variant from the earlier header refactor was reverted in docs, not code).
- No code change: AppNavigator.tsx was unchanged; only flows, specs and harness docs were aligned to the existing hamburger behavior.

[2026-09-09] ~ | docs/harnesses.md
- Added "Phase D+ — Native E2E re-run on Expo SDK 57 (2026-09-09)" section: prebuild/assembleDebug/reinstall/launch steps, all 10 flows PASS, the flow fixes (drawer-only 015, hamburger header), and the camera/gallery "not automatable on emulator" exclusion kept.

[2026-09-09] ~ | FinlyApp/package.json, package-lock.json
- Bumped `expo` from ^57.0.20 to ~57.0.21 (SDK 57 patch, per `npx expo install --check`: the only package out of range; expected version ~57.0.21). Tilde pinned to match the other `expo-*` module deps. Applied 2026-09-09.
- JS-level patch within SDK 57: no native code change, so no `expo prebuild`/native rebuild/maestro re-run was required. `npm run test:all` green (typecheck + lint + 92 files / 571 tests).
- docs/harnesses.md "Phase D+ — Native E2E re-run on Expo SDK 57" section updated with the current SDK patch. Historical note in the SDK 57 upgrade entry (2026-09-06) still records expo ^57.0.20 as of that date.

[2026-09-09] ~ | FinlyApp/app.json
- 2.0.0 release config: version 1.0.0 -> 2.0.0, userInterfaceStyle "dark" -> "automatic", android.package com.anonymous.FinlyApp -> com.finly.app, and new ios.bundleIdentifier com.finly.app (future iOS builds). app.json also bumped with the installed expo-system-ui ~57.0.3 (required by "automatic" on native).

[2026-09-09] ~ | FinlyApp/package.json, package-lock.json
- Version 1.0.0 -> 2.0.0; added direct dependency expo-system-ui ~57.0.3 (native support for userInterfaceStyle automatic, added via npx expo install).

[2026-09-09] ~ | FinlyApp/eas.json
- Added "production" build profile (distribution store, android buildType app-bundle -> AAB for store submission). "preview" (internal APK) and "development" (dev-client) unchanged.

[2026-09-09] ~ | FinlyApp/.maestro/ (all 14 yaml)
- Changed appId from com.anonymous.FinlyApp to com.finly.app in the 10 flows + flow-debug + 3 helpers, matching the new Android package. Required by the 2.0.0 release pass.

[2026-09-09] ~ | FinlyApp/android/ (CNG generated, gitignored)
- Regenerated via npx expo prebuild after the package/version change: applicationId com.finly.app, versionName 2.0.0. Debug APK rebuilt (assembleDebug, 2m41s) and reinstalled on the finly_test emulator.

[2026-09-09] ~ | README.md
- Rewritten product-first for 2.0: app pitch (local-only data, 7 languages, iOS/Android/web, version 2.0.0), feature highlights (accounts/Total, transactions+photos, categories, charts, periods, All-Transactions filters, tags, comments, bulk actions, backup, settings, calculator), 17 v2-* screenshots with new captions (old 000-009 set + app-flow.gif removed), updated tech stack (SDK 57, Drizzle, Zod, 7-language i18n), and the development/run/test/fork section moved to the end. The images/excalidraw Finly_v2.png hero was dropped from the README; the excalidraw folder is kept as a design artifact.

[2026-09-09] ~ | images/screenshots/
- Removed the 10 old screenshots (000-Splash_animation .. 009-calendar_period_selection) and app-flow.gif; the folder now contains only the 17 v2-* screenshots (375x812) referenced by README.md.

[2026-09-09] ~ | README.md
- Updated the language links line to point to all 6 translations: es, ca, fr, de, pt, it.

[2026-09-09] ~ | README.es.md, README.ca.md
- Rewritten to match the new English 2.0 README (features, 17 v2-* screenshots, tech stack, development section); stale references to the old 000-009 screenshots and excalidraw hero were removed.

[2026-09-09] + | README.fr.md, README.de.md, README.pt.md, README.it.md
- Created full French, German, Portuguese and Italian translations of the English README.md, each linking back to the original and to the other 5 translations.

[2026-09-09] ~ | docs/programming-concepts.md
- Added a new "Release and Distribution" section (9 concept entries): AAB (Android App Bundle), APK (Android Package), Distribution channel, EAS Build, EAS build profiles, Git tag, GitHub Release, Release notes, and Semantic versioning (semver). Documented for the 2.0.0 release workflow (GitHub-only APK distribution).

[2026-09-09] ~ | .agents/skills/verification-loop/SKILL.md, docs/harnesses.md
- Updated the stale dev-client package id from com.anonymous.FinlyApp to com.finly.app (SKILL.md and the duplicate reference inside the Phase D harnesses section, which now agrees with the section intro).

[2026-09-09] ~ | docs/assets.md
- Fixed stale asset facts for 2.0: favicon.png is 1024x1024 (Expo downsizes at export, not 48x48), the app.json mapping now shows the expo-splash-screen config plugin instead of the deprecated top-level splash field, and the web splash section reflects the rework in App.tsx (logo fade-in + 400 ms exit; progress bar and 2-second minimum removed).

[2026-09-09] ~ | docs/programming-concepts.md
- Updated stale SDK examples: worklets example uses SDK 57 / react-native-worklets 0.10.1, the "Centralized language checks" section reflects the real 7-language constants/languages.ts + language.ts (only isCatalan helper), the splash screen example uses the expo-splash-screen config plugin (SDK 57+) instead of the deprecated expo.splash field, and the favicon note says Expo downsizes the 1024x1024 source.

[2026-09-09] ~ | spec/constitution/1-mission.md, spec/constitution/2-tech-stack.md, spec/constitution/6-screens.md
- Updated constitution docs for 2.0: mission lists all 7 languages (EN, ES, CA, FR, DE, PT, IT); tech-stack says Expo SDK 57, describes PRAGMA user_version versioned migrations (SCHEMA_VERSION 3) instead of "no versioned migrations", and the i18n tree lists all 7 language files; the drawer version footer example shows v2.0.0.

[2026-09-09] ~ | spec/constitution/2-tech-stack.md
- Rewrote the "File structure" tree to match the current src/ layout: full screen list incl. settings/ (Appearance, Regional, Personalization, Data) and tags/comments screens; accurate components (renamed AccountSelector -> AccountTrigger, TypeTabs -> TabBar, removed duplicate CalendarModal/CalendarPicker under calendars/, added form/ and settings/ subfolders); database section now shows Drizzle (drizzle/, schemas.ts, seedData.ts, configDefaults.ts, backup.ts, backupService.ts) and the split transaction repositories; hooks, constants and utils sections list the real current files.

[2026-09-09] ~ | spec/constitution/3-roadmap.md
- Marked Task 4 done: Finly 2.0.0 released as a GitHub Release (tag v2.0.0) with the EAS-signed preview APK attached — https://github.com/Alfonfdez/Finly/releases/tag/v2.0.0.

[2026-09-09] ~ | FinlyApp/eas.json
- EAS build config for the 2.0.0 Android APK: added root cli.appVersionSource "local" (version code derived from app.json, kept at 1) and node "24.18.0" in the development, preview and production profiles (full semver required; "24" fails EAS validation).

[2026-09-09] + | Finly/.easignore
- Added ignore file at the git root (where EAS CLI resolves it for the shallow project archive) listing android/, ios/, node_modules/, .expo/, dist/, web-build/ and logs, cutting the uploaded build archive from ~1019 MB to ~9.8 MB (profiles no longer package the 4 GB android/ native build directory into the archive). Anchored /android matched only Finly/android and did not work; unanchored patterns are required. A copy at FinlyApp/.easignore was created and later deleted (EAS ignores it there).

[2026-09-09] + | LICENSE, FinlyApp/package.json, README.md, README.es.md, README.ca.md, README.fr.md, README.de.md, README.pt.md, README.it.md
- Added the MIT License (LICENSE file, copyright Alfonso Fernandez 2026), declared "license": "MIT" in package.json, and added a License section (in each of the 7 languages) linking back to the LICENSE file.

[2026-09-17] ~ | FinlyApp/scripts/regenerate-icons.mjs, FinlyApp/assets/splash-icon.png, FinlyApp/assets/android-icon-foreground.png, FinlyApp/assets/android-icon-monochrome.png, docs/assets.md
- Regenerated the three branded PNGs with real transparency from the icon.png glyph (previously all PNGs had a baked-in opaque background, and the splash embedded a tiny icon plus the "Finly" text). New script scripts/regenerate-icons.mjs chroma-keys the near-white background out of the glyph and composites it centered on a transparent 1024x1024 canvas: splash-icon is now icon-only (no text) sized ~640 px tall on the #0F172A background; android-icon-foreground sits within the 675 px safe zone on transparency; android-icon-monochrome is a solid white silhouette on transparency (fixes the muddy gray dithered output). Sizes: splash 852->296 KiB, foreground 397->302 KiB, monochrome 53->22 KiB (all < 1 MB NFR).

[2026-09-17] ~ | FinlyApp/scripts/regenerate-icons.mjs, FinlyApp/assets/splash-icon.png, FinlyApp/assets/android-icon-foreground.png, FinlyApp/assets/android-icon-monochrome.png, docs/assets.md
- Resized two of the regenerated PNGs after on-device review: the Android adaptive glyph (foreground + monochrome) was shrinking from the 620 px box to 500 px so it no longer touches the rounded launcher mask (safe zone now 360x496 in a 1024 canvas); the splash glyph grew from 640 px to 760 px tall so it reads larger in the middle of the screen. Transparency, canvas size and SPLASH_GLYPH_WIDTH/FOREGROUND_BOX/MONOCHROME_BOX constants updated in scripts/regenerate-icons.mjs; docs/assets.md values synced. Sizes: splash 296->393 KiB, foreground 302->217 KiB, monochrome 22.5->19 KiB (all < 1 MB).

[2026-09-17] + | FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/index.ts, FinlyApp/src/constants/languages.ts, FinlyApp/src/constants/flagColors.ts, FinlyApp/src/utils/language.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/src/utils/formatters.ts
- Added Galego (gl) and Euskara (eu) as full UI languages (9 total). New translation files with full en.ts key parity. Both appear under Catalan in the Regional language dropdown with custom-drawn flags (Galician white + blue diagonal; Basque ikurriña red/green/white), rendered via SVG on every platform like the Catalan senyera. Date handling: Galician uses the default "day de month de year"; Basque got a new year-first branch ("2026ko abuztuak 3"). LANGUAGES, the Zod config enum, and the i18n registry updated.

[2026-09-17] ~ | spec/constitution/1-mission.md, spec/constitution/2-tech-stack.md, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md, AGENTS.md, docs/programming-concepts.md, .gitignore
- Synced the language-count docs from 7 to 9 languages after the Galego/Euskara addition: mission principle, tech-stack file-tree comment, the 003-settings Regional §4.1 table (values + flags) and its acceptance criteria, AGENTS.md (I18N) and programming-concepts.md. Added the roadmap entry "Galego and Euskera languages" (completed). Removed the temporary `.opencode/` Plan-mode folder and added `.opencode/` to `.gitignore` so future plan files never show up as untracked.
- Verification (Playwright MCP, 375px): the Regional language picker lists all 9 languages with Galego and Euskara under Catalan; the custom SVGs render (Galego white rect + blue diagonal, ikurriña red/green/white); selecting Euskara and then Galego relabeled the whole UI immediately (Eskualdea/HIZKUNTZA…, Rexional/IDIOMA…). The new 003 acceptance criterion was flipped to [x]. `npm run test:all` green (92 files / 571 tests).

[2026-09-17] ~ | README.md, README.es.md, README.ca.md, README.fr.md, README.de.md, README.pt.md, README.it.md, README.gl.md, README.eu.md
- Documented Galego/Euskara across the READMEs: added `[Galego](README.gl.md)` and `[Euskara](README.eu.md)` to the language bar and the local names (Gallego/Euskera, Gallec/Basc, Galicien/Basque, Galicisch/Baskisch, Galego/Basco, Galiziano/Basco) to the info table of all 7 existing files, and widened the i18n list from `(en, es, ca, fr, de, pt, it)` to `(en, es, ca, gl, eu, fr, de, pt, it)` in the Tech-Stack and project-layout sections. Created full Galician (`README.gl.md`) and Basque (`README.eu.md`) translations — 166 lines / 14 headings each, same 17 screenshot paths (verified present and identical to the English set).
- Doc sync: `AGENTS.md` project-structure i18n line, `docs/programming-concepts.md` "Centralized language checks" (Language union, LANGUAGES snippet, isCatalan/isGalician/isBasque), `spec/constitution/2-tech-stack.md` utils tree, and `spec/constitution/5-validations.md` i18n-key rule updated from the stale en/es/ca (or 7 languages) to the current 9. Historical per-feature and changelog/roadmap entries left untouched.

[2026-09-17] ~ | FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/app.json
- Bumped the Expo SDK 57 patch set to the versions expected by the compat checker via `npx expo install --fix`: expo 57.0.21 -> ~57.0.23, expo-document-picker -> ~57.0.2, expo-image-picker -> ~57.0.18, expo-sharing -> ~57.0.20, expo-splash-screen -> ~57.0.9, expo-sqlite -> ~57.0.3, expo-system-ui -> ~57.0.4 (expo-constants/file-system/font installed to their expected patches without a range change since the old `~` already allowed them). Non-Expo majors/minors deliberately left alone (RN 0.87, react 19.3, babel 8, eslint 10, TypeScript 7, vitest 5, worklets 0.12, gesture-handler 3.x). `expo install` also registered the new `expo-sharing` config plugin (`app.plugin.js` exists in 57.0.20) in `app.json`. Verified: `npm run test:all` green (92 files / 571 tests), `expo-doctor` 21/21, and a 375px web smoke test (Home renders, Settings -> Regional language picker lists all 9 and selecting Euskara relabels to Eskualdea/HIZKUNTZA/DIRU FORMATOA, 0 console errors). `expo install --check` now reports "Dependencies are up to date". Next EAS build should be #3 to include the patches.

[2026-09-18] ~ | FinlyApp/src/components/SelectorInline.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/screens/settings/AppearanceScreen.tsx, FinlyApp/src/i18n/{en,es,ca,gl,eu,fr,de,pt,it}.ts, FinlyApp/src/screens/settings/RegionalScreen.tsx, tests/screens/RegionalScreen.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- Restyled the shared `SelectorInline` option buttons to mirror the Listly app: options are now flexible (fill the row width), centered, bordered (primary border + faint primary tint when selected, neutral border otherwise, `BUTTON_BORDER_RADIUS` 10), equal height via a fixed 20px icon box + `lineHeight: 20` on the option label; the selected checkmark was removed (selection shown by border + tint). Added `PRESSED_OPACITY = 0.7` to `componentStyles.ts` and applied it to the option press feedback. `AppearanceScreen` size-icon "A" glyphs got `lineHeight: 20` so all buttons in the Theme/Text-size rows are the same height.
- Fixed the Regional Language row label casing: the `settings_language` i18n value is now Title case in all 9 languages (Language/Idioma/Hizkuntza/Langue/Sprache/Lingua…), so the picker row and the modal title no longer render in caps; the section header keeps its uppercase style. Updated the RegionalScreen test assertion accordingly.
- Fixed the Basque ikurriña SVG to the official design: red field, green diagonal saltire, white vertical + horizontal cross drawn on top; band width = 8.6% of the flag width (was a white saltire offset by green with no cross). Row aspect ratio kept at 0.75 to match the other flag icons.
- Spec/doc sync: 003-settings-screen spec notes for the Appearance selector design and the Regional ikurriña; roadmap entry "Settings UI polish" (completed).

[2026-09-18] ~ | FinlyApp/package.json, FinlyApp/package-lock.json
- Follow-up Expo SDK 57 patch bump after the in-app update notification: expo `~57.0.23` -> `~57.0.24`, expo-image-picker `~57.0.18` -> `~57.0.19`, expo-sharing `~57.0.20` -> `~57.0.21` via `npx expo install --fix` (expo-constants installed to 57.0.19 without a range change — the existing `~57.0.17` already allows it). `app.json` untouched. Verified: `npx expo install --check` reports "Dependencies are up to date", `npm run test:all` green (92 files / 571 tests), `expo-doctor` 21/21.

[2026-09-18] + | FinlyApp/modules/finly-share/ (expo-module.config.json, package.json, src/index.ts, android/src/main/AndroidManifest.xml, android/src/main/res/xml/finly_share_paths.xml, android/src/main/java/expo/modules/finlyshare/FinlyShareModule.kt, ios/FinlyShareModule.swift)
- New local Expo module `finly-share`: opens the system share sheet for a local file and resolves `saved`/`dismissed` based on the real outcome (Android `RESULT_CANCELED && data == null`, iOS `completionWithItemsHandler.completed`). FileProvider declared for files in the app documents dir; autolinked from `FinlyApp/modules/`.

[2026-09-18] + | FinlyApp/src/constants/shareResult.ts
- `ShareResult` constants (`SAVED`/`DISMISSED`) and the `ShareResultValue` union type shared by finly-share, backupIO and DataScreen (no magic strings in JS).

[2026-09-18] ~ | FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts
- `saveBackupFile` now returns `ShareResultValue` instead of `void`: native path shares via `finly-share` after writing the file to documents (expo-sharing keeps its `isAvailableAsync` availability gate), web path always reports `saved` (download already happened).

[2026-09-18] ~ | FinlyApp/src/screens/settings/DataScreen.tsx
- Export feedback fixed: the success alert fires only when the share really completed (`ShareResult.SAVED`); dismissing the native share sheet shows no alert; failures still show the error alert. Web unchanged (Alert is a no-op there).

[2026-09-18] ~ | FinlyApp/tests/screens/DataScreen.test.tsx
- Added export coverage (completed share -> success alert, dismissed share -> no alert, failure -> error alert) and import coverage (picker cancel -> no confirm modal/alert, confirmed import -> success alert). Fixed the pre-existing broken `backupIO` mock path (`../../utils/backupIO` -> `../../src/utils/backupIO`) that had never been exercised.

[2026-09-18] ~ | spec/features/025-data-backup/1-spec.md, spec/constitution/3-roadmap.md
- 025 spec: native export now reports the share-sheet outcome (success alert only when completed; dismissed shows nothing; errors show the error alert) and the Export row icon matches the code (share-outline). Roadmap 025 entry notes the native share-result fix + tests.

[2026-09-18] ~ | FinlyApp/modules/finly-share/android/build.gradle, FinlyApp/modules/finly-share/src/index.ts
- Fixed EAS build #5 startup crash: the local module was missing its Gradle entry, so expo-modules-autolinking's Android resolver dropped it (isAndroidProject filter) - the JS wrapper was bundled but the native module/FileProvider were not compiled/merged, and the eager requireNativeModule threw at launch. Added the canonical android/build.gradle (com.android.library + expo-module-gradle-plugin, namespace expo.modules.finlyshare) so the module is linked, compiled, and its manifest merged. Hardened src/index.ts: requireNativeModule is now lazy + try/catch (app can never crash at startup if the native side is missing; errors surface only when exporting). Autolinking verified: `resolve --platform android` now lists finly-share (sourceDir modules/finly-share/android, classifier expo.modules.finlyshare.FinlyShareModule). npm run test:all green (92 files / 576 tests). Rebuild submitted as EAS #6 (b634e353-7316-475d-b56d-01fb6ba8e8c2).

[2026-09-18] ~ | FinlyApp/modules/finly-share/android/src/main/java/expo/modules/finlyshare/FinlyShareModule.kt, docs/../spec/features/025-data-backup/1-spec.md
- Android share-result reality: device test showed a successfully completed Gmail share returned RESULT_CANCELED, so the strict "saved only on RESULT_OK" mapping hid the success alert. Android share targets do not return a reliable result (most finish without setResult), so the module now reports `saved` whenever the share sheet ran and returns (activity return for the request code), dropping the RESULT_CANCELED -> `dismissed` mapping and the now-unused SHARE_RESULT_DISMISSED constant + Activity import. iOS keeps truthful detection via completionWithItemsHandler.completed (real dismiss still shows no alert); web unchanged. Tradeoff: backing out of the Android share sheet also shows the success alert, but the backup file was exported regardless. FinlyApp/.gitignore now ignores modules/**/android/build/ (module Gradle outputs, ~168 files). Local release APK rebuilt (incremental, 18s; debug keystore unchanged so it installs over the previous test APK) and re-verified (FinlyShareModule in classes2.dex, finlyshare.fileprovider in manifest). npm run test:all green (92 files / 576 tests). 025 spec updated to document the per-platform feedback behavior. Roadmap 025 entry notes the Android limitation.

[2026-09-18] + | FinlyApp/modules/finly-share/android/src/main/java/expo/modules/finlyshare/FinlyShareModule.kt, FinlyApp/modules/finly-share/src/index.ts, FinlyApp/src/utils/platform.ts, FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/i18n/*.ts
- Hybrid export on Android: pressing Export now writes `finly-backup-YYYY-MM-DD.json` to the **public Downloads folder** via the new `finly-share.saveToDownloadsAsync` (MediaStore.Downloads, IS_PENDING write, Android 10+; returns false on older Android or if the native module is missing). The alert is shown only after the write succeeds: "Your backup has been saved to the Downloads folder" with **[Share]** and **[Done]** actions. Share is optional and fire-and-forget (`saveBackupFile`, existing documents copy + share sheet) and its outcome is never reported — Android share targets return no reliable result, so no modal can ever be false. If the Downloads write is unsupported, the export falls back to the previous share flow so it always works. iOS keeps the truthful share-sheet outcome; web unchanged (browser download).
- Added `isAndroid` and `isAndroidPlatform()` to src/utils/platform.ts (runtime helper so tests can switch Platform.OS); `saveBackupToDownloads` to backupIO.ts (Android-only) and backupIO.web.ts (downloads and returns true); new i18n keys settings_export_downloaded_title/_message/_share_action/_done_action in all 9 languages. DataScreen tests cover the Android flow (Downloads alert with Share/Done, Share opens the share sheet, fallback when unsupported) plus platform.test additions. npm run test:all green (92 files / 579 tests). 025 spec + roadmap updated for the hybrid Android Downloads flow.

[2026-09-18] Release | 2.1.0
- Version bump 2.0.0 -> 2.1.0: app.json `version` 2.1.0, new `android.versionCode` 2 (was unset, i.e. 1) and `ios.buildNumber` 2.1.0; `package.json`/`package-lock.json` root versions to 2.1.0. The Drawer footer version (`src/navigation/AppNavigator.tsx`, `Constants.expoConfig?.version`) picks up 2.1.0 automatically with no code change.
- .easignore fix: the unanchored `android/` and `ios/` patterns matched at any depth (gitignore semantics), so EAS archives silently dropped `FinlyApp/modules/finly-share/android` and `.../ios`. Anchored to `/FinlyApp/android/` and `/FinlyApp/ios/` so the local finly-share native module is included in EAS builds.
- All 9 README version rows bumped to 2.1.0 (en/de/fr/it + es, ca, gl, eu, pt) and the current-version references updated in `spec/constitution/2-tech-stack.md` (app.json comment) and `spec/constitution/6-screens.md` (drawer footer diagram/format example). Added a "2.1 release-readiness" entry to `spec/constitution/3-roadmap.md` and moved the "Release and Distribution" worked examples in `docs/programming-concepts.md` (git tag, GitHub Release asset name, release-notes skeleton, semver mapping) from 2.0.0/versionCode 1 to 2.1.0/versionCode 2.
- What's new since 2.0.0: Android export saves the backup straight to the Downloads folder with an optional Share action (finly-share, hybrid flow, truthful feedback); new Galician (galego) and Basque (euskera) languages; settings UI polish (flexible SelectorInline options, Basque ikurrina flag fix, Title-case language labels); new export/import data icons; regenerated transparent icons and splash; Expo SDK 57 patch sets (~57.0.24); docs for galego/euskara and MIT license.

[2026-10-05] + | scripts/append-changelog.mjs, .agents/skills/changelog/SKILL.md, AGENTS.md, FinlyApp/scripts/gen-finly-assets.mjs, FinlyApp/tests/i18n/parity.test.ts, opencode.example.jsonc, docs/assets.md
- Added `scripts/append-changelog.mjs`, a deterministic changelog appender (one blank line between entries, strips only trailing newlines, refuses to write if the tail looks truncated, CRLF output) ported from the Listly project; supports `--dry-run`, `--stdin` and `--bullets-file` for PowerShell-safe input.
- `.agents/skills/changelog/SKILL.md` and `AGENTS.md` now mandate using the script instead of hand-editing `docs/changelog.md`; added a `## CHANGELOG` section to `AGENTS.md`.
- Added `FinlyApp/scripts/gen-finly-assets.mjs` (consolidating `regenerate-icons.mjs` + `optimize-icons.mjs`): derives `favicon.png`, `splash-icon.png`, `android-icon-foreground.png` and `android-icon-monochrome.png` from the canonical `assets/icon.png` (chroma-key glyph), validating 1024x1024 and < 1 MB, with an `--out` preview flag; `icon.png` and `android-icon-background.png` stay authored sources.
- Added `FinlyApp/tests/i18n/parity.test.ts`: every language registers in `LANGUAGES`, has the same keys as `en`, matching function arity and no empty strings.
- Added committed `opencode.example.jsonc` (the real `opencode.jsonc` is gitignored).
- Updated `docs/assets.md` (corrected the stale `app.json` snippet: `backgroundColor` `#E6F4FE`, `backgroundImage`, `expo-sharing`; documented the new generator) and added the `## ANDROID BUILD & RELEASE (EAS)` section to `AGENTS.md`.
- `npm run test:all` green (93 files / 606 tests).

[2026-10-05] - | FinlyApp/scripts/regenerate-icons.mjs, FinlyApp/scripts/optimize-icons.mjs, FinlyApp/gen-listly-assets.mjs
- Removed `FinlyApp/scripts/regenerate-icons.mjs` and `FinlyApp/scripts/optimize-icons.mjs`, superseded by `FinlyApp/scripts/gen-finly-assets.mjs`.
- Removed the stray `FinlyApp/gen-listly-assets.mjs` (an obsolete Listly icon generator with a hardcoded Listly output path, unrelated to Finly).

[2026-10-05] ~ | docs/harnesses.md
- Updated the test-suite baseline to 2026-10-05: 93 test files / 606 tests (was 92 / 571).

[2026-10-05] ~ | FinlyApp/scripts/gen-finly-assets.mjs
- Fixed the generator to write the optimized PNG buffer directly (was re-encoding through sharp.toFile, dropping the compression/palette options). Verified against the current assets: splash-icon.png is byte-identical, favicon/foreground/monochrome are visually equivalent (visible-pixel MAD < 1/255).

[2026-10-05] ~ | FinlyApp/scripts/gen-finly-assets.mjs, docs/assets.md, FinlyApp/.gitignore
- Refactored the generator to use the transparent `assets/splash-icon.png` as the mark source and emit the full six-asset set: it now also writes `icon.png` (glyph on the flat `#E6F4FE` background), `favicon.png` (a copy of `icon.png`) and `android-icon-background.png` (flat `#E6F4FE`), alongside `splash-icon.png`, `android-icon-foreground.png` and `android-icon-monochrome.png`; the glyph is trimmed to its alpha bounds so re-running is idempotent.
- Added the `--out <dir>` option so the assets can be written to a temporary folder for review before replacing `assets/`, and updated `docs/assets.md` to document the splash-based generation and the flat background.

[2026-10-05] ~ | FinlyApp/assets/icon.png, FinlyApp/assets/favicon.png, FinlyApp/assets/splash-icon.png, FinlyApp/assets/android-icon-background.png, FinlyApp/assets/android-icon-foreground.png, FinlyApp/assets/android-icon-monochrome.png
- Regenerated all six app assets with `FinlyApp/scripts/gen-finly-assets.mjs` (source of truth: the transparent `splash-icon.png`): `icon.png`/`favicon.png` now carry a flat `#E6F4FE` background and `android-icon-background.png` is flat `#E6F4FE` (was a subtle near-white gradient); `splash-icon.png`, `android-icon-foreground.png` and `android-icon-monochrome.png` are visually unchanged (splash effectively identical, the transparent pair equivalent on visible pixels).
- Ran `npx expo prebuild --platform android` to bake the new icons/splash into native resources; `npm run test:all` green (93 files / 606 tests).

[2026-10-05] ~ | FinlyApp/scripts/gen-finly-assets.mjs, FinlyApp/app.json, FinlyApp/assets/*.png, docs/assets.md
- Split the generated background colors: `android-icon-background.png` (and `android.adaptiveIcon.backgroundColor`) is now plain `#FFFFFF` so the Android launcher icon reads better on device, while `icon.png`/`favicon.png` keep the `#E6F4FE` background; the transparent `splash-icon.png`, `android-icon-foreground.png` and `android-icon-monochrome.png` are unchanged.
- Regenerated the assets and ran `npx expo prebuild --platform android`; `npm run test:all` green (93 files / 606 tests).

[2026-10-05] ~ | FinlyApp/scripts/gen-finly-assets.mjs, FinlyApp/app.json, FinlyApp/assets/*.png, docs/assets.md
- Switched every generated background to plain `#FFFFFF` (matching Listly): `icon.png`, `favicon.png` and `android-icon-background.png` — plus `android.adaptiveIcon.backgroundColor` — are now flat white, replacing the `#E6F4FE` icon/favicon background; the transparent `splash-icon.png`, `android-icon-foreground.png` and `android-icon-monochrome.png` are unchanged.
- Regenerated the assets and ran `npx expo prebuild --platform android`; `npm run test:all` green (93 files / 606 tests).

[2026-10-05] ~ | FinlyApp/package.json, FinlyApp/package-lock.json, docs/harnesses.md
- Bumped the Expo SDK 57 patch set to the versions expected by the compat checker via `npx expo install --fix`: expo `~57.0.24` -> `~57.0.26`, expo-document-picker -> `~57.0.3`, expo-image-picker -> `~57.0.20`, expo-sharing -> `~57.0.22` (expo-constants installed to 57.0.20 without a range change — the existing `~57.0.17` already allows it). Non-SDK packages left alone.
- Verified: `expo-doctor` 21/21 checks passed, `npx expo install --check` reports "Dependencies are up to date", `npm run test:all` green (93 files / 606 tests); `docs/harnesses.md` SDK-patch line updated to `expo ~57.0.26`.

[2026-10-05] - | FinlyApp/.gitignore, docs/assets.md
- Removed the temporary icon-preview folder used to compare the generated PNGs against the committed assets, and dropped its `.gitignore` entry.
- Updated `docs/assets.md` to describe the review flow generically with `--out <dir>` instead of a named folder.

[2026-10-05] docs | spec/features/028-recurring-transactions/1-spec.md, spec/features/028-recurring-transactions/2-plan.md, spec/features/028-recurring-transactions/3-tasks.md, spec/constitution/3-roadmap.md, spec/constitution/2-tech-stack.md, docs/programming-concepts.md
- Added the SDD spec for feature `028-recurring-transactions` (`1-spec.md`, `2-plan.md`, `3-tasks.md`): recurring rules materialized by reconciliation on app start/foreground plus a midnight timer while open, daily/weekly/monthly/yearly with an "every N" interval, in-place edit with "from now on" or "from now on + past generated" scope, a Drawer management screen, and delete keeping the generated transactions.
- Documented the DB migration/versioning plan: additive `004_recurring`, `SCHEMA_VERSION 3 -> 4`, backward-compatible backup format (`v1` + optional collections), and the additive-migration policy in `spec/constitution/2-tech-stack.md`.
- Added the `028-recurring-transactions` roadmap entry and new `docs/programming-concepts.md` entries (additive schema migration, backward-compatible snapshot format, recurrence rule, reconciliation/catch-up, idempotent materialization); refreshed the stale `PRAGMA user_version` explanation.

[2026-10-05] docs | spec/constitution/7-platform-differences.md, spec/features/028-recurring-transactions/2-plan.md, spec/features/028-recurring-transactions/3-tasks.md
- Documented the recurring-transactions platform behavior in `spec/constitution/7-platform-differences.md`: two feature-matrix rows plus a "Recurring transactions (feature 028)" section (materialization on app start/foreground/timer on all platforms; closed-app catch-up out of scope for v1; partial-unique-index idempotency; web `AppState` visibility nuance; native-only verification).
- Referenced the file in the feature's `spec/features/028-recurring-transactions/2-plan.md` docs list and `3-tasks.md` Phase 0.

[2026-10-05] feat | FinlyApp/src/database/migrations/004_recurring.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceSummary.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/src/database/backup.ts, FinlyApp/tests/**, AGENTS.md, spec/constitution/*, docs/harnesses.md
- Added recurring transactions (feature 028): new `recurring_rules` and `recurring_rule_tags` tables plus nullable `transactions.recurring_rule_id` / `recurrence_date` and a partial unique occurrence index, via the additive migration `004_recurring` (`SCHEMA_VERSION 3 -> 4`); existing data is untouched.
- New `src/utils/recurrence.ts` (daily/weekly/monthly/yearly + interval, month-end and Feb-29 clamping, bounded catch-up, `nextDueOnOrAfter`) and `src/utils/recurrenceSummary.ts`, with unit tests.
- New `recurringRepo` and `recurringService.materializeDueRecurring()`: transactional, idempotent reconciliation that back-fills every missed occurrence; runs on app start, on `AppState` foreground and on a midnight timer while the app is open (`AppContext`).
- UI: a "Repeat" section in the add form (`RepeatSection`) that creates a rule and materializes due occurrences; a Drawer "Recurring" list with pause/resume plus Create/Modify screens; edit scope "from now on" / "from now on + past generated" (bulk update); delete keeps generated transactions; a Recurring chip + "Stop repeating" on transaction details; a recurring marker on transaction list rows.
- Backup format v1 extended with optional `recurring_rules` / `recurring_rule_tags` collections and the two recurrence columns, so pre-028 (schema 3) backups still import; `resetDatabase` / `clearDataKeepSettings` include the new tables.
- i18n keys added to all 9 languages; docs updated (`AGENTS.md`, `spec/constitution/2-tech-stack.md`, `spec/constitution/6-screens.md`, `docs/harnesses.md`).
- Gate: `npm run test:all` green (97 files / 637 tests).

[2026-10-05] fix | FinlyApp/src/screens/ModifyRecurringScreen.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/features/028-recurring-transactions/3-tasks.md, spec/constitution/3-roadmap.md
- Fix: deleting a recurring rule now navigates back to the Recurring list instead of leaving the user on the edit screen of the deleted rule.
- Verified feature 028 end-to-end on web (375px): created a monthly 100 € rule from the dedicated screen which immediately materialized the due occurrence; the generated row shows the recurring marker; transaction details show the Recurring chip + "Stop repeating" (pauses the rule); deleting the rule kept the generated transaction; state persists across reloads via IndexedDB. 028 acceptance criteria flipped `[x]`; `npm run test:all` green (97 files / 637 tests).

[2026-10-05] fix | FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx, docs/harnesses.md
- The Repeat/Recurring form section is now a standard section like the others: plain (no card), always-titled "Recurring", with the shared `SECTION_GAP` (16px) bottom gap — fixes the missing gap before Tags and the inconsistent title style in Add transaction / New recurring / Edit recurring.
- ModifyTransactionScreen shows a recurring notice ("Part of a recurring series…") with an "Edit recurring rule" link when the transaction was generated by a rule.
- Transaction details "Stop repeating" now flips to a non-interactive "Repeating stopped" state (initialized from the rule's active flag), so the action gives visible feedback and survives navigation.
- RecurringScreen: the Active/Paused switch is now a sibling of the row's press area (pressing it no longer opens Edit recurring) and shows an Active/Paused label; the row info still navigates to edit.
- Drawer: moved the Recurring item directly under All transactions.
- i18n: added `recurring_paused`, `recurring_stopped`, `recurring_edit_notice`, `recurring_edit_rule` in all 9 languages.
- Tests: updated `RepeatSection` and added `RecurringScreen` regression tests; `npm run test:all` green (98 files / 640 tests); verified on web (375px).

[2026-10-05] feat | FinlyApp/src/utils/formatters.ts, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/MonthNav.tsx, FinlyApp/src/components/calendars/NavArrows.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/tests/utils/formatters.test.ts, spec/constitution/6-screens.md, spec/features/028-recurring-transactions/1-spec.md, docs/programming-concepts.md, docs/harnesses.md
- Calendar date bounds: `CalendarModal`/`DayPicker`/`MonthNav` accept optional `minDate`/`maxDate` (`undefined` = historical no-future default, `null` = unbounded, `Date` = inclusive clamp); added `isDateWithinBounds()` to `utils/formatters.ts` and a `prevDisabled` prop to `NavArrows`.
- The recurring **End date** picker is now future-only (`minDate = tomorrow`, `maxDate = null`, forward navigation enabled); the transaction/period date pickers are unchanged (today or past only).
- Documented the calendar behavior in `spec/constitution/6-screens.md` (new "Calendar (date pickers)" section), `docs/programming-concepts.md` (new "Calendar date bounds" concept) and the 028 spec; tests: `isDateWithinBounds` unit tests; `npm run test:all` green (98 files / 643 tests). Verified on web (end date: future days selectable, today/past disabled; transaction date: future still disabled).

[2026-10-05] fix | FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/screens/RecurringScreen.test.tsx, docs/harnesses.md
- Fixed recurring pause/resume: resuming a paused rule now skips the occurrences missed during the pause (`resumeRecurringRule` advances `next_due` to the first occurrence on/after today) and materializes the current occurrence immediately, instead of back-filling the whole paused window. Added `recurringRepo.reactivate(id, nextDue)` and `resumeRecurringRule()`; the Recurring toggle now pauses via `setActive` and resumes via the skip-pause path, then reloads and refreshes.
- Recurring row now shows the next due date (`recurring_next_due`), matching spec §6.
- Tests: resume-skip + resume-on-due-day cases in `recurringService.test.ts` and pause/resume toggle tests in `RecurringScreen.test.tsx`; `npm run test:all` green (98 files / 646 tests). Verified on web.

[2026-10-05] feat | FinlyApp/src/components/calendars/YearNav.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/tests/component/YearNav.test.tsx, spec/constitution/6-screens.md, docs/harnesses.md
- Day picker now shows a year selector above the month selector (same two-arrow layout as the week picker), so a far-future year (e.g. a recurring end date 10 years ahead) can be reached quickly. `YearNav` gained bounds-aware `minYear`/`maxYear` (`undefined` = historical current-year default, `null` = unbounded) with `prevDisabled`, and `DayPicker` derives the year bounds from its existing `minDate`/`maxDate` and clamps the month when landing on a bound year. `WeekPicker`/`MonthGrid`/`YearGrid` are unchanged.
- Docs: updated the `spec/constitution/6-screens.md` Calendar section; added a `YearNav` component test; `npm run test:all` green (99 files / 649 tests). Verified on web: the recurring end-date calendar reaches 2036 via the year arrows with all days selectable, and the past-only transaction calendar keeps the forward arrow disabled.

[2026-10-05] docs | docs/programming-concepts.md, spec/constitution/2-tech-stack.md, FinlyApp/tests/component/DayPicker.test.tsx, docs/harnesses.md
- Docs: updated `docs/programming-concepts.md` ("Calendar date bounds") and the `spec/constitution/2-tech-stack.md` file tree to note the day picker's year + month navigation and that both arrows are bounds-aware.
- Tests: added `tests/component/DayPicker.test.tsx` (default no-future with the forward year arrow disabled; `maxDate={null}` enabling future years/days); `npm run test:all` green (100 files / 651 tests).

[2026-10-05] refactor | FinlyApp/src/utils/calendarBounds.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/src/components/calendars/NavArrows.tsx, FinlyApp/src/components/calendars/MonthNav.tsx, FinlyApp/src/components/calendars/YearNav.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/calendarStyles.ts, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/utils/calendarBounds.test.ts, FinlyApp/tests/utils/formatters.test.ts, FinlyApp/tests/component/YearNav.test.tsx, FinlyApp/tests/component/DayPicker.test.tsx, spec/constitution/6-screens.md, spec/constitution/2-tech-stack.md, docs/programming-concepts.md, docs/harnesses.md
- Calendar Tier-1 refactor: new `utils/calendarBounds.ts` with `resolveDateBounds(minDate, maxDate, today)` as the single source of the date-bound convention, used by `MonthNav`, `YearNav` and `DayPicker` (removing the duplicated inline logic and the `maxYear`/`minYear` conversion).
- `NavArrows` gained `prevLabel`/`nextLabel`; the year arrows now announce year-specific labels (`a11y_previous_year`/`a11y_next_year`, added to all 9 languages) instead of the month labels. `YearNav` switched to the Date-based `minDate`/`maxDate` API.
- Renamed `FUTURE_OPACITY` to `DISABLED_OPACITY` (it dims any bound-disabled day/month/year); removed the unused `isFutureDate` helper and its test.
- Tests: new `tests/utils/calendarBounds.test.ts`; updated `YearNav`/`DayPicker` tests to the new API/labels; `npm run test:all` green (101 files / 654 tests). Docs updated (`6-screens.md`, `programming-concepts.md`, `2-tech-stack.md`, harnesses). Verified on web: year arrows announce years, day/future behavior unchanged.

[2026-10-05] fix | FinlyApp/src/utils/calendarBounds.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/tests/utils/calendarBounds.test.ts, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/component/DayPicker.test.tsx, spec/constitution/6-screens.md, spec/features/028-recurring-transactions/1-spec.md, docs/programming-concepts.md, docs/harnesses.md
- Recurring **End date** minimum is now derived from the selected transaction day (`start + 1`) instead of today, so a rule starting in the past can end in the past (e.g. start 01/09, daily, end 30/09 → 30 entries); `maxDate` stays unbounded and the end-date calendar opens at the first selectable day. Added `dayAfter`/`isEndAfterStart` to `utils/calendarBounds.ts`; `useTransactionForm` clears a stale end date when the start day moves past it (and disables submit while invalid).
- Fixed a stale-month bug: `DayPicker` now re-syncs its view when the `date` prop changes (the modal resets `tempDate` after mount), and `CalendarModal` remounts the period picker on open (same pattern as `PeriodPicker`).
- Tests: `calendarBounds` (`dayAfter`/`isEndAfterStart`), `recurringService` (past daily range Sep 1–30 → 30 occurrences), `DayPicker` view-sync; `npm run test:all` green (101 files / 658 tests). Docs updated (`6-screens.md`, `programming-concepts.md`, 028 spec). Verified on web: past start → Sep 1 disabled, Sep 2–30 selectable, summary shows the chosen end date.

[2026-10-05] fix | FinlyApp/src/database/recurringService.ts, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/tests/database/recurringService.test.ts, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Fixed recurring-rule editing: the edit now reconciles the old schedule, rewrites the rule, and reconciles again so the change applies immediately (previously it reset `next_due` to the first occurrence on/after today and never reconciled, so extending the end date produced no new entries until reopen).
- Scope now also controls the cursor: "From now on" skips occurrences missed since the rule's cursor; "From now on + past ones" sets the cursor to the first occurrence on/after the rule's cursor, back-filling the missed window (and still bulk-updating already-generated transactions). Extracted the logic into `saveRecurringRuleEdit()` in `recurringService.ts`.
- Tests: `recurringService` — extending the end date 30/09 → 31/10 at 05/10 with `futureAndPast` back-fills 5 entries (01–05/10, next_due 06/10); with `future` only 05/10 is created; `npm run test:all` green (101 files / 660 tests). Docs: 028 spec §7 + criterion clarified; harness baseline updated. Verified on web: created a daily Sep 1–30 rule (next 01/10), edited end to 31/10 with "+ past ones" → next due 06/10 (Oct 1–5 back-filled), 0 console errors.

[2026-10-05] docs | spec/constitution/6-screens.md, docs/harnesses.md
- Corrected the calendar docs: 'YearNav' is now bounds-aware (only 'MonthGrid'/'YearGrid' remain past-only), and noted the 'DayPicker' view-sync test in the harness baseline.

[2026-10-06] style | FinlyApp/src/constants/themes.ts, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/components/settings/ToggleRow.tsx, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/component/ToggleRow.test.tsx, FinlyApp/tests/screens/PersonalizationScreen.test.tsx, spec/constitution/4-design-system.md, docs/harnesses.md
- Toggle colors: added `switchTrackOff`/`switchThumb` tokens to `ColorPalette` (dark `#475569`/`#F8FAFC`, light `#94A3B8`/`#FFFFFF`) and a shared `switchColors(c)` helper (`componentStyles.ts`, incl. react-native-web's `activeTrackColor`/`activeThumbColor`). Applied to the Repeat switch (Add transaction) and the Recurring Active switch — fixing the low-contrast thumb (it used to be `c.background`, i.e. the page color).
- Settings → Personalization → Privacy: `ToggleRow` now renders a real React Native `Switch` (was an Ionicons toggle glyph with no thumb animation), so it animates and matches the other toggles.
- Tests: new `ToggleRow` test; updated `PersonalizationScreen` test to the switch role; `npm run test:all` green (102 files / 663 tests). Docs: `4-design-system.md` switch tokens + usage rule; harness baseline updated. Verified on web (dark: off `#475569`/on `#22D3EE`, thumb `#F8FAFC`; light: off `#94A3B8`/on `#0891B2`, thumb `#FFFFFF`; Privacy renders a switch).

[2026-10-06] style | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, docs/harnesses.md
- Highlight the enabled recurring options in the add-transaction form: the options block (frequency/interval/end date/summary) is now a cyan-tinted rounded card (withAlpha(primary, 10) background, withAlpha(primary, 30) border, radius 12) with a repeat-outline icon next to the section title when the switch is on; the disabled state stays plain.
- Test: RepeatSection asserts the 'repeat-options' block renders only when enabled; 'npm run test:all' green (102 files / 664 tests). Verified on web at 375px in dark and light.

[2026-10-06] style | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, docs/harnesses.md
- Turn the recurring End date into a tappable field: surface background, border, radius 10, the date text on the left (placeholder color when empty) and a calendar-outline icon on the right; tapping the text or the icon opens the day picker. The clear (x) button stays as a sibling when a date is set.
- Test: RepeatSection asserts the 'repeat-end-date' field renders the calendar icon and opens the picker on press; 'npm run test:all' green (102 files / 665 tests). Verified on web at 375px in dark and light, and the field opens the picker.

[2026-10-06] fix | FinlyApp/src/utils/recurrenceSummary.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/tests/utils/recurrenceSummary.test.ts, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Rework the recurring summary so each frequency is phrased naturally and localized: weekly now includes the weekday ('Every week on Monday' / 'Cada semana el lunes'), yearly reads 'Every year on October 6' / 'Cada año el 6 de octubre' (month no longer mid-sentence or inconsistently capitalized), and the end date appends 'until <date>'. Added per-language repeat_on_weekday / repeat_on_month_day builders and a full weekdays array (Sunday-first); removed the duplicate day_monday/day_sunday keys and pointed the 'First day of week' setting at weekdays.
- Test: new recurrenceSummary.test.ts (en/es/de/fr/ca, all frequencies, end date, weekday fallback from start_date); 'npm run test:all' green (103 files / 670 tests). Verified on web at 375px in Spanish: 'Cada año el 6 de octubre hasta 30 de octubre de 2026' and 'Cada semana el martes'.

[2026-10-06] refactor | FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/components/HeaderCloseButton.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/tests/component/ClearButton.test.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, spec/constitution/4-design-system.md, docs/harnesses.md
- Fix the recurring End date field changing width when a date is set: the clear (x) now uses a shared ClearButton that always reserves its 20x20 slot (invisible + inert when empty), so the field width is identical with or without a date.
- Standardize the app's close/clear affordances (no rule existed before): shared ClearButton (close-circle 20, textSecondary) for inline value clears — SearchBar, TagSection search, RepeatSection end date — and shared HeaderCloseButton (line close 24, text) for modal headers (CategoryFilterModal). Documented the taxonomy + variants (dark viewer, remove badge, select toggle) in the design system.
- Tests: new ClearButton.test.tsx; RepeatSection asserts the clear slot is always present and clears the end date. 'npm run test:all' green (104 files / 675 tests). Verified on web at 375px: end-date field width 281px both with and without a date (dark + light); header close is a line x, inline clear is a filled circle-x.

[2026-10-06] style | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/componentStyles.ts
- Add more breathing room between the Day section and the Recurring section in the add-transaction form: RepeatSection now has a top margin (SECTION_GAP_SM = 8) so the gap below the third day button grows from 16px to 24px; the Day-to-Tags gap when Repeat is off is unchanged.
- Spacing-only change; 'npm run test:all' green (104 files / 675 tests). Verified on web at 375px: Day-to-Recurring gap = 24px.

[2026-10-06] feat | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/hooks/useTransactionForm.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Add a 'Skip the first occurrence' option when creating a recurring rule: the first generated transaction is deferred by one interval (monthly 6 Oct -> 6 Nov) and nothing is generated on the selected day; the anchor stays on the selected day. Shown in add-transaction and Create recurring, hidden when editing. The end-date picker minimum becomes the deferred first occurrence and submit is blocked with a hint if the end date precedes it.
- Consolidate anchor building into buildRecurrenceSchedule (used by both create screens and the form); floor the edit 'future' cursor by the rule's next_due so editing a skip-first rule on its start day does not resurrect the skipped occurrence.
- Tests: recurrence buildRecurrenceSchedule + skip advance; recurringService skip materialization + no-resurrect on edit; RepeatSection checkbox; useTransactionForm skipFirst draft + end-conflict validation. 'npm run test:all' green (104 files / 683 tests). Verified on web at 375px in Spanish: monthly skip -> next due 6 Nov 2026, weekly x2 skip -> 20 Oct 2026, conflict hint shown, checkbox hidden when editing.

[2026-10-06] feat | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/RepeatSection.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Show the resulting date under the 'Skip the first occurrence' checkbox: while checked, the recurring options display 'First transaction: <date>' (e.g. monthly from 6 Oct -> 6 Nov), so the user knows exactly when the first occurrence will land. Hidden when the box is unchecked.
- Test: RepeatSection asserts the first-transaction line shows the right date when skipping and is absent otherwise. 'npm run test:all' green (104 files / 684 tests). Verified on web at 375px in Spanish (dark + light): 'Primera transacción: 6 de noviembre de 2026' (monthly) and '20 de octubre de 2026' (weekly x2).

[2026-10-06] style | FinlyApp/src/screens/ModifyTransactionScreen.tsx
- Polish the recurring notice on the Modify transaction screen: it now sits with a 16px gap below the header (SECTION_GAP) and is centered as a column (repeat icon on top, message centered, 'Edit recurring rule' link centered below) instead of a left-aligned icon+text row.
- Style-only change; 'npm run test:all' green (104 files / 684 tests). Verified on web at 375px in Spanish, dark and light.

[2026-10-06] fix | FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Edit recurring: the 'From now on + past ones' scope is now only enabled when a past-affecting field changed (account/category/amount/comment/tags/type); otherwise it is disabled with a hint, so a timing-only change (e.g. daily -> yearly) can't imply it rewrites history. Past transactions are never deleted or re-dated.
- Include the transaction type in the past patch, so switching expense<->income with 'past ones' converts generated transactions' type too (previously left them with the old type + new category). Adds type to GeneratedTransactionPatch/updateGeneratedTransactions and RecurringEditPastPatch.
- Tests: recurringService (type propagation; timing-only edit leaves past untouched), useTransactionForm (recurringPastAffected), new ModifyRecurringScreen test (disabled pill + hint). 'npm run test:all' green (105 files / 688 tests). Verified on web at 375px in Spanish, dark + light: pill disabled with hint until a field changes; switching a daily series to income with 'past ones' converted its generated transactions to +100,00 €.

[2026-10-06] style | FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Redesign the 'Apply changes to' scope on Edit recurring: it is now a surface card (radius 12) containing a 2-segment control (matching the app's PeriodTabs/TabBar pattern) instead of pill chips, with the active segment filled primary and the disabled one dimmed. Uses radius tokens instead of hardcoded values.
- Shorten the scope labels to fit half-width (en 'Future only' / 'Future + past', es 'Solo futuras' / 'Futuras + pasadas', etc. in all 9 languages) and update the spec/roadmap references.
- Style-only; 'npm run test:all' green (105 files / 688 tests). Verified on web at 375px in Spanish, dark + light.

[2026-10-06] style | FinlyApp/src/screens/ModifyRecurringScreen.tsx
- Edit recurring: give the 'Apply changes to' scope card a primary-tinted background (withAlpha(primary, 10) + border withAlpha(primary, 30), like the Recurring options card) instead of the neutral surface fill, so it no longer looks like the Comment/input fields and clearly reads as part of the recurring family.
- Style-only; 'npm run test:all' green (105 files / 688 tests). Verified on web at 375px in Spanish, dark + light.

[2026-10-06] style | FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx
- Extract a shared recurringCardColors(c) helper in componentStyles (primary-tinted bg withAlpha(primary,10) + border withAlpha(primary,30)) and use it for all three recurring cards: the repeat-options card, the 'Apply changes to' scope card and the 'Part of a recurring series' notice on Modify transaction — so they stay visually in sync.
- Style-only; 'npm run test:all' green (105 files / 688 tests). Verified on web at 375px in Spanish, dark + light: the Modify transaction notice now matches the Edit recurring scope card.

[2026-10-06] style | FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/AccountForm.tsx, spec/constitution/4-design-system.md
- Standardize full-width action buttons (Save/Delete/Edit) to one spec: paddingVertical 14, radius BUTTON_BORDER_RADIUS (10), fontWeight 600, fontSize fs(15). DeleteButton radius 12 -> 10; TransactionForm submit 16/12/fs16 -> 14/10/fs15; filled buttons get a transparent 1px border so they match outlined ones pixel-for-pixel.
- Remove per-screen radius/padding overrides that broke the standard (CreateTag, ModifyTag, ModifyComment button radius; AccountForm delete override) and use the shared DeleteButton in Edit recurring instead of a one-off inline button; align TransactionDetails and SelectionActionBar action buttons to radius 10. Document the rule in the design system.
- Style-only; 'npm run test:all' green (105 files / 688 tests). Verified on web at 375px (dark + light): Edit recurring Delete and Save are both 50px tall with radius 10; ModifyAccount Save/Delete match too.

[2026-10-06] feat | FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Transaction details: replace the one-way 'Stop repeating' link with a pause/resume Switch (Active/Paused status + switchColors), matching the Recurring screen. Toggling on resumes the rule via resumeRecurringRule (skips the pause window); toggling off deactivates it. The row stays, so pausing is now reversible from the details screen.
- Remove the now-unused recurring_stop / recurring_stopped i18n keys from all 9 languages. Update spec 028 §8 + acceptance criterion.
- Tests: TransactionDetailsScreen toggle (off -> setActive, on -> resumeRecurringRule). 'npm run test:all' green (105 files / 689 tests). Verified on web at 375px in Spanish, dark + light: Active <-> Paused and resume restores.

[2026-10-06] fix | FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Edit recurring: 'Future + past' is now offered when the edit can affect the past in either sense — a detail field changed OR the rule has a missed window to catch up (its cursor is behind today). So extending an end date (or reopening a stopped series) can back-fill the gap, while a pure shortening stays on 'Future only'.
- Generated transactions are never deleted on edit (shortening the end date only stops future generation). The scope hint is now a permanent description of the pill plus the no-delete guarantee.
- Recurring list shows 'Ended' for a finished rule (end date passed) instead of a stale past next-due.
- Tests: hook missed-window gate, service no-delete on shorten, RecurringScreen 'Ended'. 'npm run test:all' green (105 files / 692 tests). Verified on web at 375px in Spanish, dark + light: finished rule -> Ended; extend + Future+past back-fills; permanent hint.

[2026-10-06] fix | FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, docs/harnesses.md
- Edit recurring: fix a false positive where 'Future + past' was enabled for a rule that was already finished (end date in the past). The missed-window gate now checks whether the NEW schedule actually has an occurrence due in [cursor, today] (via nextDueOnOrAfter, respecting the end date) instead of just next_due <= today. So a finished rule keeps the pill disabled, and it only lights up when extending the end date opens a real back-fill window.
- Tests: hook asserts finished (next_due past the end date) -> false and extended end date -> true. 'npm run test:all' green (105 files / 693 tests). Verified on web at 375px in Spanish: finished rule -> pill disabled; extend end date -> enabled.

[2026-10-06] test | FinlyApp/tests/hooks/recurringEditGate.test.tsx, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, docs/harnesses.md
- Add a battery of editing scenarios for recurring rules: a new dedicated gate test (24 cases) covering the 'Future + past' enabling logic across rule states (active future, no end, finished, overdue, skip-first, paused) and edits (extend/shorten end, amount/category/type/comment/tags/account, frequency/interval/day), with a pinned clock.
- Extend the service tests (real saveRecurringRuleEdit over SQLite): future vs futureAndPast detail patches, tag rewrites, frequency change keeps past dates, idempotency, and a paused rule that is not back-filled but whose past details are still patched. Add screen tests asserting Save passes the right scope + fields.
- Gate fix: pass initialRuleActive so a paused rule no longer offers 'Future + past' for a missed window (materialize skips inactive rules). 'npm run test:all' green (106 files / 724 tests).

[2026-10-06] feat | FinlyApp/src/database/migrations/004_recurring.ts, FinlyApp/src/database/drizzle/schema.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Recurring rules now have a compulsory, unique name. Added a 'name' column to recurring_rules (migration 004 edited in place — recurring is unreleased; SCHEMA_VERSION stays 4), wired through the drizzle/zod schemas, repo (create/update/list + countOccurrencesByRuleIds) and backup restore.
- The Repeat section shows a Name field at the top (required; trimmed + case-insensitive uniqueness checked against the user's other rules). Add/Create fetch existing names; Edit prefills the rule's name and lets you change it.
- Recurring list row now shows the rule name as the title, 'category · schedule', next due (or Ended), and 'Created <date> · N transactions' (amount + pause/resume toggle on the right).
- i18n x9: repeat_name/placeholder/required/taken + recurring_created_on/recurring_transactions_count. 'npm run test:all' green (106 files / 729 tests). Verified on web at 375px (dark + light): name required + duplicate flagged; list row; edit prefill.

[2026-10-06] fix | FinlyApp/src/utils/errors.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/tests/utils/errors.test.ts, FinlyApp/tests/utils/errors.web.test.ts, docs/harnesses.md
- Stop swallowing form-save errors: handleSubmit now logs the real error (console.error) and shows a visible message. Added alertError(title, message) which uses Alert on native and window.alert on web (react-native-web's Alert is a no-op, which is why a failed save previously looked like 'nothing happened').
- Tests: errors helpers (console logging) + a web variant asserting window.alert. 'npm run test:all' green (107 files / 732 tests).

[2026-10-06] fix | FinlyApp/src/utils/errors.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/tests/utils/errors.test.ts, docs/harnesses.md
- Log the real database error: added describeError(err) which folds in err.cause (drizzle wraps the underlying SQLite error in cause). handleSubmit's catch now logs 'Transaction form submit failed: <message> → <cause>' so DB failures are diagnosable, while the user-facing alert stays generic.
- Tests: describeError (plain Error, Error with cause, non-Error). 'npm run test:all' green (107 files / 735 tests).

[2026-10-06] style | FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx
- Redesign the Recurring row order: Name → frequency summary → Next/Ended → 'Category · Created · N transactions'. The 'Next' line uses the primary (cyan) color while 'Ended' stays textSecondary; the metadata line keeps the middle-dot separators. Created date is now compact ('6 Oct 2026') so the meta line fits without truncating.
- Style-only; 'npm run test:all' green (107 files / 735 tests). Verified on web at 375px in dark + light.

[2026-10-06] style | FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx
- Transaction details: add a separator line between the Tags and Recurring rows (only the last row is borderless now) and replace the recurring pause/resume switch with the rule's name (read-only, not tappable). Removed the now-unused Switch/switchColors/handleToggleActive and ruleActive state.
- Style/UX-only; 'npm run test:all' green (107 files / 735 tests). Verified on web at 375px in dark + light.

[2026-10-06] feat | FinlyApp/src/hooks/useRecurringRuleNames.ts, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, docs/harnesses.md
- Show the recurring rule name next to the recurring icon in transaction rows (Transactions + All transactions): added a useRecurringRuleNames hook (rule id -> name) and a recurringName prop on TransactionRow, rendered as subtle textSecondary next to the repeat-outline icon. So identical recurring series can be told apart.
- Tests: TransactionGroup asserts the name renders (and is absent when not provided); screen test mocks include recurringRepository.list. 'npm run test:all' green (107 files / 737 tests). Verified on web at 375px in dark + light with two identical rules (RentA / RentB).

[2026-10-07] chore | FinlyApp/package.json, FinlyApp/package-lock.json
- Bumped Expo SDK 57 patch deps via 'npx expo install --fix': expo 57.0.26 -> ~57.0.27, expo-constants -> ~57.0.21, expo-sqlite -> ~57.0.4. 'expo install --check' reports dependencies up to date.
- Verified: 'npm run test:all' green (107 files / 737 tests, typecheck + lint); web dev boot smoke OK at localhost:8081 (0 console errors, only the pre-existing react-native-web pointerEvents deprecation warning).

[2026-10-07] feat | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/screens/RecurringScreen.test.tsx, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/database/recurringRepo.test.ts, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Added a third recurring state: a rule with no occurrence left within its end date now shows an off, disabled (dimmed) 'Ended' toggle that cannot be resumed. Derived via new isRecurrenceEnded/nextEffectiveOccurrence helpers; resumeRecurringRule refuses to reactivate an ended rule and reconciliation (listDue) skips them.
- Editing the end date into the future revives the rule and re-enables the toggle (no DB flag is persisted). Accessibility label/state now reflect Active/Paused/Ended.
- Tests (+9): recurrence util ended cases, RecurringScreen disabled toggle + inert toggling, service resume guard + edit-revival, repo listDue exclusion. 'npm run test:all' green (107 files / 746 tests). Verified on web at 375px in dark + light (ended off/dimmed/disabled; extending the end date -> Active again).

[2026-10-07] docs | docs/harnesses.md, spec/constitution/2-tech-stack.md, docs/programming-concepts.md
- Synced the harness SDK-patch line to the current expo ~57.0.27 (was ~57.0.26; applied 2026-10-07); re-confirmed 'expo install --check' up to date and expo-doctor 21/21.
- Fixed pre-existing stale version references (unrelated to the bump): tech-stack file-tree comment SCHEMA_VERSION 3 -> 4 and added gl/eu to the i18n tree (now lists 9); programming-concepts PRAGMA user_version explanation updated from SCHEMA_VERSION 3 / future-tense feature 028 to 4 / past tense.

[2026-10-07] feat | FinlyApp/src/database/migrations/004_recurring.ts, FinlyApp/src/database/drizzle/schema.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/*, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Recover a window skipped by a 'Future only' recurring edit: new nullable recurring_rules.skipped_from (migration 004 edited in place; SCHEMA_VERSION stays 4) records the earliest skipped occurrence. The edit screen re-enables 'Future + past' while it is within the end date; choosing it re-anchors the cursor at skipped_from to back-fill the missed occurrences (dedup via the unique index) and clears the record. Shortening the end date past it clears it.
- 'Future only' now shows a confirmation modal before skipping (count + start date), via a new onBeforeSubmitRule guard on the shared transaction form. Pause/resume and skip-first skips stay permanent.
- Tests (+11): recurrenceSkipWindow helper, service skip record/recover + end-date clearing, repo round-trip, edit-gate scenarios, ModifyRecurringScreen warning, drift + backup. 'npm run test:all' green (107 files / 757 tests).

[2026-10-07] fix | FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx
- Fixed a react-native-web 'Unexpected text node' console error: ConfirmationModal rendered '{message && <Text>}' which left an empty-string text node inside a View when the message was empty. Now '{message ? <Text> : null}', and the recurring skip-warning modal passes undefined (not '') when idle.
- Verified on web: the full recurring skip/recover scenario (30 -> Future-only skips Oct 1-6 with a warning -> 31 -> Future+past fills Oct 1-6 -> 37) runs with 0 console errors; npm run test:all green (107 files / 757 tests).

[2026-10-07] refactor | FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/tests/*, docs/harnesses.md
- Recurring cleanup (behavior-preserving): extracted createRecurringRule() into recurringService (both CreateRecurringScreen and AddTransactionScreen now call it instead of duplicating the schedule/next-due/create/materialize logic); added setRecurringRuleActive() (pause/resume) used by RecurringScreen; added isSkippedWindowRecoverable() shared by the edit gate and saveRecurringRuleEdit.
- recurringRepo.updateWithTags now copies every provided writable column in a loop (no 16-line if-chain; user_id excluded), and RecurringRuleInput.skipped_from is optional (createWithTags normalizes it to null), removing the null from create callers and fixtures.
- Tests (+6): createRecurringRule (create + skip-first), isSkippedWindowRecoverable; screen/service mocks updated. 'npm run test:all' green (107 files / 763 tests). Web smoke: create/pause/resume/edit with 0 console errors.

[2026-10-07] refactor | FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/src/hooks/useRecurringEditScope.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/hooks/useRecurringRuleNames.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/tests/*, docs/harnesses.md
- Recurring batch 2 (behavior-preserving): extracted the Recurring screen row into a memoized RecurringRow component; RepeatSection now reuses buildRecurrenceSchedule for its summary and reads REPEAT_MIN/MAX_INTERVAL + REPEAT_NAME_MAX_LENGTH from constants.
- Split the recurring parts out of useTransactionForm (407 lines): new useRecurringDraft (repeat state, end-date bounds, name validation, buildRecurrence) and useRecurringEditScope (recurringPastAffected + recurringSkipWindow); TransactionDraft/RecurrenceDraft moved to constants/types; useRecurringRuleNames skips setData when the names are unchanged.
- Tests (+9): RecurringRow component, useRecurringDraft, useRecurringEditScope. 'npm run test:all' green (110 files / 776 tests). Web smoke: recurring row, pause/resume, edit scope (Future + past enable) and RepeatSection summary, 0 console errors.

[2026-10-08] refactor | FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/hooks/useTransactionListScreen.tsx, FinlyApp/tests/*, docs/harnesses.md
- Deduplicated the two transaction list screens: new TransactionListBody renders the shared chrome (search bar, controls/period slots, tag filter, sectioned list/empty state, account modal, selection bar/FAB, bulk-delete modal) and builds the transaction row/section header. AllTransactionsScreen and TransactionsScreen now pass only their differing header/controls/period/extra-modals/FAB; ~80 duplicated lines removed per screen.
- The list controller stays in useTransactionListScreen (hooks may not import components, per boundaries), so renderItem/renderSectionHeader are built in the body component.
- Tests: added TransactionListBody component test; existing screen + hook tests unchanged. 'npm run test:all' green (111 files / 779 tests). Web smoke: both list screens (rows, select mode + bulk delete, period/calendar, category header) with 0 console errors.

[2026-10-08] refactor | FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/tests/database/recurringService.test.ts, docs/harnesses.md
- Recurring micro-cleanup: extracted materializeRule(rule, today) from materializeDueRecurring and scoped resumeRecurringRule to the resumed rule (other overdue rules are caught up by the app-start/foreground/midnight runs, not as a resume side effect).
- recurringRepo.setActive/reactivate/updateNextDue now delegate to a private writeRuleFields(id, patch) helper (public API unchanged); RepeatSection memoizes its frequencyLabels map per language.
- Tests: added a scoped-resume case (resuming one rule leaves other overdue rules untouched). 'npm run test:all' green (111 files / 780 tests). Web smoke: recurring pause/resume, 0 console errors.

[2026-10-08] style | FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, docs/harnesses.md
- Transaction rows (Transactions + All transactions): the recurring marker now renders after the tag chips (Category / Comment / Tags / Recurring), and its repeat-outline icon uses the app's primary token instead of textSecondary (icon only; the rule name stays subtle). Applies only to TransactionRow, which those two screens share.
- Tests (+2): recurring icon color is primary (#22D3EE); tag chips render before the recurring rule name. 'npm run test:all' green (111 files / 782 tests). Web-verified dark (#22D3EE) + light (#0891B2), 0 console errors.

[2026-10-08] style | FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, docs/harnesses.md
- Transaction rows: tags and the recurring marker now occupy separate lines. A transaction with a comment, tags and a recurring rule shows up to four stacked rows (Category / Comment / Tags / Recurring), with the recurring marker last; the tag chips wrap on their own row and the recurring marker (blue icon + subtle name) sits below.
- Tests (+1): tags and recurring render on separate rows. 'npm run test:all' green (111 files / 783 tests). Web-verified the 4-row layout (Groceries / Hello / [misc] / Tagged), 0 console errors.

[2026-10-08] style | FinlyApp/src/utils/tagFilter.ts, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/tests/utils/tagFilter.test.ts, FinlyApp/tests/component/CategoryList.test.tsx, FinlyApp/tests/component/TagFilterBar.test.tsx, docs/harnesses.md
- Tag colors are now consistent: normal tags render in the app's primary (blue) everywhere. Home's category tag chips use variant='primary' (blue) while the 'Untagged' chip stays neutral (grey); the tag filter bar (Home + both list screens) shows normal tags with primary text (All/Untagged stay secondary/grey).
- Added isUntaggedTag(tagId) to utils/tagFilter (used by CategoryList, HomeScreen and toggleTagInArray) so the 'Untagged' sentinel check is centralized (utils home so it is importable from all layers, incl. tagFilter itself).
- Tests (+4): isUntaggedTag; CategoryList (normal tag = primary, Untagged = secondary); TagFilterBar (normal = primary, Untagged = secondary). 'npm run test:all' green (113 files / 787 tests). Web-verified Home + filter bar in dark + light, 0 console errors.

[2026-10-08] style | FinlyApp/src/components/DataRow.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/016-transaction-details-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Transaction details redesign: every data row now shows a muted (textSecondary) type symbol to the left of its label (icons reused from the drawer/pickers: cash/wallet/grid/calendar/chatbubble/pricetag/repeat/image), the Recurring row is always present (rule name, read-only, or '—'), and empty Comment/Tags/Recurring show a single shared '—' placeholder.
- i18n: replaced details_no_comment + details_no_tags with a single details_none ('—') across all 9 languages (net -1 key).
- Tests (+2): Recurring row always present with the '—' placeholder for empty fields, and a symbol per row. 'npm run test:all' green (113 files / 789 tests). Web-verified details (recurring + plain) in dark + light, 0 console errors. Specs 016 + 028 + roadmap updated.

[2026-10-08] style | FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/016-transaction-details-screen/1-spec.md
- Transaction details: the Photo row is now always shown as the last row (thumbnails when a photo exists, the shared '—' placeholder when there is none), so the card is uniform for every transaction.
- Row separators are now consistent: every row has a bottom divider (Amount→...→Recurring→Photo), with the last row (Photo) borderless — including the Recurring↔Photo divider when a photo exists.
- Tests updated (photo placeholder count). 'npm run test:all' green (113 files / 789 tests). Web-verified details (no photo -> Photo '—', dividers between all rows), 0 console errors. Spec 016 updated.

[2026-10-08] style | FinlyApp/src/components/DataRow.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/016-transaction-details-screen/1-spec.md
- Transaction details: the row type symbols now use the primary color (c.primary) instead of textSecondary, for a clearer blue marker + muted label hierarchy across all rows.
- Test: the row-symbol test now also asserts the primary color (#22D3EE) and includes the always-present Photo icon (image-outline). 'npm run test:all' green (113 files / 789 tests). Web-verified dark (cyan) + light (teal), 0 console errors. Spec 016 updated.

[2026-10-08] style | FinlyApp/src/i18n/*.ts, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/016-transaction-details-screen/1-spec.md
- Transaction details: the 'Photo' row label is now plural ('Photos') in 8 languages (en/fr Photos, es/ca/gl/pt/de Fotos, eu Argazkiak; Italian keeps the invariable 'Foto'), consistent with the plural 'Tags' row. The internal key details_photo is unchanged, and the form's add_photo stays singular.
- Test updated to expect 'Photos'. 'npm run test:all' green (113 files / 789 tests). Web-verified the details row label, 0 console errors. Spec 016 updated.

[2026-10-08] feat | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/components/RecurrenceInfo.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/component/RepeatSection.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Recurring forms now show an always-present 'Summary' info block in the recurring card: the frequency/end summary, the first/next transaction date (shifts with skip-first), and how many transactions will be created on save (or 'No transactions will be created now').
- In the edit form, the 'Apply changes to' scope moved out of the footer into the recurring card, directly above the Summary block, so the block reflects the scope: Future only shows next transaction + created/skipped counts; Future + past shows 'Back-fills N missed occurrences'. The footer keeps only Delete.
- Added recurrencePreview() + resolveEditAnchor() to utils/recurrence (shared with saveRecurringRuleEdit); 5 new i18n keys across all 9 languages. Tests (+8): recurrencePreview (create/edit), RepeatSection info block. 'npm run test:all' green (113 files / 797 tests). Web-verified create + edit in dark/light.

[2026-10-08] feat | FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/utils/errors.ts, FinlyApp/src/utils/transactionSearch.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/*, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Recurring screen: added the top-right Select + Search header actions (shared useSelectAndSearch/useSelectableScreen/SelectSearchHeader). Search filters rules by name, category, comment and frequency; Select enters multi-select (rows show a checkbox, the active toggle is hidden) and bulk-deletes the selected rules via recurringRepo.deleteMany (generated transactions are kept). Added ERROR_PREFIXES.recurringDelete and 4 i18n keys x9 languages.
- Transaction search (All transactions + Transactions) now also matches the recurring rule name: matchesTransactionSearch takes a recurringName haystack, and useTransactionFilters receives recurringNames (passed from the screens).
- Tests (+4): recurringRepo.deleteMany, RecurringScreen select/bulk-delete + search (header rendered in-tree via a HeaderHost), transactionSearch recurring name. 'npm run test:all' green (113 files / 801 tests). Web-verified select/bulk-delete + search on Recurring and search-by-recurring-name on All transactions, 0 console errors.

[2026-10-08] style | FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/tests/screens/ModifyTransactionScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Modify transaction recurring notice: added a left-aligned title row (repeat-outline + the recurring_chip 'Recurring' label) above the notice text, and replaced the plain 'Edit recurring rule' text link with a full-width outlined primary button (create-outline icon + label, BUTTON_BORDER_RADIUS) matching the Details screen's Edit affordance — far more discoverable. Left-aligned the card; reused existing i18n keys.
- Tests (+2): a recurring transaction shows the notice title/text and the button navigates to ModifyRecurring with the rule id; a plain transaction hides the notice. 'npm run test:all' green (113 files / 803 tests). Web-verified at 1280px and 375px (dark), button opens the rule editor, 0 console errors.

[2026-10-08] style | FinlyApp/src/i18n/*.ts, FinlyApp/tests/screens/ModifyTransactionScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md
- Reworded the Modify-transaction recurring notice (recurring_edit_notice) in all 9 languages: 'This transaction is part of a recurring series. Saving changes only affects this transaction, not the series.' — the old 'Changes here affect only this occurrence' used 'here' directly above the Edit recurring rule button (easy to misread as pointing at the button) and English said 'occurrence' while every other language already said 'transaction'. Updated the screen test assertion and the spec 028 §7 quote. 'npm run test:all' green (113 files / 803 tests).

[2026-10-09] feat | FinlyApp/src/constants/types.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/components/TabBar.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- All transactions + Transactions screens: added a recurring view control below the sort row — All (default) / One-time / Recurring — that filters the list by whether a transaction was generated by a recurring rule (recurring_rule_id). Reused the generic TabBar (new style prop + recurringViewTabs helper); shown only when at least one loaded transaction is recurring; the account balance / category total reflects the view.
- Added RECURRING_VIEWS/RecurringView to constants/types and recurringView state to useTransactionFilters (applied in the filtered memo). New i18n keys transactions_view_all/_one_time/_recurring x9 languages.
- Tests (+7): useTransactionFilters (all/oneTime/recurring), both screens (toggle shown + filters + hidden when no recurring). 'npm run test:all' green (113 files / 810 tests). Web-verified at 375px on both screens (dark), 0 console errors.

[2026-10-09] style | FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/components/TabBar.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md
- Repositioned the recurring view control: on All transactions it now sits directly under the type tabs (header slot), and on Transactions it sits at the top above the category header. Removed the now-unused TabBar style prop. 'npm run test:all' green (113 files / 810 tests); re-verified on web at 375px, 0 console errors.

[2026-10-09] fix | FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md
- Recurring view control is now always shown on both transaction lists (like the type tabs), instead of only when the loaded transactions contained a recurring one. Previously the gate used the scoped transactions, so on the Transactions screen it appeared/disappeared per category. Removed the hasRecurring gate; selecting Recurring on a category with none now shows the normal empty state. Updated the screen tests (assert always shown) and specs 014/015. 'npm run test:all' green (113 files / 810 tests); web-verified on a non-recurring category (Clothing) at 375px.

[2026-10-10] feat | FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/{RecurringScreen,TagsScreen,CommentsScreen,CategoriesScreen,AccountsScreen}.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/*, spec/features/*, spec/constitution/3-roadmap.md, docs/harnesses.md
- Added a Select all / Deselect all toggle to the shared SelectionActionBar, on every multi-select screen (All transactions, Transactions, Recurring, Tags, Comments, Categories, Accounts). useSelectAndSearch gains allSelected(ids) + toggleSelectAll(ids); each screen passes its currently visible + selectable ids (respecting search and its filters; Accounts excludes the Total account). The action bar became two rows (toggle on top, Cancel/Delete below) so long translations fit; the toggle is disabled when nothing is visible.
- New i18n keys select_all / deselect_all (9 languages).
- Tests (+12): useSelectAndSearch (toggleSelectAll/allSelected, original tests restored), SelectionActionBar component, TransactionListBody (select-all over the filtered list), RecurringScreen and AccountsScreen (Total excluded). 'npm run test:all' green (114 files / 822 tests). Web-verified on All transactions at 375px (dark): Select all -> Delete (14) + Deselect all, Deselect all -> Delete (0), Cancel exits; 0 console errors.

[2026-10-10] style | FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/{RecurringScreen,TagsScreen,CommentsScreen,CategoriesScreen,AccountsScreen}.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/component/{SelectAllRow,TransactionListBody}.test.tsx, FinlyApp/tests/screens/{RecurringScreen,AccountsScreen}.test.tsx, spec/features/*, spec/constitution/3-roadmap.md, docs/harnesses.md
- Moved the Select all / Deselect all control out of the action bar into a new shared SelectAllRow rendered above the list (only in selection mode): a checkbox + label + visible count, styled like the row checkboxes (reads as a list action, not a hyperlink). Reverted SelectionActionBar to its single-row Cancel/Delete form and added the items_count(n) i18n key (9 languages).
- Tests: replaced the SelectionActionBar select-all tests with a SelectAllRow component test; kept the TransactionListBody/Recurring/Accounts select-all tests. 'npm run test:all' green (114 files / 821 tests). Web-verified at 375px (dark) on All transactions and Recurring; 0 console errors.

[2026-10-11] chore | FinlyApp/app.json, spec/features/010-app-logo/1-spec.md
- App display name: expo.name changed from 'FinlyApp' to 'Finly' — the launcher label on iOS/Android (and the initial web document title) — matching the Listly convention (expo.name = 'Listly'). expo.slug stays 'FinlyApp' (internal Expo project identifier, not user-visible). The in-app name was already 'Finly' (drawer title, splash, backup dialogs, Finly.db).
- Ran 'npx expo prebuild --platform android' (gitignored native project) so app_name and rootProject.name read 'Finly'; EAS builds derive it from app.json. Device label needs an EAS rebuild to show.

[2026-10-11] refactor | FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/TabBar.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/tests/component/RecurringViewChip.test.tsx, FinlyApp/tests/screens/{AllTransactionsScreen,TransactionsScreen}.test.tsx, spec/features/{014-transactions-screen-from-home,015-all-transactions-screen}/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- All transactions + Transactions: moved the recurring view out of the full-width segmented bar into a compact chip in the controls row — new RecurringViewChip (repeat icon + current value All/One-time/Recurring + chevron, opens OptionPickerModal titled with recurring_chip). The controls row is now a horizontal ScrollView that scrolls when it does not fit; the category pill gained a chevron-down. Removed the now-unused recurringViewTabs helper from TabBar.
- Tests: new RecurringViewChip test; rewrote the recurring-view cases in both screen tests (chip -> picker -> filter). 'npm run test:all' green (115 files / 823 tests). Web-verified on All transactions at 375px (dark): header shows only the type tabs, the chip filters the list (One-time hides the recurring rows, balance updates), 0 console errors.

[2026-10-11] fix | FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md
- Controls-row chips ScrollView on All transactions + Transactions now shows the horizontal scrollbar on web (showsHorizontalScrollIndicator={isWeb} + web content padding-bottom), mirroring TagFilterBar. Previously showsHorizontalScrollIndicator={false} hid the scrollbar on react-native-web, so a narrow window (e.g. German) had no way to reach the trailing chips with a mouse; native (touch) was unaffected. Verified on web at 375px: the row scrolls (scrollWidth 378 > clientWidth 343, scrollbar-width thin, scrollLeft moves).

[2026-10-11] docs | spec/constitution/7-platform-differences.md, spec/constitution/4-design-system.md
- Documented the horizontal-scroll convention in the constitution. 7-platform-differences: new 'Horizontal scroll rows (web scrollbar)' section + Rule 6 — use showsHorizontalScrollIndicator={isWeb} plus a web-only content paddingBottom, because react-native-web hides the scrollbar when the indicator is false (so overflow is unreachable with a mouse on web); reference TagFilterBar and the transaction controls rows. Its platform-guard Pattern and Rules now use the centralized isWeb/isAndroid helpers (src/utils/platform.ts) instead of Platform.OS. 4-design-system: Layout & Spacing points to the convention.

[2026-10-11] docs | spec/constitution/7-platform-differences.md, docs/programming-concepts.md
- Generalized the scroll documentation. 7-platform-differences: the 'Horizontal scroll rows' subsection became 'Scrolling (native vs web)' with a general ruling table (how you scroll, scrollbar persistence, and whether vertical/horizontal overflow is reachable without a scrollbar on each platform) plus 4 rules — never hide a scroll indicator on web (suppress only on native via isWeb), horizontal scrollers must show the scrollbar on web (the wheel cannot scroll them), horizontal rows add web-only content paddingBottom, and the reference implementations. Rule 6 generalized to 'Overflow on web'. programming-concepts: new 'ScrollView / overflow' UI-components entry (native transient indicator vs web themed scrollbar + the vertical/horizontal nuance).

[2026-10-11] docs | spec/features/028-recurring-transactions/1-spec.md, FinlyApp/src/i18n/en.ts, FinlyApp/tests/{component/RepeatSection.test.tsx,screens/ModifyRecurringScreen.test.tsx,screens/ModifyTransactionScreen.test.tsx,screens/RecurringScreen.test.tsx}
- Documented the recurring lexicon: new '## Terminology' section in spec 028 defining recurring rule (entity), occurrence (a scheduled date/slot), transaction (a record), create/materialize, next due, skipped, missed, and paused/active/ended — with the rule of thumb 'dates are occurrences, records are transactions' and 'Recurring' as the feature name vs 'recurring rule' as the entity.
- Applied it to the English copy (Option A, English-first): the entity is now 'recurring rule' (New/Edit/Add/Delete/Search/empty + name errors), the edit notice says 'created by a recurring rule … not the rule' (was 'series'), the back-fill line reads 'Adds N missed transactions' (was 'Back-fills … occurrences'), the past-scope hint 'adds the missed ones' (was 'creates missed occurrences'), and the Summary 'Next:' line matches the rule row. Other 8 languages follow once the wording is final. Tests asserting the old strings updated; test:all green (115 files / 823 tests).

[2026-10-11] refactor | FinlyApp/src/i18n/{en,es,ca,gl,eu,fr,de,pt,it}.ts, FinlyApp/src/components/RepeatSection.tsx, spec/features/028-recurring-transactions/1-spec.md
- Recurring terminology, applied to all 9 languages: the entity is now 'recurring rule' (create/edit/add/delete/empty/search + the name errors), the edit notice says 'created by a recurring rule … not the rule' (was 'series'), the back-fill line reads 'Adds N missed transactions' (was 'Back-fills … occurrences'), the past-scope hint 'adds the missed ones' (was 'creates missed occurrences'), and the Summary 'Next:' line matches the rule row. Languages where the rule noun was the 'recurrence' word (ca/fr/de) were aligned to the 'rule' noun used in the bulk delete.
- Cleanup: removed the dead repeat_toggle key (defined in all 9 files, used nowhere) and renamed repeat_first_occurrence -> repeat_first_transaction (its value was already 'First transaction'; RepeatSection updated).
- Spec 028 §7: fixed two stale UI quotes (the back-fill line and the notice). i18n parity + test:all green (115 files / 823 tests).

[2026-10-11] refactor | FinlyApp/src/i18n/{en,es,ca,gl,eu,fr,de,pt,it}.ts
- Reworded the 'Future only' skip-confirmation modal (recurring_skip_warning_message) in all 9 languages: the skip clause now says 'No transactions will be created for them now. You can add them later with Future + past.' (replacing the old em-dash clause). This uses the lexicon correctly (occurrences are skipped, transactions are created) and swaps the em dash (the only one in the UI copy) for a plain period. The modal itself is kept (active confirmation plus the skip start date); title and confirm are unchanged. i18n parity and test:all green (115 files / 823 tests).

[2026-10-11] style | FinlyApp/src/components/RecurringRow.tsx
- Recurring screen rows now use the same color hierarchy as the Summary block (RecurrenceInfo): the frequency summary line is primary (weight 500) instead of textSecondary, and the next-due line is normal text (text) instead of primary (Ended stays dimmed textSecondary). So each row reads name (text) > frequency (primary) > Next (text) > meta (textSecondary), mirroring the edit screen. No test/spec change; test:all green (115 files / 823 tests); web-verified (freq #22D3EE, Next #E2E8F0, meta #94A3B8).

[2026-10-11] style | FinlyApp/src/components/RecurringRow.tsx
- Recurring screen rows: the rule name is now fontWeight 600 (was 500), matching the design-system 'names' weight and the AccountScreen list-name convention (fs15 / 600 / text), so the title reads as the clear headline over the primary-colored frequency line. test:all green (115 files / 823 tests).

[2026-10-12] chore | FinlyApp/package.json, FinlyApp/package-lock.json, docs/harnesses.md
- Bumped the Expo SDK 57 patch deps via 'npx expo install --fix': expo ~57.0.27 to ~57.0.28, expo-sharing ~57.0.22 to ~57.0.23, expo-splash-screen ~57.0.9 to ~57.0.10 (JS-level patches within SDK 57, no native regeneration needed). 'npx expo install --check' now reports dependencies up to date and expo-doctor 21/21.
- Synced the harness SDK-patch line to expo ~57.0.28 (was ~57.0.27; applied 2026-10-12). Checked for other version references: the READMEs, AGENTS.md, 2-tech-stack.md, 3-roadmap.md and programming-concepts.md mention only 'SDK 57' (no patch), so they stay. test:all green (115 files / 823 tests); web boot check OK, 0 console errors.

[2026-10-12] feat | FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/screens/{AllTransactionsScreen,TransactionsScreen}.tsx, FinlyApp/src/constants/types.ts, FinlyApp/src/utils/recurringSort.ts, FinlyApp/src/i18n/*.ts, FinlyApp/tests/*, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Recurring screen: added sorting via a horizontally scrollable SortToggle row below the search bar - Next due (default, ascending), Name, Amount, Created. Each field has a natural default direction (next due/name ascending, amount/created descending) and tapping the active field flips it; sorting is session-only. New utils/recurringSort.ts (sortRecurringRules + defaultRecurringSortDirection) and RECURRING_SORT_BY in constants/types; 4 new i18n keys x9 languages.
- Generalized SortToggle to a generic fields list (SortField<T>) plus transactionSortFields/recurringSortFields helpers; the transaction screens pass their date/amount fields (behavior unchanged).
- Tests (+7): recurringSort helper, SortToggle (updated for fields), RecurringScreen reorder. test:all green (116 files / 830 tests). Web-verified: the 4 fields render, the active field is primary, pressing a field reorders (Amount desc/asc flips the order), 0 console errors.

[2026-10-12] style | FinlyApp/src/screens/RecurringScreen.tsx
- Recurring sort row: centered horizontally (sortRowContent gains flexGrow 1 + justifyContent center, so it centers when it fits and still scrolls when it does not) and given a SECTION_GAP (16) top gap below the header/search bar - reusing the documented section spacing constant. test:all green (116 files / 830 tests); web-verified (centered, 16px gap), 0 console errors.

[2026-10-12] feat | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceSummary.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/screens/{CreateRecurringScreen,ModifyRecurringScreen,AddTransactionScreen}.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/*, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Recurring rules (monthly/yearly) gained a Last day of the month option: buildRecurrenceSchedule(..., lastDay) anchors the rule on the 31st (which clamps to each month's last day) and moves the start to the last day of the start month, so the first occurrence is that last day. A checkbox in RepeatSection (shown only for monthly/yearly) drives it; the edit form derives it from day_of_month === 31. No schema change (a 31 anchor is the same schedule).
- The summary reads Every month on the last day / Every year on the last day of <month> (3 new i18n keys x9 languages). lastDay is threaded through RecurrenceDraft, createRecurringRule and saveRecurringRuleEdit; the end-date minimum accounts for the last-day first occurrence.
- Tests (+8): buildRecurrenceSchedule last-day + clamp, recurrenceSummary last-day wording, RepeatSection checkbox, useRecurringDraft last-day bounds, recurringService last-day create. test:all green (116 files / 838 tests). Web-verified: the checkbox + summary (Every month on the last day, First transaction: October 31, 2026), 0 console errors.

[2026-10-12] refactor | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/hooks/useTransactionForm.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Decouple recurring rules from the add-transaction form: Add transaction now always saves a single plain transaction, and rules are created only from the Recurring screen's create flow.
- `RepeatSection` drops the enable toggle (always rendered in rule mode); `useRecurringDraft` and `useTransactionForm` drop `repeatEnabled`/`setRepeatEnabled` and make `onSubmit` optional; Create/Modify recurring screens drop the no-op `onSubmit`.
- Update spec 028 (the Repeat section belongs to the recurring create/edit form, not the add-transaction form) and the roadmap entry.

[2026-10-12] docs | spec/features/028-recurring-transactions/1-spec.md
- Normalize the placeholder markup in spec 028: the three HTML-escaped angle brackets (`&lt;date&gt;`, `&lt;month&gt;`) are now backticked literals (`<date>`, `<month>`), matching the repo convention (`<id>`, `<Modal>`, `<start>`) and still rendering correctly in Markdown.

[2026-10-13] feat | FinlyApp/src/components/{TransactionForm,DaySelector,RepeatSection}.tsx, FinlyApp/src/hooks/{useRecurringDraft,useTransactionForm}.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/{utils/recurrence.test.ts,database/recurringService.test.ts,hooks/useRecurringDraft.test.tsx,hooks/useTransactionForm.test.tsx,component/RepeatSection.test.tsx,component/TransactionForm.test.tsx}, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md
- The recurring form's date field is now a **Start date** that accepts any date (past, present or future): in rule mode the day picker passes `maxDate = null`, while the plain add/modify transaction date picker stays "today or past". `DaySelector` gained an optional `title` prop (default "Day"); new `repeat_start_date` key x9 languages.
- Removed the "Skip the first occurrence" option (superseded by choosing the start date directly): dropped `repeatSkipFirst` from `useRecurringDraft`/`useTransactionForm`, `skipFirst` from `RecurrenceDraft`, `createRecurringRule` and `recurrencePreview`, the checkbox and `skipFirstRow` style from `RepeatSection`, and the `repeat_skip_first` key x9.
- Updated the affected tests and specs (028 §5 + acceptance + terminology, 6-screens date bounds, roadmap).

[2026-10-13] fix | FinlyApp/src/database/recurringService.ts, FinlyApp/src/hooks/{useTransactionForm,useRecurringEditScope}.ts, FinlyApp/src/components/{RepeatSection,TransactionForm}.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/{database/recurringService.test.ts,component/RepeatSection.test.tsx,component/TransactionForm.test.tsx,hooks/useTransactionForm.test.tsx}, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Fix editing the start date of a recurring rule that was created with a future date: such a rule has never generated or skipped an occurrence (its cursor still equals its start), so it now re-anchors from the new schedule's start. Moving the start to today makes it due and generates today's occurrence; previously the stale future cursor floored the new schedule, so the edit was a no-op (the Summary "Next:" stayed at the old date and nothing was generated).
- Applied the same "fresh rule" cursor in `saveRecurringRuleEdit`, the Repeat section preview, `useRecurringEditScope` (missed window) and the Modify screen's skip warning. A rule that already generated transactions keeps the cursor floor; moving its start date earlier now shows a hint (`repeat_start_earlier_hint`, x9) that past occurrences are not recreated.
- Tests (+6): recurringService fresh-rule re-anchor (to today and to a past date), RepeatSection re-anchor + hint, useTransactionForm `ruleUnmaterialized`/`ruleStartMovedEarlier`; spec 028 and roadmap updated.

[2026-10-13] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/components/{RepeatSection,TransactionForm}.tsx, FinlyApp/src/hooks/{useTransactionForm,useRecurringEditScope}.ts, FinlyApp/src/i18n/*.ts, FinlyApp/tests/{utils/recurrence.test.ts,database/recurringService.test.ts,database/recurringService.preview.test.ts,component/recurringSummary.test.tsx,component/RepeatSection.test.tsx,component/TransactionForm.test.tsx,hooks/recurringEditGate.test.tsx,hooks/useRecurringEditScope.test.tsx,screens/ModifyRecurringScreen.test.tsx}, spec/features/028-recurring-transactions/1-spec.md, docs/programming-concepts.md, docs/harnesses.md
- Fix "Future only" edit anchoring: it now anchors the new schedule at the first occurrence **on/after today** instead of the rule's stale cursor (`next_due`). So a timing change (e.g. monthly -> daily) takes effect from today, not at the old next occurrence. Today's occurrence is not re-counted when it already exists: `resolveEditAnchor`/`recurrencePreview` accept the rule's `previousSchedule`, and the form passes it (RepeatSection/TransactionForm).
- Consistency fixes: `useRecurringEditScope` now receives `lastDay` (correct "Future + past" gate and missed window for last-day rules); the unused `recurringSkipWindow` return was removed (the skip-warning stays in `ModifyRecurringScreen`, which already builds the schedule with `lastDay`).
- Clearer copy (x9): the scope hint now says it also updates already-created transactions and fills missed occurrences without changing/deleting dates; the rule hint now reads "Changing the start date doesn't add earlier transactions.".
- Docs: spec 028 §7 rewritten (cursor & edit semantics + an edit-scenario matrix), §5 future-start bullet, terminology (Cursor row) and acceptance; programming-concepts gained Occurrence vs transaction, Cursor (`next_due`), Future start date, Edit scope, Fresh rule and Recoverable skip window; harnesses test table updated.
- Tests (+26): pure `resolveEditAnchor`/`recurrencePreview` matrix, `recurringService` edit-scenario matrix (denser schedule from today, no re-count), new `recurringService.preview.test.ts` (Summary <-> save invariant), new `recurringSummary.test.tsx` (Summary wording), gate fresh-rule rows, and `ModifyRecurringScreen` fresh-rule + hint coverage.

[2026-10-13] fix | FinlyApp/src/components/BarChart.tsx, FinlyApp/tests/component/BarChart.test.tsx, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md, spec/constitution/4-design-system.md
- The Home bar chart now always shows the period total, centered above the bar with the same style as the donut centre (`c.text`, weight 700, `fs(18)` base auto-fit to the chart width measured via `onLayout`). Previously the total was rendered only when there were no transactions (small `textSecondary` text below the bar), so a period with data showed only the legend percentages and no amount.
- Added `tests/component/BarChart.test.tsx` (total with data, total with no data, legend rows with percentages).
- Updated the 001-home-screen spec (item 6 + acceptance) and the roadmap 001 entry; added "BarChart total" to the design-system `fs(18)` chart-centre-text row.

[2026-10-13] refactor | FinlyApp/src/utils/{recurrence,recurrenceSummary}.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/hooks/{useRecurringDraft,useTransactionForm}.ts, FinlyApp/src/screens/{RecurringScreen,ModifyRecurringScreen}.tsx, FinlyApp/tests/utils/recurrence.test.ts
- Consolidated the recurring edit logic: new pure helpers in `utils/recurrence.ts` - `isRuleUnmaterialized` (the single definition of a "fresh"/not-yet-started rule), `ruleEditCursor` (fresh rules anchor on the new schedule's start) and `planEdit` (one function returning `nextDue` + `skippedFrom` + `skipWindow` + the Summary preview). Both `saveRecurringRuleEdit` and the form now call `planEdit`, removing the 3-way duplication and the risk of the UI preview drifting from the write.
- `buildRecurrenceSchedule` now accepts a `Date | string | null` end date (normalized internally), so callers drop the `endDate ? toDateOnly(endDate) : null` boilerplate.
- Shared `recurrenceFrequencyLabels(labels)` helper (used by the frequency chips and the rules list); added `RecurrenceSpec` type shared by `RecurrenceDraft` and `RecurringEditRecurrence`; fixed a stale "skip-first" comment.
- Tests (+7): `planEdit` and `ruleEditCursor` unit tests; renamed a stale test. No behavior change - the existing recurring suites stay green (119 files / 878 tests).

[2026-10-13] fix | FinlyApp/src/utils/errors.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/utils/{errors,errors.web}.test.ts
- Data (settings) feedback was invisible on web: `react-native-web`'s `Alert` is a no-op and `DataScreen` called `Alert.alert` directly, so export/import/delete success and error messages were silently swallowed. Added a web-aware `alertInfo` (sharing the `window.alert` fallback with `alertError`) and routed those messages through it; the Android-only download/share sheet keeps its raw `Alert`.
- Tests: `alertInfo` cases in errors.test.ts plus a new errors.web.test.ts covering the web fallback.

[2026-10-13] refactor | FinlyApp/src/utils/tagFilter.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/components/{TransactionListBody,ConfirmationModal}.tsx, FinlyApp/src/components/BulkDeleteConfirmationModal.tsx (removed), FinlyApp/src/screens/{CommentsScreen,RecurringScreen,TagsScreen}.tsx, FinlyApp/tests/database/helpers/sqliteHarness.ts, FinlyApp/tests/utils/tagFilter.test.ts
- Added `matchesTagFilter(activeTagIds, transactionTagIds)` to utils/tagFilter.ts (untagged sentinel + regular-id OR, empty = match all). AppContext and useTransactionFilters now share it instead of keeping two copies of the same rule that could drift.
- Removed the redundant `BulkDeleteConfirmationModal` (a pure pass-through to `ConfirmationModal` with identical props); its 4 call sites (TransactionListBody, Comments, Recurring, Tags) use `ConfirmationModal` directly.
- Extracted `tests/database/helpers/sqliteHarness.ts` (`initSqliteHarness` + `bootSqliteDb`): the schema/seed/repo boot shared by recurringRepo, recurringService and recurringService.preview tests. The per-file `vi.mock` blocks stay (hoisting).
- Tests: `matchesTagFilter` cases.

[2026-10-13] refactor | FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/tests/utils/recurrenceInfo.test.ts
- Extracted the recurring Summary-block wording into a new pure, testable `recurrenceInfoLines(schedule, options, language)` (`utils/recurrenceInfo.ts`): the frequency summary line, the first/next transaction line and the create/skipped/back-fill details. It goes through `planEdit` exactly like `saveRecurringRuleEdit`, so the form's preview can't drift from the write.
- `RepeatSection` now only builds the schedule + cursor and renders `<RecurrenceInfo {...info} />`, dropping the inline `planEdit`/`recurrencePreview`/`formatDateLong` orchestration (~25 fewer lines, fewer imports).
- Tests (+6): `recurrenceInfoLines` create (past/future start), edit Future only (skipped window), Future + past (back-fill), denser schedule from today, and a localized case. No behavior change.

[2026-10-13] fix | FinlyApp/src/i18n/*.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/screens/DataScreen.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- The Settings > Data delete rows now account for recurring rules: "Delete all transactions" says accounts/categories/tags/recurring rules are kept (the implementation already kept them — only transactions are deleted), while "Delete all data" and "Reset to factory state" say recurring rules are deleted (already implemented in `clearDataKeepSettings`/`resetDatabase`, which delete `recurring_rules` + `recurring_rule_tags`).
- "Delete all transactions" now also requires the typed DELETE confirmation (2-step, like "Delete all data" and "Reset to factory state"), so an accidental tap cannot wipe all history.
- Updated the 5 affected messages in all 9 languages; spec 003 (§6.1 double confirmation + recurring wording, §6.2/§6.3 wording, acceptance) and the roadmap entry; removed the spec's non-existent "All data deleted" success alert. DataScreen test updated for the new typed step.

[2026-10-13] feat | FinlyApp/src/components/RecurringStatusChip.tsx FinlyApp/src/screens/RecurringScreen.tsx FinlyApp/src/components/RecurringRow.tsx FinlyApp/src/utils/recurrence.ts FinlyApp/src/constants/types.ts FinlyApp/src/i18n/en.ts FinlyApp/src/i18n/es.ts FinlyApp/src/i18n/ca.ts FinlyApp/src/i18n/gl.ts FinlyApp/src/i18n/eu.ts FinlyApp/src/i18n/fr.ts FinlyApp/src/i18n/de.ts FinlyApp/src/i18n/pt.ts FinlyApp/src/i18n/it.ts FinlyApp/tests/utils/recurrence.test.ts FinlyApp/tests/component/RecurringStatusChip.test.tsx FinlyApp/tests/screens/RecurringScreen.test.tsx spec/features/028-recurring-transactions/1-spec.md spec/constitution/3-roadmap.md
- Add a `RecurringStatusChip` status filter (All / Active / Paused / Ended, multi-select, session-only) to the Recurring list.
- Add `recurringStatus(rule, today)` in `utils/recurrence.ts` (ended wins over the active flag) and use it in `RecurringRow`.
- Add a session-only `statusFilter` to `RecurringScreen`, composed with search and sort; the chip renders in the sort row.
- Add the `recurring_status_title` string to the 9 languages.
- Add tests for `recurringStatus`, `RecurringStatusChip` and the screen status filter.

[2026-10-13] style | FinlyApp/src/screens/RecurringScreen.tsx
- Add an 8px gap in the Recurring sort row so the status chip matches the spacing of the transaction screens.

[2026-10-13] feat | FinlyApp/src/utils/recurringFilter.ts FinlyApp/src/screens/RecurringScreen.tsx FinlyApp/tests/utils/recurringFilter.test.ts FinlyApp/tests/screens/RecurringScreen.test.tsx spec/features/028-recurring-transactions/1-spec.md spec/constitution/3-roadmap.md
- Add an All / Expenses / Income `TabBar` and an account selector (`AccountTrigger` + account modal, Total = all accounts) to the Recurring screen, filtering the rules by type and account.
- Add `utils/recurringFilter.ts` (`filterRecurringRules`) as the shared filter; the Recurring screen composes it with the status filter, search and sort.
- Add tests for `filterRecurringRules` and the Recurring screen type/account filters; update spec 028 §6 + acceptance and the roadmap entry.

[2026-10-13] style | FinlyApp/src/screens/RecurringScreen.tsx
- Move the Recurring separator line below the sort row so the account selector and sort controls read as one group, matching the controls separator of the transaction screens; the Select all row now sits below the line.

[2026-10-14] feat | FinlyApp/src/database/schemas.ts FinlyApp/src/database/configDefaults.ts FinlyApp/src/database/repositories/configRepo.ts FinlyApp/src/screens/settings/PersonalizationScreen.tsx FinlyApp/src/components/TransactionForm.tsx FinlyApp/src/utils/defaultAccount.ts FinlyApp/src/screens/AddTransactionScreen.tsx FinlyApp/src/screens/CreateRecurringScreen.tsx FinlyApp/src/i18n/en.ts FinlyApp/src/i18n/es.ts FinlyApp/src/i18n/ca.ts FinlyApp/src/i18n/gl.ts FinlyApp/src/i18n/eu.ts FinlyApp/src/i18n/fr.ts FinlyApp/src/i18n/de.ts FinlyApp/src/i18n/pt.ts FinlyApp/src/i18n/it.ts FinlyApp/tests/component/helpers/configStub.ts FinlyApp/tests/component/TransactionForm.test.tsx FinlyApp/tests/screens/PersonalizationScreen.test.tsx FinlyApp/tests/database/configDefaults.test.ts FinlyApp/tests/utils/defaultAccount.test.ts spec/features/003-settings-screen/1-spec.md spec/constitution/3-roadmap.md
- Add a "Recurring screen" section to Personalization: a default account (`recurringDefaultAccountId`, independent of the Add-transaction default) plus Labels/Comments optional fields (`recurringShowLabels`/`recurringShowComments`; no Photo, a rule has none).
- Make the recurring rule form (create/edit) honour the recurring flags, leaving the plain transaction form on the Add-transaction flags.
- Add `utils/defaultAccount.ts` (`resolveDefaultAccountId`), shared by the add and recurring forms.
- Name the Personalization sections after their screens ("Add transaction screen", "Recurring screen").
- Add tests for the new config keys, the rule-mode flags, the Personalization section and the account resolver; update spec 003 + roadmap.

[2026-10-14] refactor | FinlyApp/src/constants/types.ts FinlyApp/src/database/helpers.ts FinlyApp/src/utils/defaultAccount.ts
- Move the isTotalAccount predicate to constants/types.ts (still re-exported from database/helpers) so the new utils/defaultAccount.ts can use it without crossing the utils -> database value-import boundary.

[2026-10-14] feat | FinlyApp/src/database/schemas.ts FinlyApp/src/database/configDefaults.ts FinlyApp/src/database/repositories/configRepo.ts FinlyApp/src/screens/settings/PersonalizationScreen.tsx FinlyApp/src/components/TransactionForm.tsx FinlyApp/src/screens/CreateRecurringScreen.tsx FinlyApp/src/utils/formFieldVisibility.ts FinlyApp/src/i18n/en.ts FinlyApp/src/i18n/es.ts FinlyApp/src/i18n/ca.ts FinlyApp/src/i18n/gl.ts FinlyApp/src/i18n/eu.ts FinlyApp/src/i18n/fr.ts FinlyApp/src/i18n/de.ts FinlyApp/src/i18n/pt.ts FinlyApp/src/i18n/it.ts FinlyApp/tests/component/helpers/configStub.ts FinlyApp/tests/component/TransactionForm.test.tsx FinlyApp/tests/screens/PersonalizationScreen.test.tsx FinlyApp/tests/database/configDefaults.test.ts FinlyApp/tests/utils/formFieldVisibility.test.ts spec/features/003-settings-screen/1-spec.md spec/constitution/3-roadmap.md
- Make the form optional-field flags per screen: Add, Modify, New recurring rule and Edit recurring rule each have their own (`modifyShow*`, `editRecurringShow*` added; the create-rule keys renamed from `recurring*` to `createRecurring*`).
- Add `utils/formFieldVisibility.ts` (`formFieldVisibility` + `FormMode`), used by `TransactionForm` to resolve the flags from the mode derived from `transactionId` / `initialRuleNextDue`.
- Add "Modify transaction" and "Edit recurring rule" sections to Personalization (optional fields only, no Default account) and reuse the screens' own titles for the section headers; remove the now-unused `settings_add_transaction`/`settings_recurring` strings from the 9 languages.
- Add tests for the visibility mapping, the per-screen flags, the section toggles and the config sanitizer; update spec 003 + roadmap.

[2026-10-14] test | FinlyApp/tests/database/upgrade.test.ts
- Add an upgrade battery for a v2.1.0 (schema 3) database: it builds the frozen 001-003 shape with data and non-default config, runs the real initDatabase, and asserts the migration to schema 4, byte-identical legacy rows, preserved config plus defaulted new keys, repository reads, a no-op reconciliation, the backup round-trip, idempotency and post-upgrade rule creation.

[2026-10-14] chore | FinlyApp/app.json
- Bump the release to 2.2.0 (version and iOS buildNumber) and android.versionCode to 3, so the update installs over 2.1.0.

[2026-10-14] chore | FinlyApp/package.json
- Align package.json's version with the release (2.1.0 to 2.2.0); EAS reads app.json, so this is metadata only.

[2026-10-14] chore | FinlyApp/package-lock.json
- Sync the lockfile's root version to 2.2.0 (metadata only; no dependency changes).

[2026-10-14] style | FinlyApp/src/components/RecurringRow.tsx FinlyApp/tests/component/RecurringRow.test.tsx FinlyApp/tests/screens/RecurringScreen.test.tsx
- Split the Recurring rule row's meta line into two - 'Category - N transactions' then 'Created <date>' (no time) - so the creation info is no longer clipped.

[2026-10-14] feat | FinlyApp/src/components/SortRow.tsx FinlyApp/src/components/SortToggle.tsx FinlyApp/src/constants/types.ts FinlyApp/src/utils/tagSort.ts FinlyApp/src/utils/commentSort.ts FinlyApp/src/database/repositories/transactionRepo.reads.ts FinlyApp/src/screens/TagsScreen.tsx FinlyApp/src/screens/CommentsScreen.tsx FinlyApp/src/screens/RecurringScreen.tsx FinlyApp/src/i18n/en.ts FinlyApp/src/i18n/es.ts FinlyApp/src/i18n/ca.ts FinlyApp/src/i18n/gl.ts FinlyApp/src/i18n/eu.ts FinlyApp/src/i18n/fr.ts FinlyApp/src/i18n/de.ts FinlyApp/src/i18n/pt.ts FinlyApp/src/i18n/it.ts FinlyApp/tests/database/contractSuite.ts FinlyApp/tests/database/contractTypes.ts FinlyApp/tests/screens/TagsScreen.test.tsx FinlyApp/tests/screens/CommentsScreen.test.tsx FinlyApp/tests/utils/tagSort.test.ts FinlyApp/tests/utils/commentSort.test.ts spec/features/018-tag-management/1-spec.md spec/features/027-comments-management/1-spec.md spec/constitution/3-roadmap.md
- Add a session-only sort strip (`SortToggle` inside a shared `SortRow`) to the Tags and Comments screens.
- Tags: sort by name / created / usage, and each row now shows "Used in N transactions" (new `countByTagIdsMap` query).
- Comments: sort by name / last used / usage, and each row now shows "Last used <date>" (`getDistinctComments` returns `lastUsed = MAX(date)`).
- Extract `components/SortRow.tsx` (also used by Recurring) and rename `comments_used_in` to the shared `used_in_transactions` across the 9 languages.
- Add sort utils (`tagSort`, `commentSort`) with tests, screen sort tests and contract coverage (lastUsed + countByTagIdsMap); update spec 018/027 + roadmap.

[2026-10-14] style | FinlyApp/src/components/SortRow.tsx
- Move the sort strip's separator and padding onto a wrapper view and give the content more vertical padding, so the strip reads as one balanced, centred block on the Tags and Comments screens.

[2026-10-14] feat | FinlyApp/src/constants/types.ts FinlyApp/tests/screens/TagsScreen.test.tsx spec/features/018-tag-management/1-spec.md spec/constitution/3-roadmap.md
- Raise the tag cap from 50 to 100 (MAX_TAGS); every string is parameterized so only the constant, the spec, the roadmap and one test assertion change.

[2026-10-14] docs | spec/features/027-comments-management/1-spec.md
- Record that comments have no count cap (unlike tags) - they are derived from transaction descriptions, so only the per-comment length limit applies.

[2026-10-14] feat | FinlyApp/src/screens/TagsScreen.tsx FinlyApp/src/screens/CommentsScreen.tsx FinlyApp/src/i18n/en.ts FinlyApp/src/i18n/es.ts FinlyApp/src/i18n/ca.ts FinlyApp/src/i18n/gl.ts FinlyApp/src/i18n/eu.ts FinlyApp/src/i18n/fr.ts FinlyApp/src/i18n/de.ts FinlyApp/src/i18n/pt.ts FinlyApp/src/i18n/it.ts FinlyApp/tests/screens/TagsScreen.test.tsx spec/features/018-tag-management/1-spec.md spec/features/027-comments-management/1-spec.md spec/constitution/3-roadmap.md
- Add a Created <date> line to each Tags row (tags_created_on) so the Created sort is visible.
- Scope the usage line per screen: tags_used_in (feminine participle, correct for etiqueta) and comments_used_in (masculine), replacing the shared used_in_transactions.

[2026-10-14] fix | FinlyApp/src/database/repositories/recurringRepo.ts FinlyApp/src/utils/recurrence.ts FinlyApp/src/utils/recurrenceInfo.ts FinlyApp/src/components/RepeatSection.tsx FinlyApp/src/components/TransactionForm.tsx FinlyApp/src/screens/ModifyRecurringScreen.tsx FinlyApp/tests/utils/recurrenceInfo.test.ts FinlyApp/tests/database/recurringRepo.test.ts FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx spec/features/028-recurring-transactions/1-spec.md spec/constitution/3-roadmap.md
- The edit form's back-fill Summary counted every occurrence in the window, including ones already generated, so 'Adds 3 missed transactions' could create only 2.
- ModifyRecurringScreen now loads the rule's existing occurrence dates (recurringRepo.listOccurrenceDates) and the preview subtracts them, so the Summary matches the save.

[2026-10-14] style | FinlyApp/src/screens/ModifyRecurringScreen.tsx
- Remove the doubled footer margin on the Edit recurring rule screen (24 + 24 on top of the comment section's 16), so the gap above Delete matches the other sections instead of ~84px.

[2026-10-14] style | FinlyApp/src/navigation/AppNavigator.tsx
- Use the edit glyph (create-outline) for every Modify* screen title - ModifyTag, ModifyAccount, ModifyCategory, ModifyComment and ModifyRecurring joined ModifyTransaction - so the header matches the edit buttons that open them (the recurring-notice and details Edit buttons already used create-outline).

[2026-10-14] style | FinlyApp/src/components/SortRow.tsx FinlyApp/src/screens/CommentsScreen.tsx FinlyApp/tests/screens/CommentsScreen.test.tsx spec/features/027-comments-management/1-spec.md
- Make the bordered SortRow band symmetric (paddingTop 12 + paddingBottom 12) so the sort labels sit perfectly centred between the counter and the separator, matching the Recurring controls band.
- Keep the Comments counter visible when the list is empty ("0 comments"), so the Comments sort section has the same layout as the Tags screen in every state.

[2026-10-14] feat | FinlyApp/src/components/DataRow.tsx FinlyApp/src/screens/TransactionDetailsScreen.tsx FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx spec/features/028-recurring-transactions/1-spec.md spec/constitution/3-roadmap.md
- DataRow gained an optional onPress (rendering the row as a button), and the transaction-details Recurring row now opens the rule's edit screen directly with a create-outline affordance when the transaction belongs to a rule.

[2026-10-14] feat | FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/i18n/{en,es,ca,gl,eu,fr,de,pt,it}.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/screens/ModifyTransactionScreen.test.tsx
- The modify transaction form now refreshes when a rule edit rewrites its row while the form is open (detected via `updated_at`): an untouched form silently adopts the new values, while a dirty form keeps the user's draft and shows a notice with a "Use the rule's values" button that adopts the rule's values.
- `useTransactionForm` exposes `isDirty` (diffed against the values the form opened with) and `TransactionForm` forwards it through `onDirtyChange`; `ModifyTransactionScreen` remounts the form (key bump) to adopt, or shows the notice otherwise.
- Added `recurring_updated_notice` and `recurring_use_rule_values` to all 9 languages.

[2026-10-14] refactor | FinlyApp/src/hooks/useExternalRowRefresh.ts, FinlyApp/src/utils/arrays.ts, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/hooks/useRecurringEditScope.ts, FinlyApp/tests/hooks/useExternalRowRefresh.test.tsx
- Extracted the modify form's "row rewritten underneath an open form" logic from `ModifyTransactionScreen` into `hooks/useExternalRowRefresh.ts` (`formKey` remount / `updated` warning / `adopt`), now unit-tested with `renderHook`.
- Added `utils/arrays.ts#areIdListsEqual` and reused it for the tag-id comparison in `useTransactionForm` and `useRecurringEditScope` (previously duplicated).
- A non-recurring transaction (which has no notice to show) now always adopts the refreshed row instead of silently keeping stale values.

[2026-10-14] fix | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/CommentInput.tsx
- The shared transaction form (Add/Modify transaction, New/Edit recurring rule) now scrolls its submit button above the keyboard when the **Comment** field (the bottom-most input) is focused; the reveal is re-run on `onLayout`/`keyboardDidShow` so it lands after the keyboard resize settles, and the content bottom padding grew 48 → 112 px for a clear gap.
- Focusing any other field (recurring Name, Amount, Account, Category) does not scroll, and the keyboard listener is cleaned up on unmount.

[2026-10-14] fix | FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/tests/screens/TagsScreen.test.tsx
- The Tags, Comments, Recurring and Accounts lists now **unmount the list** when empty and render a `View` + `EmptyState`, instead of a `ListEmptyComponent` with a conditional `contentContainerStyle`.
- Fixes the bug where deleting a whole overflowing list at once (Select all → Delete) left the previous scroll extent, so the empty screen stayed vertically scrollable and the empty state was not centred (Android keeps the stale native content size while the FlatList stays mounted).
- Added the "Empty lists" convention to `spec/constitution/6-screens.md` and a `tags-list`/`comments-list`/`recurring-list`/`accounts-list` testID with a "list unmounted when empty" assertion for Tags.

[2026-10-14] refactor | FinlyApp/src/components/ListOrEmpty.tsx, FinlyApp/src/constants/testIds.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/tests
- Extracted `components/ListOrEmpty.tsx` (unmounts the list when empty, showing an `EmptyState` instead) and adopted it in all six list screens: Tags, Comments, Recurring, Accounts, the transactions list (`TransactionListBody`) and Categories — replacing the six inline `View` + `EmptyState` swaps and dropping each screen's `emptyList`/`emptyContent` style.
- Moved the shared `testID`s to `constants/testIds.ts` (`TEST_IDS`) and used them in `RepeatSection`, the four list screens and their tests.
- Added "list present when non-empty / unmounted when empty" assertions to the Tags, Comments, Recurring and Accounts screen tests, and documented the convention in `spec/constitution/6-screens.md`.

[2026-10-14] fix | FinlyApp/src/hooks/useKeyboardReveal.ts, FinlyApp/src/hooks/useKeyboardInset.ts, FinlyApp/src/components/form/FormScrollView.tsx, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/ModalShell.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/tests/hooks/useKeyboardReveal.test.tsx
- Extracted the transaction form's keyboard reveal into a shared `hooks/useKeyboardReveal.ts` (scroll-to-end on bottom-field focus, re-run on `keyboardDidShow`/`onLayout`) and reused it across the forms.
- `FormScrollView` (`AccountForm`, Create/Modify Category, Modify Comment) is now `KeyboardAvoidingView`-wrapped, exposes `scrollRef`/`onLayout`, and keeps `paddingBottom: 112`; `AccountForm` (Create/Modify Account) and `ModifyCommentScreen` reveal the bottom action when the Note/multiline field is focused, so the Create/Save button is no longer hidden by the keyboard.
- `ModalShell` now measures the keyboard (`hooks/useKeyboardInset.ts`) and lifts the card above it (capping its height), so the `ConfirmationModal` footer stays reachable — e.g. the typed-DELETE confirmation in the Data screen.
- `TransactionForm` was refactored onto the shared hook (behaviour unchanged); added a `useKeyboardReveal` unit test.

[2026-10-15] fix | FinlyApp/src/hooks/useKeyboardInset.ts, FinlyApp/src/components/ModalShell.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/tests/hooks/useKeyboardLift.test.tsx
- `ModalShell` now holds its keyboard lift while the modal is open (`hooks/useKeyboardInset.ts#useKeyboardLift`, resetting on close) instead of dropping it when the keyboard hides.
- Fixes the typed-DELETE confirmation needing two taps: tapping Confirm blurred the input, the keyboard hid and the card dropped, so the button moved out from under the finger and the first tap was swallowed. `ConfirmationModal`'s scroll area also uses `keyboardShouldPersistTaps="handled"`.

[2026-10-15] fix | FinlyApp/src/screens/settings/DataScreen.tsx
- `DataScreen`'s outer `ScrollView` now sets `keyboardShouldPersistTaps="handled"`.
- Fixes the typed-DELETE confirmation needing two taps: the ScrollView (a React-tree ancestor of the modal) captured the first tap to dismiss the keyboard (`ScrollView._handleStartShouldSetResponderCapture`, default `keyboardShouldPersistTaps`), so Confirm only received the second tap. Documented the ancestor-ScrollView rule in `spec/constitution/6-screens.md`.

[2026-10-15] fix | FinlyApp/src/utils/photoUtils.ts, FinlyApp/tests/utils/photoUtils.test.ts
- `deletePhotoFile` now no-ops on web for **any** URI (not only `data:`): photo files are a native-only concern, and calling `expo-file-system` on web warned "expo-file-system is not supported on web" and threw `this.validatePath is not a function`.
- Fixes the console noise when deleting a transaction / account / category whose photos are native `file://` URIs (e.g. imported from a native backup) on web; added a `photoUtils` web-case test.

[2026-10-15] fix | FinlyApp/src/screens/settings/SettingsScreen.tsx, FinlyApp/src/screens/settings/AppearanceScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx
- The five settings screens (Settings, Appearance, Regional, Personalization, Data) now render inside `ScreenShell`, which applies the bottom safe-area inset.
- Fixes the last section (e.g. Personalization's Privacy card) sitting on/over the Android navigation bar: settings screens were the only ones not using `ScreenShell`, so with edge-to-edge their `ScrollView` content reached the screen bottom.

[2026-10-15] chore | FinlyApp/package.json, FinlyApp/package-lock.json
- Updated `expo` 57.0.28 → 57.0.29 and `expo-constants` 57.0.21 → 57.0.22 (`npx expo install --fix`) for SDK 57 compatibility.

[2026-10-15] refactor | FinlyApp/src/constants/types.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceSummary.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/tests/utils/recurrence.test.ts
- Named the recurring "magic values" as shared constants/helpers: `LAST_DAY_OF_MONTH` + `isLastDayAnchor()` (was `31` / `day_of_month === 31` in `recurrence`, `recurrenceSummary` and `ModifyRecurringScreen`), `RULE_ACTIVE`/`RULE_INACTIVE` (was `1`/`0` in `recurrence`, `recurringRepo`, `recurringService`, `RecurringScreen`, `ModifyRecurringScreen`) and `MAX_SCHEDULE_PROBES` (the `10000` guard in `nextDueOnOrAfter`).
- `advanceOccurrence` now switches on `RECURRENCE_FREQUENCIES.*` and `useRecurringDraft`'s default frequency uses `RECURRENCE_FREQUENCIES.monthly`; added an `isLastDayAnchor` unit test.

[2026-10-15] test | FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/utils/recurrence.test.ts
- Added service-level tests that a "Future + past" rule edit bumps `updated_at` on every generated transaction (the change an open modify form detects via `useExternalRowRefresh`) while "Future only" leaves it untouched.
- Added a `recurrenceSkipWindow` test covering a multi-unit interval in the skipped-window count.

[2026-10-15] test | FinlyApp/.maestro/flow-028-recurring.yaml, FinlyApp/.maestro/flow-028-recurring-dirty-form.yaml, FinlyApp/.maestro/helpers/create-daily-rule.yaml, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/constants/testIds.ts
- Added two Maestro flows for the recurring feature on the release APK: `flow-028-recurring` (create a daily rule -> generated transaction -> details -> "Future + past" rewrites the past -> pause/resume -> delete keeps the transactions) and `flow-028-recurring-dirty-form` (dirty modify form + rule edit -> keeps the draft and shows the notice -> "Use the rule's values" adopts the rule's value), sharing a `helpers/create-daily-rule.yaml` subflow.
- Gave the recurring Name input a `testID` (`repeat-name`, in `TEST_IDS`) and an `accessibilityLabel` ("Name") so Maestro and screen readers can address it.

[2026-10-15] fix | FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/tests/hooks/useRecurringDraft.test.tsx, FinlyApp/tests/component/RepeatSection.test.tsx
- The recurring-rule form no longer shows the name as required (red) when it opens: the "required" message is held back until the field is blurred (`useRecurringDraft` now exposes `repeatNameErrorDisplay` + `markNameTouched`, while the raw `repeatNameError` still gates submit).
- Focusing the recurring Name field now scrolls the form so the "Recurring" section sits at the top (native only), keeping the input visible above the keyboard.

[2026-10-15] fix | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/hooks/useKeyboardReveal.ts, FinlyApp/src/i18n/{en,es,ca,gl,eu,fr,de,pt,it}.ts, FinlyApp/tests/component/TransactionForm.test.tsx
- The rule form's bottom hint now covers the recurring name: when the name is the only thing blocking the save it shows `recurring_hint_name` (or `recurring_hint_name_taken`), added to all 9 languages.
- `useKeyboardReveal` now takes a reveal action (default scroll-to-end): the recurring Name reuses it with a scroll-to-section action, so focusing the name brings the "Recurring" section to the top after the keyboard settles (re-run on `keyboardDidShow`/`onLayout`) instead of losing the scroll to the OS reveal.

[2026-10-15] fix | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/screens/AddTransactionScreen.test.tsx
- TransactionForm: the bottom hint is now a checklist that lists every unmet condition at once (category, amount, account, end date, rule name) instead of a single priority message; added `add_hint_account` (x9) and dropped the now-unused `add_hint_category_amount` (x9).
- RepeatSection: the recurring name error is shown only as a red input border (removed the duplicated inline message).
- Tests: TransactionForm covers the combined checklist and name-only blocker; RepeatSection covers the red border.

[2026-10-15] chore | FinlyApp/scripts/i18n.mjs, FinlyApp/tests/tooling/i18n.test.ts, FinlyApp/package.json, AGENTS.md
- Added `FinlyApp/scripts/i18n.mjs`: a surgical i18n key helper (`list` / `add` / `set` / `remove`) that keeps the 9 language files in parity, preserves CRLF/comments/section grouping, handles multi-line and function values (via a `--values-file` with `{ "raw": … }`), and validates every file before writing (all-or-nothing).
- Added the `npm run i18n -- …` alias and `tests/tooling/i18n.test.ts` (37 tests: escaping, anchors, multi-line extents, CRLF, parity check, CLI write/refuse paths, real-files round-trip).
- Documented the tool in a new `I18N KEYS` section of `AGENTS.md`.

[2026-10-15] refactor | FinlyApp/src/components/form/FormHintSlot.tsx, FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx
- Added `components/form/FormHintSlot.tsx`: the red "why you can't save" hint now lives in a reserved 2-line slot (scaling with the text size) between Delete and Save, so the two buttons never move when a hint appears or disappears.
- `LabeledTextField` owns the red-border gating (a field reddens only once it has been changed or blurred, so a freshly-opened form is never red), and `AccountForm`, `TransactionForm` and the category/tag/comment screens now share one bottom-action order: muted hint -> Delete -> hint slot -> Save.
- The reserved slot is only used where a Delete exists; Save-only forms keep the hint directly above Save. Informative notes (the comment merge note) stay below Save.

[2026-10-15] fix | FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/constants/testIds.ts, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts
- Amount: a value of 0 now gets a red border on the amount input (the digits keep their normal color) while an account's initial balance of 0 stays valid; `AmountInput` gained an optional `error` prop.
- Every form's Delete button now reads the generic `Delete` (was "Delete tag" / "Delete comment"), and the comment field is aligned to the top like the other multiline fields.
- i18n: added `create_tag_error_empty` and shared `create_account_error_empty|_duplicate` between Create and Edit; removed the now-unused `modify_account_error_empty|_duplicate`, `modify_tag_delete`, `comments_delete`, `modify_account_delete` and `modify_cat_delete` from all 9 languages.

[2026-10-15] test | FinlyApp/tests/component/FormHintSlot.test.tsx, FinlyApp/tests/component/LabeledTextField.test.tsx, FinlyApp/tests/component/AmountInput.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/screens/ModifyAccountScreen.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/screens/ModifyTagScreen.test.tsx, FinlyApp/tests/screens/CreateTagScreen.test.tsx, FinlyApp/tests/screens/ModifyCommentScreen.test.tsx
- Component tests for `FormHintSlot` (message + reserved height), `LabeledTextField` (touched gating) and `AmountInput` (error border, digits unchanged), plus screen tests for the bottom-action order, the reserved slot and the "no red on a freshly-opened form" rule.
- Replaced the tag/comment delete-button label selectors with `TEST_IDS.formDelete` (the shared `DeleteButton` now carries it), removing the ambiguity with the confirmation modal's own Delete.

[2026-10-15] docs | spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/027-comments-management/1-spec.md, spec/features/028-recurring-transactions/1-spec.md
- Documented the form-validation and bottom-action standard (hint placement, red-border gating, button order, generic Delete label) in `spec/constitution/6-screens.md`, with a roadmap entry and updates to specs 009, 012, 017, 018, 027 and 028.

[2026-10-15] test | FinlyApp/.maestro/flow-forms-standard.yaml
- Added the Maestro flow `.maestro/flow-forms-standard.yaml`, verifying on an Android release APK that an amount of 0 gets a red border, the muted Delete note sits above the button, the red hint sits between Delete and Save, and a fresh field is never red.

[2026-10-15] feat | FinlyApp/src/components/form/CharCounter.tsx, FinlyApp/src/constants/types.ts, FinlyApp/src/components/RepeatSection.tsx
- Added `components/form/CharCounter`: one shared counter (`value/maxLength`) that turns the whole counter red and bold at the limit, used by every limited input and by the tags/categories list headers. Its `style` prop is layout-only, so the at-limit state can never be overridden.
- The recurring rule name now has a counter and its limit drops from 60 to 30 characters (`REPEAT_NAME_MAX_LENGTH`, matching account/category names); a name already longer than the limit is kept intact (`maxLength={Math.max(LIMIT, name.length)}`) and flagged by the counter.

[2026-10-15] refactor | FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx
- Replaced the five duplicated counter implementations (`LabeledTextField`, `CommentInput`, the inline tag modal, `ModifyCategoryScreen`, the tags/categories/comments headers) with `CharCounter`, standardising on the 12px `COUNTER_FONT_SIZE` (account/category counters were 11) and dropping the double-scaled `counterFontSize` prop.
- Every limit stays sourced from `constants/types.ts`; no literal limits remain at the call sites.

[2026-10-15] test | FinlyApp/tests/component/CharCounter.test.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/screens/TagsScreen.test.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx
- Added `CharCounter` unit tests (below/at/over the limit, children mode, no-max mode, style precedence) and `RepeatSection` counter tests (0/30, red+bold at 30, legacy over-limit name kept intact), plus at-limit assertions for `TagsScreen` (100 of 100 tags) and `CategoriesScreen` (30 of 30 categories).
- The `TransactionForm` test mock now provides `repeatName`, matching the hook's contract.

[2026-10-15] docs | spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/028-recurring-transactions/1-spec.md
- Documented the counter standard (one look, limits from constants, red + bold at the limit, the 30-character rule name) in `spec/constitution/6-screens.md`, `spec/features/028` and the roadmap.

[2026-10-15] refactor | FinlyApp/src/components/form/FormActions.tsx, FinlyApp/src/components/form/FormHintSlot.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/constants/testIds.ts
- Added `components/form/FormActions`, the shared bottom block (muted band -> Delete -> red band -> Save) adopted by AccountForm, TransactionForm, Create/Modify category, Create/Modify tag and Modify comment, so the footer layout can no longer drift.
- Both hint bands are now always reserved, so Save never moves when a message appears or disappears (Add/Modify transaction, Create recurring, Create account, Create category and Create tag were still shifting).
- The muted band doubles as the standard separator above the Delete button: every delete form reserves it (blank when there is no explanation), giving Edit recurring/tag/comment and Modify category the same, larger gap from the field area, and Create category the same separation between the colour picker and its button.
- `FormHintSlot` lost its `reserve` prop (always reserved) and gained `tone: 'error' | 'muted'` (new `TEST_IDS.formMutedSlot`); `TransactionForm`'s `footer` node became explicit `deleteLabel`/`onDeletePress`/`deleteDisabled`/`deleteHint` props.

[2026-10-15] test | FinlyApp/tests/component/FormHintSlot.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/screens/CreateTagScreen.test.tsx, FinlyApp/tests/screens/CreateAccountScreen.test.tsx, FinlyApp/tests/screens/CreateCategoryScreen.test.tsx, FinlyApp/tests/screens/ModifyAccountScreen.test.tsx
- Updated the `FormHintSlot` tests (always reserved, muted tone) and `TransactionForm` (delete props instead of a footer node, always-reserved band); added reserved-band assertions for Create tag/account/category and a 2+-accounts case proving the account Delete does not move.

[2026-10-15] docs | spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/012-modify-delete-account-screen/1-spec.md
- Documented the two reserved bands and the standard footer gaps in `spec/constitution/6-screens.md`, updated spec 012 (the account note lives in the reserved band) and added a roadmap entry.

[2026-10-15] refactor | FinlyApp/src/components/form/FormHintSlot.tsx, FinlyApp/src/components/form/FormActions.tsx, FinlyApp/src/constants/types.ts, FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, AGENTS.md
- Added `HINT_TONES`/`HintTone` (colocated in `components/form/FormHintSlot.tsx`) and `RECURRING_NAME_ERRORS`/`RecurringNameError` (in `constants/types.ts`, next to `REPEAT_NAME_MAX_LENGTH`), replacing the raw `'error' | 'muted'` and `'required' | 'taken'` literals in `FormHintSlot`, `FormActions`, `useRecurringDraft`, `RepeatSection` and `TransactionForm`.
- Documented the convention ("no raw string unions, no TS enum") in `spec/constitution/2-tech-stack.md` and a new `AGENTS.md` CODE STYLE section, together with the limits-are-constants and design-tokens rules.

[2026-10-16] feat | FinlyApp/src/hooks/useIsDirty.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx
- Added `hooks/useIsDirty.ts` (baseline captured once, shallow value compare) and put the transaction/rule form's existing `isDirty` into `canSubmit` behind an explicit `editing` prop: every edit screen now keeps Save disabled until the draft actually differs from what it loaded.
- The comparison is by value, so returning a field to its original value (original category, same amount, tag added then removed) disables Save again; "nothing changed" keeps the empty hint band.
- The rule editor counts a change of the "Apply changes to" scope away from its default as a change, so a skipped/recoverable window can still be recovered without editing a field.
- `ModifyAccountScreen` now guards its preload with `userEditedRef` (all five inputs) so a re-focus refetch cannot wipe what the user typed; `ModifyCategoryScreen`'s guard was extended to the icon/colour pickers.

[2026-10-16] test | FinlyApp/tests/hooks/useIsDirty.test.tsx, FinlyApp/tests/screens/ModifyAccountScreen.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/screens/ModifyTagScreen.test.tsx, FinlyApp/tests/screens/ModifyTransactionScreen.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx
- Added `useIsDirty` unit tests (baseline captured once, value comparison) plus per-screen tests: Save disabled on open, enabled after a change and disabled again when the value returns, the rule editor's scope-only change, and refetch guards for the account and category screens.
- Existing screen tests updated for the new behaviour (the four "Save enabled on load" expectations and the three rule-editor saves that previously needed no change).

[2026-10-16] docs | spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/028-recurring-transactions/1-spec.md
- Documented the "Save only when something changed" rule (with the rule-editor scope exception) in `spec/constitution/6-screens.md`, touched specs 009, 012, 017, 018 and 028, and added a roadmap entry.

[2026-10-16] fix | FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/ModifyTransactionScreen.tsx
- The modify-transaction form now measures its draft against what is stored right now: `useTransactionForm` derives the dirty baseline from the row props (tags included) instead of freezing it in a ref at mount, so a "Future + past" rule edit that rewrites this row re-baselines the comparison and picking the value the rule just wrote leaves nothing to save.
- `ModifyTransactionScreen`'s focus loader returns `{ transaction, tagIds }` and passes `initialTagIds` (as the rule screen already did), which removed the form's async `getTagsByTransactionId` effect plus the `initialSnapshot`/`initialTags` refs and the "tags arrive after mount" window.

[2026-10-16] test | FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/screens/ModifyTransactionScreen.test.tsx
- Added a regression test for the scenario: change the category, have the rule rewrite the row, then pick the stored category (Save disabled) or keep a different one (Save enabled). The hook test now covers tags passed by props (not a change, and add-remove returns to clean); its getTagsByTransactionId mock is gone.

[2026-10-16] docs | spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/017-modify-transaction-screen/1-spec.md
- Documented the "baseline is the stored row" rule in `spec/constitution/6-screens.md` and spec 017, with a roadmap entry.

[2026-10-16] fix | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/constants/layout.ts, FinlyApp/src/constants/testIds.ts
- Fixed the Categories screen's grid: the first tile row no longer touches the select-all row's separator line. The other lists already showed that gap (card lists pad their top 16, Recurring/Transactions rely on their rows' own padding) while the grid had none.
- Added the `LIST_TOP_GAP` token in `constants/layout.ts` (next to `LIST_BOTTOM_FAB_PADDING`) so the gap is defined once, and applied it to the grid's scroll container in select mode only (normal mode's counter spacing is untouched). The grid's ScrollView gained the `categories-grid` testID.

[2026-10-16] test | FinlyApp/tests/screens/CategoriesScreen.test.tsx
- The Categories screen test now enters select mode (rendering the header captured from the nav mock, like the Accounts test) and asserts the grid container's `paddingTop` is 16 there and unset in normal mode.

[2026-10-16] docs | spec/constitution/3-roadmap.md
- Recorded the select-all list gap standard in the roadmap (`LIST_TOP_GAP` is documented in the constant itself).

[2026-10-17] fix | FinlyApp/src/screens/AccountsScreen.tsx
- The Accounts screen no longer hides the Total balance section when select mode starts: the Select-all row is inserted under it (after the search bar when open), matching Tags/Comments (sort strip), Recurring (controls) and the transaction lists (tag filter), where nothing above the row is hidden.
- The three one-line counters (Categories/Tags/Comments) keep hiding in select mode on purpose — the row already shows the item count and takes their slot.

[2026-10-17] test | FinlyApp/tests/screens/AccountsScreen.test.tsx
- The Accounts select-mode test now also asserts that the Total balance label stays visible while selecting.

[2026-10-17] docs | spec/constitution/3-roadmap.md
- Recorded the Select-all placement rule in the roadmap (the row is inserted under the header block; the header stays visible).

[2026-10-17] refactor | FinlyApp/src/utils/formHints.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/CreateTagScreen.tsx
- Moved the hint composition out of `TransactionForm` into `utils/formHints.ts`: `joinHints` (drops empty parts, joins with `. `, optional final period) and `getTransactionFormHintText` (the transaction/rule checklist as a pure function that takes the values plus the label strings).
- `CreateTagScreen` now composes its hint from `getNameHintText` + `joinHints` instead of a hand-rolled blockers list. The rendered hint strings are unchanged (the component tests still assert them).
- `TransactionForm` no longer imports the recurring-name constants for the hint; its 12-line `useMemo` is a single call.

[2026-10-17] test | FinlyApp/tests/utils/formHints.test.ts
- Added `joinHints` and `getTransactionFormHintText` unit tests: empty/single/several parts, nulls and blank strings filtered, the final-period option, the checklist order, an amount of zero, the end-date conflict, and the rule-mode name gating (required/taken).

[2026-10-17] docs | spec/constitution/3-roadmap.md
- Recorded the hint-composition split (policy vs formatting) in the roadmap.

[2026-10-17] refactor | FinlyApp/src/utils/formFieldVisibility.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/database/backup.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/index.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/utils/formatters.ts, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/database/drizzle/schema.ts
- No raw vocabulary values where a named constant already exists: `FORM_MODES` (`utils/formFieldVisibility`) is now used by `TransactionForm`, and `BACKUP_VALIDATION_CODES` (`database/backup`) by the parser, the import service and the settings screen (re-exported through the database barrel).
- New tokens replace stray literals: `datePart()` in `utils/formatters` for the five `.slice(0, 10)` date extractions, `DISABLED_CONTROL_OPACITY = 0.5` in `componentStyles` for the five inline disabled-control opacities (the calendar's 0.3 stays its own module-scoped value), and `PICK_FALLBACK_DELAY_MS` for the web backup picker's 400 ms fallback.
- The Drizzle schema types the union columns (`categories.type`, `transactions.type`, `recurring_rules.type` as `TransactionType`, `recurring_rules.frequency` as `RecurrenceFrequency`). This is a compile-time annotation only: the emitted DDL, the migrations and the data are untouched.

[2026-10-17] test | FinlyApp/tests/utils/formatters.test.ts, FinlyApp/tests/utils/formFieldVisibility.test.ts, FinlyApp/tests/database/backup.test.ts
- Added `datePart` tests (DB timestamp, ISO string, date-only input) plus assertions pinning the `FORM_MODES` and `BACKUP_VALIDATION_CODES` vocabularies.

[2026-10-17] docs | spec/constitution/3-roadmap.md
- Recorded the constants audit in the roadmap: no enum migration (const objects + `keyof typeof` remain the standard), the two type-only unions now carry their value maps, and the remaining literals are documented as intentional (SQL DDL in migrations, flag colours, separator characters, component-owned design values).

[2026-10-17] feat | FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/utils/periodNavigation.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/scripts/i18n.mjs
- Home and All transactions: the period text is now flanked by fast arrows (Day/Week/Month/Year only) — `‹` steps back, `›` steps forward while the next period is not in the future, and a double-chevron `»` jumps to the current period from two or more periods back (not on the penultimate one, where one `›` suffices). The custom `Period` tab keeps just the picker.
- Equal fixed-width side slots keep the date centred and stable as the arrows appear/disappear; the arrows reuse the calendar's chevrons at the same size.
- New `utils/periodNavigation.ts` (`shiftPeriod`, `isSamePeriod`, `canGoForward`, `canJumpToCurrent`) with month/year day-clamping; the arrows drive the existing `onDateChange`, so no screen changes were needed.
- i18n: added `a11y_previous_period`, `a11y_next_period` and `a11y_go_to_current_period` in all 9 languages.
- The i18n helper now strips a UTF-8 BOM from `--values-file` (Windows-authored JSON), fixing a `JSON.parse` failure.

[2026-10-17] test | FinlyApp/tests/utils/periodNavigation.test.ts, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/tooling/i18n.test.ts
- Added `periodNavigation` tests (day/week/month/year stepping with day clamping, same-period comparisons, next/jump visibility per period) and a `CalendarPicker` component test (arrow visibility in the three day states, stepping calls, custom period with no arrows, the box still opening the calendar).
- Added an i18n tooling test for a BOM-prefixed values file.

[2026-10-17] docs | spec/features/001-home-screen/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- Documented the fast arrows in spec 001 (Home) and spec 015 (All transactions) and recorded the feature in the roadmap.

[2026-10-17] style | FinlyApp/src/components/CalendarPicker.tsx
- The period arrows' right group now leaves more room between the double-chevron jump and the single next arrow (12px gap) so the two read as separate buttons; the date stays centred and the next arrow stays at the edge.

[2026-10-17] style | FinlyApp/src/utils/formatters.ts, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx
- The custom period range now reads with **full month names** in both the Home period box and the "Select period" modal: "from 1 January to 17 October 2026" instead of "from 1 Jan to 17 Oct 2026".
- New pure `formatDateRange(start, end, { from, to }, months)` in `utils/formatters` composes the range for `CalendarPicker`'s box and `PeriodPicker`'s range line (plain range and `All (...)` variant), so the two cannot drift; the "start picked, waiting for the end" hint keeps its single-month text.
- Both texts are centred (`textAlign: 'center'`), so a long range wraps as a centred two-line block instead of a left-aligned rag in verbose languages.
- The Week range keeps its short month names on purpose: it is a compact pair, not a sentence.

[2026-10-17] test | FinlyApp/tests/utils/formatters.test.ts, FinlyApp/tests/component/CalendarPicker.test.tsx
- Added `formatDateRange` tests (full month names, same-month range, year-boundary range that keeps the end year).
- The `CalendarPicker` test now asserts the custom range text and that the box text is centred.

[2026-10-17] docs | spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md
- Spec 001 now shows the full-month range examples and states that the range text is centred; the roadmap records the change.

[2026-10-18] fix | FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts
- The last category of a type can no longer be deleted: the button is disabled with the standard muted explanation ("You need at least one category of each type, so this one cannot be deleted.", `modify_cat_delete_last`), mirroring the accounts rule.
- The category delete confirmation now names what is really lost, per case: its recurring rules, its transactions, or both (`modify_cat_delete_confirm_message_rules` / `..._tx_rules`), instead of reassuring the user while the FK cascade dropped everything.
- Moving a category's data to another category now reassigns its **recurring rules** too (`recurringRules.category_id`), inside the same transaction as the transactions, so the rules keep generating into the target instead of being deleted (single + bulk flows).
- The bulk category delete treats a rules-only category as "in use": it appears in the resolution modal, each row shows transactions + rules (`categories_bulk_move_data`), the confirmation counts categories with data (`categories_bulk_delete_confirm_message_data`) and moving reassigns both.
- New `recurringRepo.countByCategoryIds` feeds the confirmation counts.

[2026-10-18] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/i18n/index.ts
- `planEdit` now takes the rule's `active` flag: for a **paused** rule it keeps the cursor and the recoverable-skip record untouched and reports 0 created, so the Summary can no longer promise a back-fill that reconciliation would never create. The form shows a paused note (`recurring_info_paused`) and still offers "Future + past" for rewriting the transactions already generated.
- A resume that actually moves the cursor now drops the recorded `skipped_from` (a back-fill from it would also fill the pause window, which stays skipped forever); a resume before the next due date keeps the record.
- A tags-only "Future + past" rewrite now bumps `updated_at` on the rule's transactions, so an open modify form detects the change.

[2026-10-18] feat | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts
- The "Last day" checkbox is now rendered only when it can change the schedule (`lastDayAnchorUseful`): it is hidden for a monthly 31 and for a yearly month-end anchor (Feb 29, Apr/Jun/Sep/Nov 30, any 31-day month), where "the N-th" and "the last day" resolve to the same days. A rule already using the last-day anchor still shows it checked so it can be unchecked when meaningful.
- The form Summary adds a localized month-by-month line when the occurrence day varies (`recurrenceDayPattern`), e.g. `31 in Jan, Mar, May, Jul, Aug, Oct, Dec · 30 in Apr, Jun, Sep, Nov · 28 in Feb (29 in leap years)`, built only from the schedule (never from today or the end date); the list rows keep the single summary line.
- New `repeat_pattern_group(day, months)` and `repeat_pattern_leap(day)` keys in all 9 languages.

[2026-10-18] fix | FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/hooks/useBalanceVisibility.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/utils/errors.ts
- A category whose only change is its icon or colour keeps its canonical name: the save now compares the field with the localized default (like the account screen) instead of trusting a "user edited" flag that icon/colour taps also set, which used to persist the localized string and break re-localization on a language change.
- A category created under the other type (`CreateCategoryScreen`) now stays selected when the transaction form returns: the type switch no longer clears it.
- The default custom period ends at end-of-day instead of "now", so transactions recorded later today are included.
- The category filter can be cleared again: an empty selection applies as "all categories" (Apply stays enabled and the label never reads "Apply (0)").
- Balance visibility no longer inverts when the "hide balances" setting changes (the XOR is gone and the reveal state resets with the setting).
- The account modal highlights the account currently selected in the form instead of the one the form opened with.
- The All transactions type tab is local to the screen (a Home type change no longer overrides it) and the tag selection re-syncs when the screen is re-entered with new route params.
- Pause/resume failures on the Recurring screen now surface the standard error alert (new `ERROR_PREFIXES.recurringUpdate`) instead of an unhandled rejection.
- The account delete confirmation states that the account's recurring rules are deleted too (single + bulk).

[2026-10-18] test | FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/utils/recurrenceInfo.test.ts, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/component/CategoryFilterModal.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/hooks/useBalanceVisibility.test.tsx, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/utils/errors.test.ts
- Added tests for the last-day decision logic (`lastDayAnchorUseful`, `recurrenceDayPattern`), the paused `planEdit` branch and the landing-days Summary line (create, yearly February, non-varying, paused/active).
- Added the category-rules behaviour to the recurring service suite: rules are reassigned on move, deleted on permanent delete, and counted per category; the paused save keeps the cursor and a resume drops the skipped record only when the cursor moves.
- Added component coverage for the hidden/visible last-day checkbox, the paused Summary note and the category delete guard/messages (including the icon-only rename regression).
- Updated the category filter, balance visibility, custom period, pending-category and tag-param tests to the corrected behaviour.

[2026-10-18] docs | spec/features/001-home-screen/1-spec.md, spec/features/008-categories-screen/1-spec.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md
- Spec 028 gains the "Last day" decision table and the checkbox-visibility rule, the landing-days Summary line, the paused-rule scope, the resume-drops-skipped-record rule and the effects of deleting a category or an account (with new acceptance criteria).
- Specs 008/009 document the last-category guard, the per-case delete messages and that moving a category reassigns its recurring rules; spec 012 states that deleting an account deletes its rules; spec 001 records the end-of-day default custom range; spec 015 records the screen-local type tab and the clearable category filter.
- Roadmap: new "2.2.0 audit" section with the full change list, a heading restored for the select-all entry, and stale figures corrected (migrations 001-004, six repositories, 510 i18n keys).
- READMEs (9 languages): version 2.2.0, the Recurring feature bullet, Recurring in the drawer list, `004_recurring` in the migrations line, 15 Maestro flows and the `npm run i18n` command row.

[2026-10-18] style | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/tests/utils/errors.test.ts, FinlyApp/tests/hooks/useBalanceVisibility.test.tsx
- Fixed the indentation of the Repeat section props (`ruleNextDue` / `ruleActive` / `ruleSkippedFrom`) in `TransactionForm` and of the `ERROR_PREFIXES` key list in its test.
- Repaired pre-existing indentation slips found by an app-wide sweep (ESLint's `indent` rule): the `ScrollView` children in `TransactionForm`, the settings rows in `PersonalizationScreen`, the Home body after the header, the account modal list/footer, `ModalFooter`'s outer `View`, the `CategoryTile` style ternary, the skip-warning message arguments, the category filter `useMemo` body, a photo-section closing tag, the category badge `shape` prop, and the balance-visibility hook test (whose first `it` had been merged onto its `describe` line).
- Whitespace only: no behaviour change (verified with `git diff --ignore-all-space` for the files touched solely by the sweep).

[2026-10-18] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/hooks/useTransactionForm.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- The "Last day" checkbox is now an ambiguity resolver: it appears only on the month-end dates where "the Nth" and "the last day" differ — monthly Feb 28 (non-leap), Feb 29 (leap) and 30 Apr/Jun/Sep/Nov, yearly 28 February of a non-leap year — instead of on every monthly date up to the 30th. Picking a month-end is how the last-day pattern is expressed (the rule moves its first occurrence to the month's end anyway), so an ordinary date no longer offers a control that would silently move the anchor.
- The last-day flag is cleared whenever the chosen start date stops qualifying, so "checkbox visible" always matches "the rule is anchored on the last day" and the schedule can never disagree with the date shown.
- The decision table and acceptance criteria in spec 028 §4 and the roadmap paragraph were rewritten to this rule.

[2026-10-19] fix | FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/constitution/3-roadmap.md
- The recurring editor's Save gate now compares the whole rule draft, not just the transaction fields: changing the name, frequency, interval, end date or the "Last day" checkbox enables Save (and reverting the value disables it again), matching the specified "Save only applies a real change" behaviour.
- The name is compared trimmed (as it is stored, so surrounding whitespace is not a change) and the last-day term uses the effective initial intent, so a rule anchored on the 31st - whose checkbox is hidden and whose flag is cleared on load - is not reported as edited.
- Tests: a hook-level rule gate suite (one case per field, revert-to-original, trimmed name, hidden last-day rule, scope-only save) and screen tests for the name, frequency, interval and last-day changes.

[2026-10-19] fix | FinlyApp/app.json, spec/constitution/7-platform-differences.md, spec/features/025-data-backup/1-spec.md, spec/constitution/3-roadmap.md, AGENTS.md
- Android: `expo.android.allowBackup: false` in `app.json` (prebuild emits `android:allowBackup="false"` in the packaged manifest). With Android's default `true` the OS cloud backup copied the app's private SQLite database and **restored it on reinstall**, resurrecting a snapshot taken before an in-app Factory Reset (accounts, recurring rules, tags and transactions that no longer existed locally).
- Ruled out other causes while diagnosing: the APK bundles no `.db` file, the seed only creates the default user, `My Wallet`/`Total` and the 31 categories, and nothing in the code creates the data that reappeared.
- With backups off, a reinstall always starts from the seed and data moves only through the in-app JSON export/import (025); documented in the platform-differences doc, spec 025, the roadmap and `AGENTS.md`.

[2026-10-19] fix | FinlyApp/src/hooks/useBalanceVisibility.ts, FinlyApp/tests/hooks/useBalanceVisibility.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- The balance eye icon works again with "Hide account balances" off: the audit batch had replaced the documented `hideBalances !== isRevealed` with `hide && !revealed`, which made the icon a no-op when the setting was off (it must be "Privacy off, tap to temporarily hide", spec 003 §5.6). The XOR is restored, so the setting is the default and a tap flips it both ways, matching the account picker.
- The temporary state now also resets when the screen regains focus (`useFocusEffect`, as `useFocusLoad` does), so leaving Home/Accounts and coming back shows the balances the setting asks for; changing the setting likewise applies the new default.
- Tests: `useBalanceVisibility` covers both directions, the focus reset and the setting-change reset.

[2026-10-19] chore | FinlyApp/package.json, FinlyApp/package-lock.json
- Bumped the Expo SDK 57 patch dependency with `npx expo install`: `expo` `~57.0.29` to `~57.0.30` (the only package `expo install --check` reported; the app's other dependencies were already up to date).
- Gate: `npm run test:all` green (137 files / 1151 tests). The native project is generated by prebuild, so `npx expo prebuild --platform android` runs before the next local APK build (EAS does it automatically).

[2026-10-19] chore | FinlyApp/eslint.config.mjs, FinlyApp/eslint.config.js, FinlyApp/package.json, FinlyApp/package-lock.json, .editorconfig, AGENTS.md, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, spec/constitution/3-roadmap.md
- Adopted `@stylistic/eslint-plugin` (5.10.0) and moved the config to `eslint.config.mjs` (the plugin is ESM-only; the expo config is imported from `eslint-config-expo/flat/default.js` because that package has no `exports` map).
- The rules that reported nothing on the current code are now errors and gate immediately: 2-space `indent` with `case` one level (the class of slip behind the recent mis-indents), JSX quote/indent, the spacing family, `key-spacing`, `padded-blocks` and `no-trailing-spaces`.
- `comma-dangle` (182), `eol-last` (29), `quotes` (12), `unicode-bom` (2), `no-multiple-empty-lines` (3), `semi`, `brace-style` and `no-multi-spaces` start as warnings, each marked for promotion in the follow-up formatting change.
- `expo lint` without arguments only linted `src`/`app`/`components`, so `tests/` had never been linted; the scripts now pass `.` and add `lint:fix`, covering `src`, `tests`, `scripts` and the root configs (385 files). Node globals are set for `scripts/**` and the test-only probe-component pattern has `react-hooks/globals` off.
- `.editorconfig` added at the repo root; `AGENTS.md` LINT/CODE STYLE updated and the 9 READMEs gained the `npm run lint:fix` row.
- Follow-up PR: `npm run lint:fix` (whitespace/trailing commas only) and the eight warning rules promoted to errors.

[2026-10-19] docs | AGENTS.md
- `AGENTS.md` ENVIRONMENT now states the encoding rule: non-ASCII text must be written with the Write/Edit tools (or a JSON values file the script reads), never through a PowerShell here-string piped to a program, which re-encodes it with the console codepage and turns accented characters into `?`.
- Noted there that `scripts/i18n.mjs` only covers `FinlyApp/src/i18n/*.ts`, so the READMEs and other translated files need that safe path (the six mangled `npm run lint:fix` rows inserted in the previous commit were corrected this way).

[2026-10-19] style | FinlyApp/src/** (51 files), FinlyApp/tests/** (57 files), FinlyApp/App.tsx, FinlyApp/eslint.config.mjs, FinlyApp/modules/finly-share/src/index.ts, spec/constitution/3-roadmap.md
- Ran `npm run lint:fix` over the codebase (111 files): trailing commas in multiline literals, final newlines, single quotes in two i18n values, two stray BOMs, double blank lines, plus the enabled import/type fixers (import order and merging, `Array<T>` to `T[]`). Whitespace, punctuation, quotes, import order and type aliases only - no behaviour change.
- Promoted the eight formatting rules from `warn` to `error` in `eslint.config.mjs`, so the whole formatting block is strict: `comma-dangle`, `eol-last`, `quotes`, `unicode-bom`, `no-multiple-empty-lines`, `semi`, `brace-style`, `no-multi-spaces`.
- `npm run lint` is now 0 errors and the 229 formatting warnings are gone. The remaining warnings are pre-existing and non-formatting (`boundaries/no-unknown-files` 151, `@typescript-eslint/no-unused-vars` 13, `react-hooks/exhaustive-deps` 3); they need code or config decisions and are tracked separately.
- Gate: `npm run test:all` green (137 files / 1151 tests).

[2026-10-19] feat | FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/i18n (9 files), FinlyApp/tests/component/DonutChart.test.tsx, FinlyApp/tests/component/BarChart.test.tsx, FinlyApp/tests/component/CategoryList.test.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, FinlyApp/tests/screens/PersonalizationScreen.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/features/001-home-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- The privacy toggle is now **"Hide balances and totals"** (key `settings_hide_balances`, value only) and the eye labels became "Show amounts"/"Hide amounts" (`a11y_show_balances`/`a11y_hide_balances`), updated in all 9 languages through the i18n script; the setting no longer hides balances alone.
- Closed the gaps: the Home donut/bar chart total and every category row total are masked with the setting (the header eye covers them), and the All transactions period total and the Transactions category total are masked and gained their own eye icon (reusing `useBalanceVisibility`, so the focus reset applies).
- Individual amounts stay visible on purpose: transaction rows, transaction details and recurring-rule amounts are records, not balances or totals.
- Fixed on the way: `CategoryList`'s memoised row renderer was missing the new `hidden` dependency, so the rows would not repaint when the eye toggled.
- Tests: new `DonutChart` component test, mask + toggle cases for `BarChart` and `CategoryList`, screen cases for Home, All transactions and Transactions, and the Personalization screen test follows the new label.
- Gate: `npm run test:all` green (138 files / 1159 tests).

[2026-10-19] fix | FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/tests/component/DonutChart.test.tsx, FinlyApp/tests/component/BarChart.test.tsx, FinlyApp/tests/component/CategoryList.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, spec/constitution/3-roadmap.md
- Hidden balances and totals are now always gray (`textSecondary`) instead of keeping the value's color: the two new list headers colored the mask green/red, which leaked the sign of the value being hidden.
- Home's chart totals and category-row totals were still drawn in `text`; they now use the same gray mask as the header and Accounts.
- Category rows keep the name and the percentage visible; only the money is masked.
- Tests assert the mask color (and that revealing restores the green/red total) in the DonutChart/BarChart/CategoryList cases and on both list screens.
- Gate: `npm run test:all` green (138 files / 1160 tests).

[2026-10-19] fix | FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurringRuleValidation.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/utils/recurringRuleValidation.test.ts, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/database/recurringRepo.test.ts, FinlyApp/tests/screens/RecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Reconciliation runs are serialized behind a module-level queue, so the app-start/foreground/midnight triggers and the reconciliations a rule edit fires can no longer interleave their cursors; each run is now one DB transaction, as spec 028 always claimed.
- Each rule reads its already-generated occurrence dates once per run instead of querying per occurrence: a long catch-up costs one query per rule, and the unique occurrence index stays as the last line of defence.
- `nextDueOnOrAfter` fast-forwards daily/weekly schedules in O(1) and jumps to the nearest period for monthly/yearly ones, so a decades-old rule can no longer silently exhaust the 10,000-probe guard and return a past date; ended schedules still stop at their first occurrence past the end date.
- The pause/resume switch is busy-guarded: it is disabled while the write is in flight, and a ref rejects a same-tick second tap so the optimistic pause cannot interleave with the reloaded list.
- The service now validates the rule invariants before writing (blank name, non-positive/non-integer interval, end date not after the start). The name-length limit stays in the form so a legacy rule longer than it remains editable.
- Repo hygiene: `updateWithTags` writes an explicit column allowlist (no more "everything except user_id"), the dead `getTagsByRuleIds` is removed, and `RepeatSection` reuses the shared edit-cursor helper.
- Tests: the validation cases, the fast-forward behaviour (including the ended-schedule stop), two concurrent reconciliation runs, the column allowlist and the toggle guard.
- Gate: `npm run test:all` green (139 files / 1180 tests).

[2026-10-19] test | FinlyApp/tests (11 new suites), FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, FinlyApp/tests/component/CategoryTransferModal.test.tsx, FinlyApp/tests/component/BulkCategoryTransferModal.test.tsx, FinlyApp/tests/database/indexedDbStorage.test.ts, FinlyApp/tests/i18n/render.test.ts, FinlyApp/tests/screens/CreateRecurringScreen.test.tsx, FinlyApp/tests/utils (arrays, validate, backupIO), FinlyApp/package.json, docs/harnesses.md, spec/constitution/3-roadmap.md
- `CreateRecurringScreen` gained its missing suite: rule mode and labels, default account (configured, active, first non-Total), the custom-period single-day anchor, the existing-name preload (and its failure tolerance), and the submit mapping to the service plus the Home type switch.
- Category delete messaging is covered for every path: transactions only, transactions + rules, no data (no move option) and the failed linked-data check (assumes data).
- Both category transfer modals are tested: target and delete selection, Confirm gating while nothing is selected or not every item is resolved, and cancel.
- `CalendarModal` (title/subtitle per period, day pick, confirm/cancel, custom range, reset on reopen) and `OptionPickerModal` (current selection, search filtering, no-results, short non-searchable lists) now have suites.
- `useTransactionFilters` composes type + category + account + tag + search + period in one case.
- Reconciliation tests: two overlapping runs are serialized without duplicates, plus the fast-forward and DST date-only matrix.
- Pure units: `utils/arrays`, `database/validate`, `utils/backupIO` (native + web, with the platform/picker/share mocks) and `storage/indexedDb` (via `fake-indexeddb`, a new devDependency); the i18n function keys are rendered in all 9 languages to catch placeholder/`undefined` regressions.
- `docs/harnesses.md` records the Node suite's limit (sql.js behind an `expo-sqlite` mock; the real driver is covered on device by the APK + Maestro) and that the drawer navigation is exercised by `flow-smoke`.
- Gate: `npm run test:all` green (150 files / 1249 tests).

[2026-10-19] docs | images/screenshots/v3-02-hamburger.png, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, spec/constitution/3-roadmap.md
- Added the refreshed drawer capture as `images/screenshots/v3-02-hamburger.png` (Recurring entry, v2.2.0 footer) and pointed the Screenshots section of the 9 READMEs at it; the shipped `v2-02-hamburger.png` is left untouched so GitHub keeps the existing v2 set intact.
- The rest of the screenshot set is deferred to a pre-release task (mock-data build, every screen, `v3-NN-...` names) because the UI may still change before 2.2.0.
- The 2.1.0 GitHub release line in the roadmap now reads as superseded by 2.2.0, and the stray Status/Spec fragment after the form-hints entry was collapsed.

[2026-10-19] fix | FinlyApp/src/database/transactionQueue.ts, FinlyApp/src/database/engine.ts, FinlyApp/src/database/engine.web.ts, FinlyApp/src/database/database.ts, FinlyApp/tests/database/transactionQueue.test.ts, FinlyApp/tests/database/transactionConcurrency.test.ts, FinlyApp/tests/database/selfHeal.test.ts, spec/features/028-recurring-transactions/1-spec.md, spec/features/025-data-backup/1-spec.md, AGENTS.md, spec/constitution/3-roadmap.md
- Every explicit SQLite transaction now goes through one module-level queue (`src/database/transactionQueue.ts`, wired into the native and web engines): a long reconciliation run can no longer overlap a factory reset, a delete-all, a config save or an import.
- Fixed the release-blocking device report: "Delete all data" and "Reset to factory state" failed with `cannot start a transaction within a transaction` / `cannot rollback - no transaction is active` while the imported backlog was being materialized (the reset itself committed, but a concurrent config save surfaced a generic error).
- `initDatabase` gained a self-heal: empty `users`/`accounts`/`categories`/`config` tables (an interrupted wipe in an older build) are re-seeded with the idempotent `INSERT OR IGNORE` seeds, leaving existing rows untouched.
- Tests: a transaction-queue unit suite (ordering, rejection isolation, no overlap), concurrency tests (reset/clear/config save/import while a catch-up is running) and a self-heal suite (each empty table, half-applied wipe, idempotence).
- Gate: `npm run test:all` green (153 files / 1264 tests).

[2026-10-19] feat | FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/screens/DataScreen.test.tsx
- The wipe and import dialogs now stay open with a small spinner in the confirm button, a disabled Cancel and a read-only input while the operation runs, so a double tap or a mid-flight cancel can no longer race the write.
- `ModalFooter` gained `confirmLoading` and `cancelDisabled` (forwarded by `ConfirmationModal` as `busy`), used by the Data screen for delete-all-transactions, delete-all-data, factory reset and import.
- Test: the factory-reset dialog stays open and disabled until the reset promise settles, and a second confirm press is ignored.

[2026-10-19] fix | FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, FinlyApp/tests/database/transactionCreatedAt.test.ts, spec/features/016-transaction-details-screen/1-spec.md, spec/constitution/3-roadmap.md
- The transaction-details footer labelled "Created" was showing the transaction's own date (stored at `00:00:00` for a backdated pick) instead of the record's `created_at`, so a transaction created today for 15 July read "Created 00:00 - 15 jul 2026"; it now shows the real creation timestamp (e.g. "Created 18:20 - 19 oct 2026"), while the Date row keeps the transaction date.
- No stored data changed: inserts never set `created_at` (the column default `datetime('now','localtime')` already applied), so this is a display fix with no migration; spec 016 §7 was corrected (it had codified the wrong field).
- Tests: the details fixture now uses distinct `date`/`created_at`/`updated_at` values and asserts both footer lines plus the Date row; a database test proves a backdated insert stores `created_at` as today.
- Gate: `npm run test:all` green.

[2026-10-19] fix | FinlyApp/src/components/DataRow.tsx, FinlyApp/src/components/TagChip.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/constants/testIds.ts, FinlyApp/tests/component/DataRow.test.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/016-transaction-details-screen/1-spec.md, spec/constitution/3-roadmap.md
- Transaction-details rows now top-align the label with the first line of the value: a long comment (up to 4096 characters) or a block of tag chips no longer leaves "Comment"/"Tags" floating in the middle of the block.
- The tag chips container takes the value column (`flex: 2`), so with many tags the chips wrap and right-align inside it instead of demanding the full row width and collapsing the label to zero size; every tag is shown and the card grows (the screen scrolls).
- `TagChip` is capped to its container and can shrink, so an over-long tag name ellipsizes instead of being clipped by the card edge.
- Tests: a `DataRow` suite (top alignment) and a details case with 12 long tags plus a long comment (both labels present, all chips rendered, value column `flex: 2`).
- Gate: `npm run test:all` green.

[2026-10-19] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/utils/formHints.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/i18n (9 files), FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/utils/recurrenceInfo.test.ts, FinlyApp/tests/utils/formHints.test.ts, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/database/recurringService.test.ts, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- The per-rule catch-up limit is now 5,000 occurrences (daily ~13.7 years, weekly ~96 years) and the same limit guards creation and editing: a rule whose due backlog exceeds it cannot be saved. A daily rule started in 2014 now generates all 4,668 due transactions in one run, so "Next transaction" is always in the future instead of a past cursor stuck at 500 rows.
- A refused rule is blocked by the form (Summary and bottom hint, Save disabled) and rejected by the service (`tooManyOccurrences`) without writing anything. The advice adapts to the draft: "Move the start date later or add an end date" when none is set, "Move the start date later or set an earlier end date" when one already exists (keys `recurring_too_many_occurrences` / `recurring_too_many_occurrences_end` in the 9 languages).
- Recurrence previews expose whether the backlog was truncated, and the Summary shows the warning instead of a capped count; existing rules that were behind finish catching up on the next launch.
- Tests: preview truncation and exact counts, the warning line (create and Future + past), the form hint/disabled Save, the service rejection, and a 4,481-occurrence single-run backfill.
- Gate: `npm run test:all` green (155 files / 1277 tests).

[2026-10-19] fix | FinlyApp/src/database/backup.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/i18n (9 files), FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/screens/DataScreen.test.tsx, spec/features/025-data-backup/1-spec.md, spec/constitution/3-roadmap.md
- Importing a valid-JSON backup that is missing the data the app needs (no user, no account, or no expense/income category) is now rejected **before any write** with a dedicated "Incomplete backup" alert; previously such a file imported and left the app unable to create categories (the missing `users` row made the insert fail with an FK error) until the next launch self-healed it.
- The check (`assertImportableBackup`) runs in `importBackup` after the version check and before `applyBackup`, so the current data is untouched; a genuine export always satisfies it (one user, one account, one category per type).
- New i18n keys `settings_import_incomplete_title` / `settings_import_incomplete_message` in the 9 languages; the corrupt-file case keeps the existing "Invalid backup" message.
- Tests: the pure completeness check (valid + each missing row), an import test asserting the data dump is unchanged, and the Data screen alert branch.

[2026-10-19] feat | FinlyApp/src/constants/types.ts, FinlyApp/src/utils/accountSort.ts, FinlyApp/src/utils/categorySort.ts, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/i18n (9 files), FinlyApp/tests/utils/accountSort.test.ts, FinlyApp/tests/utils/categorySort.test.ts, FinlyApp/tests/component/CategoryGrid.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx, spec/features/011-accounts-screen/1-spec.md, spec/features/008-categories-screen/1-spec.md, spec/constitution/3-roadmap.md
- Accounts now has a sort toggle: **Name** (default, ascending) or **Balance** (descending on the first press), with the direction flipping from the active field or the arrow. The Total account always stays first (it is an aggregate), and sorting applies to the searched subset; ties break by display name, then id.
- Categories now has a sort toggle: **Name** (default, ascending) or **Usage** (lifetime transactions, descending). Each tile shows its lifetime count as a small gray badge over the icon (hidden when the count is 0, and appended to the tile accessibility label); Others/Other stay pinned last in both modes.
- New constants (`ACCOUNT_SORT_BY`, `CATEGORY_SORT_BY`), pure helpers (`utils/accountSort`, `utils/categorySort`) and `SortToggle` field builders; four i18n keys (name/balance/usage) in the 9 languages.
- Both sorts are session-only, consistent with the other lists until the persistence follow-up.
- Tests: the two sort helpers (pinned rows, natural directions, ties, no mutation), the Accounts screen order + direction flip, the Categories screen usage order + counts + pinned fallback, and the CategoryGrid count badge.

[2026-10-19] style | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx, spec/features/008-categories-screen/1-spec.md
- Categories: the sort separator now spans the full width and the grid starts 16 px below it in normal and selection mode, matching Tags/Comments/Accounts.
- Categories: the counter above the strip uses the shared COUNTER_STYLE, so the spacing rhythm is identical to the other list screens.
- Updated the Categories screen test to expect the permanent 16 px gap below the separator.

[2026-10-20] feat | FinlyApp/src/constants/types.ts, FinlyApp/src/utils/sortPreference.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/utils/sortPreference.test.ts, FinlyApp/tests/database/schemas.test.ts, FinlyApp/tests/database/contractSuite.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/hooks/useTransactionListScreen.test.tsx, FinlyApp/tests/screens/{Tags,Comments,Recurring,Accounts,Categories}Screen.test.tsx, spec/features/008-categories-screen/1-spec.md, spec/features/011-accounts-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/027-comments-management/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, AGENTS.md
- Config: 14 sort keys (field + direction for Tags, Comments, Recurring, Transactions, All transactions, Accounts and Categories) with Zod enums, defaults and DB key mappings; no migration needed.
- Screens now derive the sort from the config context and persist it through updateConfig; Transactions and All transactions keep independent preferences and filters/search stay session-only.
- Shared sortPreference helpers (toggleSortDirection, nextSortPreference) and a TRANSACTION_SORT_SCOPES constant replace the duplicated toggle logic.
- The test config stub now merges partials and re-renders like the real provider, so sort changes are exercised end to end.
- Tests: sort helpers, Zod/sanitize cases, config get/save round-trip, screen restore + persist assertions and transaction hook scope tests; specs, roadmap and AGENTS updated.

[2026-10-20] style | FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/020-tag-home-filter/1-spec.md, spec/constitution/3-roadmap.md
- Transactions and All transactions: the recurring view chip (plus the category pill on All transactions) and the Date/Amount sort now sit on two separate rows, so every control is visible at a glance at 375px.
- The first row keeps the horizontal scroll for long category selections; the sort row reuses the shared SortRow and its standard spacing. No behaviour change.
- Specs 014/015/020 updated, roadmap and changelog entries added.

[2026-10-20] style | FinlyApp/src/components/componentStyles.ts, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Controls: the account/balance header is separated from the filter rows by the standard 16px on Transactions, All transactions and Recurring (8px stack gap + the new CONTROLS_GROUP_TOP_GAP margin).
- Recurring: the status filter and the sort now sit on separate rows (status pill first, sort below), matching the transaction screens.
- Intra-group spacing stays 8px and the sort rows keep the shared SortRow padding; no behaviour change. Specs 014/015/028, roadmap and changelog updated.

[2026-10-20] style | FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/tests/component/ListItemRow.test.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, FinlyApp/tests/component/RecurringRow.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/tests/screens/CommentsScreen.test.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/011-accounts-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/016-transaction-details-screen/1-spec.md, spec/features/027-comments-management/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- ListItemRow: new titleLines/subtitleLines props (default 1) let each list choose its cap.
- Accounts notes use 3 lines, comments and transaction descriptions 2 lines, recurring rule names 2 lines, and the Transactions category header 2 lines; transaction details let the rule name wrap.
- Recurring status chip label widened to 160 so multi-status labels are not clipped.
- Category tiles, pills, modal rows and metadata keep one line by design. Tests, specs 011/014/016/027/028, roadmap and changelog updated.

[2026-10-21] style | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Drawer: long menu labels now render on up to two lines (DrawerItem clamps string labels to one), so translations like Spanish 'Todas las transacciones' are not clipped; short labels stay single-line.
- Headers: long titles use the compact size (14) and a bounded width, preventing the title from overlapping the header buttons; they ellipsize on very narrow screens while the drawer shows the full label.
- 6-screens conventions, roadmap and changelog updated.

[2026-10-21] style | FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/i18n (9 files), spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- All transactions: the category pill shows shorter type-aware labels (All expenses / All income) and its text cap grows from 120 to 160, so the label is never ellipsized in any of the 9 languages.
- Translations updated in all 9 files; the neutral All categories label is unchanged.
- Spec 015, roadmap and changelog updated.

[2026-10-21] fix | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Header titles: one uniform size (17) for every screen and language, scaled only by the Settings text size; long titles now wrap to two lines instead of shrinking the font.
- Removed the compact-size rule for labels over 18 characters; the bounded title never overlaps the header buttons and ellipsizes only beyond two lines.
- Conventions (6-screens), roadmap and changelog updated.

[2026-10-21] feat | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Recurring card: when the draft would create more than 5000 transactions, the card switches from the primary tint to the red error tint (border and background) until the rule is valid again.
- Applies to both create and edit (including Future + past), matching the existing Save block; the helper is shared with the primary card colors.
- Tests cover the primary/red tints and an edit that would exceed the limit; spec 028 and 6-screens updated.

[2026-10-21] fix | FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/storage/indexedDb.ts, FinlyApp/src/database/sqliteWeb.ts, FinlyApp/src/database/engine.web.ts, FinlyApp/src/database/engine.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/utils/recurringRuleValidation.ts, FinlyApp/src/utils/errors.ts, FinlyApp/src/i18n (9 files), FinlyApp/app.json, FinlyApp/vitest.config.mts, FinlyApp/tests/database/{schemas,backup,contractSuite,contractTypes,indexedDbStorage,sqliteWebEngine,recurringService,transactionCreatedAt,helpers/sqliteHarness}, spec/features/025-data-backup/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/7-platform-differences.md, spec/constitution/3-roadmap.md
- Config: per-field sanitize keeps the valid preferences when one value is corrupt.
- Backups: require the app user (id 1), read the 9 tables in one transaction, validate imported recurring rules, re-check completeness in applyBackup and init the DB before export/import.
- Accounts: deleting the total account no longer deletes its transactions.
- Web: IndexedDB read/open failures fail closed, failed writes retry once then show a one-time alert, and a failed BEGIN no longer disables persistence.
- Recurring: atomic create/edit, built-schedule last-day validation, cap parity with the form and an interval cap; failure-injection tests.
- Tests: deterministic concurrency/created-at, harness user_version, raised Vitest timeouts; permissions block RECORD_AUDIO. Version stays 2.2.0/versionCode 3.

[2026-10-21] feat | FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/utils/categoryFilterSelection.ts, FinlyApp/src/constants/testIds.ts, FinlyApp/src/i18n (9 files), FinlyApp/tests/utils/categoryFilterSelection.test.ts, FinlyApp/tests/component/CategoryFilterModal.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, spec/features/021-category-filter-modal/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- All transactions category modal: preset chips All categories / All expenses / All income on the All tab (only the matching one on type tabs); tapping the active preset clears the selection.
- Apply and the screen pill are selection-based: full sets read All categories / All expenses / All income, other selections keep the count; empty keeps the type-aware label.
- Shared classifyCategorySelection helper, new testIDs, filter_apply_all now 'Apply (All categories)' in the 9 languages. Tests and specs 021/015 updated.

[2026-10-21] refactor | FinlyApp/src/components (a11y roles/states), FinlyApp/src/screens (a11y + errors), FinlyApp/src/hooks/useSearchFilter.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/App.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/i18n (9 files), FinlyApp/eslint.config.mjs, FinlyApp/package.json, FinlyApp/tests/component/{CategoryTile,ListItemRow,SortToggle,TabBar,PeriodTabs,ToggleRow,TransactionListBody}, FinlyApp/tests/screens/{CategoriesScreen,ModifyRecurringScreen,PersonalizationScreen}, FinlyApp/tests/component/RepeatSection.test.tsx, spec/constitution/3-roadmap.md
- Accessibility: button/tab/switch roles and selected/checked states on rows, tiles, sort fields, tabs, filter chips and icon-only controls; localized sort direction, DayPicker today/selected and stepper labels (7 keys).
- Lists: loading spinner instead of the empty-state flash, removed removeClippedSubviews, lexicographic date sort, and language-change refresh for localized sorts/search.
- Errors: recurring name and comments loads are logged/surfaced; the App DB error is localized with details.
- Lint: 0 warnings enforced (--max-warnings 0), boundaries noise off for non-app files, unused vars/imports and effect deps fixed, dead FormError/i18n keys removed, drawer inactive tint fixed.

[2026-10-21] refactor | FinlyApp/src/utils/errors.ts, FinlyApp/App.tsx, FinlyApp/src/database/engine.web.ts, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/components/ErrorBoundary.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/hooks/useDeferredRefresh.ts, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/tests/utils/errors.test.ts
- Added logError(prefix, error, ...extra) and extended ERROR_PREFIXES with the load/refresh/internal log prefixes, so no call site hardcodes a developer error string.
- Replaced every inline console.error('...') prefix across screens, contexts, hooks, ErrorBoundary, the web engine and photo cleanup; runWithErrorAlert now uses the same helper.
- Added the missing config-load log (was silent) and unified the two photo-delete messages. Tests cover logError and the full prefix list.

[2026-10-21] docs | docs/harnesses.md, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, spec/constitution/5-validations.md, spec/constitution/6-screens.md, spec/features/002-db-design/1-spec.md, spec/features/004-add-transaction-screen/1-spec.md, spec/features/005-add-category-screen/1-spec.md, spec/features/006-create-category-screen/1-spec.md, spec/features/008-categories-screen/1-spec.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/011-accounts-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/013-create-account-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/019-tag-transactions/1-spec.md, spec/features/020-tag-home-filter/1-spec.md, spec/features/022-total-account/1-spec.md, spec/features/023-photo-attachment/1-spec.md, spec/features/024-photo-on-web/1-spec.md, spec/features/025-data-backup/1-spec.md, spec/features/026-account-initial-balance/1-spec.md, spec/features/027-comments-management/1-spec.md
- 002 now documents the real engine: sql.js + IndexedDB on web, versioned migrations (SCHEMA_VERSION 4), seed self-heal, the single runExclusiveDb queue, per-field config sanitize, the Total-account delete guard, recurring tables and the full config key set.
- Removed stale web localStorage/web*Repo references from specs 004-022, fixed the tags persistence note in 017, and updated every language list to the 9 supported languages (018, 023-027).
- 023 reconciled with 024: photos are available on web through the gallery/file picker with base64 data URIs, camera stays native-only, and cleanup removes native files while web only drops the array entry.
- Constitution: tech-stack tree now labels Zod schemas correctly, adds Drizzle, transactionQueue and photoCleanup, and seeds 2 accounts; 5-validations gained the accessibility role/state conventions; 6-screens gained the list-body spinner and the current screen map; roadmap counts/logging updated.
- Harness docs: baseline 161 files / 1341 tests, lint enforces 0 warnings, and Drizzle is documented as implemented (sqlite-proxy).
- Docs-only change; npm run test:all remains green.

[2026-10-21] docs | AGENTS.md
- Lint documentation now states that npm run lint enforces 0 errors and 0 warnings (--max-warnings 0).

[2026-10-21] refactor | FinlyApp/src/utils/errors.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/utils/errors.test.ts, FinlyApp/tests/screens/DataScreen.test.tsx
- Added the seven data-screen prefixes to ERROR_PREFIXES: backupShare, backupExport, backupRead, backupImport, transactionsDeleteAll, dataDeleteAll and factoryReset.
- DataScreen now logs every failure through logError; no inline console.error prefixes remain in the app.
- Updated the prefix vocabulary test and asserted the shared prefix in the export-failure and incomplete-import tests; test:all green (161 files / 1341 tests).

[2026-10-22] docs | images/screenshots/ (v3 set), README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, docs/screenshots.md, docs/harnesses.md, spec/constitution/3-roadmap.md, FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/scripts/screenshots/fixture.json, FinlyApp/scripts/screenshots/manifest.mjs, FinlyApp/scripts/screenshots/capture.mjs, FinlyApp/tests/tooling/screenshots.test.ts
- Added the reusable `npm run screenshots` workflow (Playwright Core + installed Chrome): it starts/stops Expo web, freezes the clock at 2026-10-21, imports the committed fixture and captures the manifest at 375x812.
- Added the 20-screen v3 set from the mock backup, with two fresh empty states captured before import, plus the new Category filter, Comments and Recurring screens.
- Updated all 9 READMEs to the v3 links and translated captions; the v2 files stay for history.
- Added the fixture/README tooling test and docs/screenshots.md; harness baseline is now 162 files / 1343 tests.

[2026-10-22] chore | .gitignore
- Ignore the root node_modules cache directory created by Vitest runs; app dependencies remain in FinlyApp/node_modules.

[2026-10-22] docs | images/screenshots/v3.1-02-hamburger.png, images/screenshots/v3-02-hamburger.png, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, FinlyApp/scripts/screenshots/manifest.mjs, FinlyApp/scripts/screenshots/capture.mjs, FinlyApp/tests/tooling/screenshots.test.ts, docs/screenshots.md, spec/constitution/3-roadmap.md
- Renamed the refreshed hamburger capture to v3.1-02-hamburger.png (previously tracked as v3-02-hamburger.png) so GitHub shows it as a new image instead of a modified binary.
- Updated the 9 READMEs, the screenshot manifest/capture helper (per-screen name override), the tooling test and docs/screenshots.md.

[2026-10-22] docs | images/screenshots/ (v3.2 set), README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, FinlyApp/scripts/screenshots/manifest.mjs, FinlyApp/scripts/screenshots/capture.mjs, FinlyApp/tests/tooling/screenshots.test.ts, docs/screenshots.md, docs/harnesses.md, spec/constitution/3-roadmap.md
- Rebuilt the README screenshots as the 30-screen v3.2 set in drawer order: Home, hamburger, Add transaction/date picker, All transactions, Recurring, Accounts, Categories, Tags, Comments, and Settings with its subpages last.
- Added Modify transaction, New/Edit recurring rule, Create/Modify account, Create/Modify category, Create/Modify tag and Edit comment screenshots; create forms use filled examples and recurring forms capture the schedule section.
- Replaced the old v3/v3.1 images with v3.2-<index>-<slug> files and updated all 9 READMEs with the exact manifest order and translated captions.
- The tooling test now imports SCREENS/SET and enforces the README order; docs/screenshots, harness and roadmap updated. npm run test:all green (162 files / 1343 tests).

[2026-10-22] fix | FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, FinlyApp/tests/component/helpers/appStub.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/utils/photoUtils.ts, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/database/backup.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/database/storage/indexedDb.ts, FinlyApp/modules/finly-share/ios/FinlyShare.podspec, FinlyApp/eas.json, .easignore, FinlyApp/tests/hooks/usePhotos.test.tsx, FinlyApp/tests/utils/photoUtils.test.ts, FinlyApp/tests/utils/backupIO.web.test.ts, FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/database/indexedDbStorage.test.ts, spec/features/025-data-backup/1-spec.md
- Home headline now uses the active account balance, so account initial balances are included again.
- Photo removal no longer deletes files immediately; files are deleted only after a successful save/delete, and the details screen relies on the repository cleanup.
- Web backup import cancels the focus fallback timer, waits for FileReader and surfaces read errors.
- Backup imports now enforce USER_ID scoping, a real non-total account and category/type consistency, and normalize legacy date-only transaction dates.
- Web IndexedDB failures now fail closed, and writes resolve only after the transaction commits.
- Added the missing FinlyShare iOS podspec, a preview-simulator EAS profile and EAS ignore rules for native module build outputs.
- Documented that native photo backups are URI-only and not portable across reinstalls/devices; test:all green (162 files / 1347 tests).

[2026-10-22] fix | FinlyApp/modules/finly-share/ios/FinlyShareModule.swift
- Defined the missing MissingCurrentViewControllerException used by the iOS share module; the first free EAS simulator build exposed the Swift compile error.

[2026-10-22] fix | FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/hooks/useResetOnOpen.ts, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/hooks/useDebouncedCallback.ts, FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/hooks/useBulkDelete.ts, FinlyApp/src/hooks/useTransactionListScreen.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/context/ConfigContext.test.tsx, FinlyApp/tests/screens/DataScreen.test.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, FinlyApp/tests/component/CommentInput.test.tsx, FinlyApp/tests/hooks/useResetOnOpen.test.tsx, FinlyApp/tests/hooks/useNameDuplicateCheck.test.tsx, FinlyApp/tests/hooks/useBulkDelete.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- AppContext loads recurring/reference data once after config loading, applies Home defaults without reloading, initialises the period from config and guards stale/account-invalid state.
- ConfigContext merges from the latest config, serializes saves, rolls back only the failed fields and returns a Promise; DataScreen applies the imported/reset config before resetAll.
- OptionPicker tracks option values and useResetOnOpen only resets on open; duplicate-name checks, comment suggestions, select mode, bulk deletes and useFocusLoad now guard stale results and re-entry.
- Added/updated context, picker, comment, bulk-delete and reset-on-open tests; test:all green (162 files / 1353 tests).

[2026-10-22] fix | FinlyApp/src/utils/formatters.ts, FinlyApp/src/utils/periodNavigation.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/tests/utils/formatters.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Week math and labels now share firstDayOfWeek, so Sunday-first weeks use Sunday-Saturday consistently.
- Amount sorting uses a flat list without date headers; rows carry their own date.
- Bulk category transfer uses one modal with inline steps instead of nesting a second RN Modal.
- Applied UI fixes: Home list FAB padding, ColorGrid wrapping, TagSection search reset, MonthGrid year check, inactive destructive buttons, loading spinners, and a wider account pill for localized names.
- Browser-verified the Catalan account pill, Sunday-first week label and flat amount-sorted list; test:all green (162 files / 1355 tests).

[2026-10-22] fix | FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/tests/component/ListItemRow.test.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Added a meta slot to ListItemRow between the title and subtitle.
- Amount-sorted rows now show the date with a calendar icon and semibold weight before the comment, followed by tags and the recurring name.
- Added tests for the meta order and date-before-comment layout; test:all green (162 files / 1358 tests).

[2026-10-22] fix | FinlyApp/src/components/DateIcon.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/component/RecurringRow.test.tsx, FinlyApp/tests/screens/TagsScreen.test.tsx, FinlyApp/tests/screens/CommentsScreen.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Added a shared DateIcon for calendar (scheduled dates) and time (history metadata).
- Date-sort headers and the period button now show calendar icons; Tags/Comments/Recurring created-on use time icons, and Recurring next due uses a calendar icon.
- Added icon assertions to the date header, period, tags, comments and recurring tests; test:all green (162 files / 1359 tests).

[2026-10-22] fix | FinlyApp/src/components/DateIcon.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Added a time icon beside the Created footer in Transaction details and a refresh icon beside Updated (the label differentiates history from edit).
- Moved the date-label top margin from the text to the row, so the clock and calendar icons center with their labels in Tags, Comments and Recurring.
- Extended the details footer test for both icons; test:all green (162 files / 1359 tests).

[2026-10-22] feat | FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/utils/formatters.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/utils/formatters.test.ts, FinlyApp/tests/i18n/range.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Reworked custom period ranges into two lines: the start date on top and the end date below.
- Replaced the generic from/to wording with localised, capitalised start/end phrases in all 9 languages; the start year appears only when the range crosses a year boundary.
- Custom mode now uses the full width without empty arrow slots, and the calendar modal header shares the same wording.
- Added all-language range tests and browser-checked Home and All transactions at 375px; test:all green (163 files / 1371 tests).

[2026-10-23] feat | FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/utils/formatters.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/utils/formatters.test.ts, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/component/CalendarModal.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Day period now shows a short month in the compact box (22 Oct 2026); the modal keeps the full date.
- Week period stays one line with short months, while the week modal subtitle shows full month names and the year and the week rows stay compact.
- Reduced period-button horizontal padding to 12px so the short day/week strings stay safe on narrow screens and large text.
- Renamed the custom "All" shortcut to "This year" and removed the redundant top title line; it covers 1 January to today.
- Added formatter and calendar tests and browser-checked day, week and this-year states at 375px; test:all green (163 files / 1373 tests).

[2026-10-23] fix | FinlyApp/src/i18n/ca.ts, FinlyApp/tests/i18n/encoding.test.ts, docs/harnesses.md
- Corrected the Catalan Categories sort label from "?s" to "Ús".
- Added an i18n source encoding test for replacement characters, mojibake and misplaced question marks, plus question-mark consistency with English; test:all green (164 files / 1375 tests).

[2026-10-23] feat | FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/settings/CheckboxRow.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/PeriodPicker.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Replaced the custom period checkbox with the standard CheckboxRow checkbox and check mark.
- Added quick ranges in a 2x2 grid: This year, 30 days, 90 days and 12 months, with one preset active at a time.
- 30 and 90 days include today; 12 months uses a 12-month calendar shift. Pressing the active preset returns to the manual day picker.
- Added PeriodPicker preset tests and browser-checked the checked state and ranges at 375px; test:all green (165 files / 1380 tests).

[2026-10-23] fix | FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/utils/formatters.ts, FinlyApp/tests/utils/formatters.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Reordered the quick-range presets into two centred rows: This year / 12 months, then 30 days / 90 days.
- Fixed week modal subtitles to show both years when a week crosses a year boundary, e.g. 29 December 2025 - 4 January 2026.
- Added cross-year week coverage; test:all green (165 files / 1381 tests).

[2026-10-23] fix | FinlyApp/src/components/calendars/PeriodPicker.tsx, spec/constitution/3-roadmap.md
- Switched the period presets from independently centred rows to equal-width columns, so both checkbox squares align horizontally while the grid stays centred.
- Browser-verified the aligned 2x2 grid at 375px; test:all green (165 files / 1381 tests).

[2026-10-23] fix | FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/tests/component/PeriodPicker.test.tsx, spec/constitution/3-roadmap.md
- Period presets now derive their checked state from the current range, so the calendar stays visible when a preset is applied.
- Changing dates in the calendar unchecks the matching preset, while selecting a preset's exact range checks it automatically.
- Added tests for automatic checking, visible calendar, unchecking after edits and reapplying an active preset; test:all green (165 files / 1381 tests).

[2026-10-23] feat | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/ModalShell.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/calendarStyles.ts, FinlyApp/tests/component/PeriodPicker.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Calendar modals now use a fixed 82% height with a fixed header, scrollable body and fixed Cancel/OK footer, so all picker modes share the same window height.
- Month and Year pickers now use a 3x4 grid, filling more of the standard-height body.
- The custom period indicator is always visible, and selecting an end date resets the next tap to choosing a new start date.
- Added reset-phase coverage and browser-verified the custom and month modals at 375px and a shorter viewport; test:all green (165 files / 1382 tests).

[2026-10-23] feat | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/calendarStyles.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/utils/formatters.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Calendar headers now always reserve two left-aligned information lines: Day/Month/Year keep one line plus a blank line, Week shows full start/end dates with both years, and Period shows its Desde/hasta range.
- Period presets and the start/end indicator now sit below the calendar, while Month and Year reserve an empty Month-row spacer so all picker top areas align.
- Added week-line and calendar-header tests and browser-checked Day, Week, Month and Period modals at 375px; test:all green (165 files / 1384 tests).

[2026-10-23] fix | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, spec/constitution/3-roadmap.md
- Reduced the standard calendar modal height from 82% to 73%, so the Period presets and instruction fill the lower area and other pickers keep a smaller residual gap.
- Restyled the Period start/end instruction as muted, left-aligned 12px hint text with no surface or button-like padding.
- Browser-checked the Period and Day modals at 375px; test:all green (165 files / 1384 tests).

[2026-10-23] fix | FinlyApp/src/components/CalendarModal.tsx, spec/constitution/3-roadmap.md
- Calendar modals now size to their content up to the 85% cap instead of using a fixed 73% height.
- Day, Week, Month and Year are compact, while Period remains taller for its presets and start/end hint; the forced bottom gap is gone.
- Browser-checked the content-fit Period and Day modals at 375px; test:all green (165 files / 1384 tests).

[2026-10-23] refactor | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/calendarStyles.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/utils/formatters.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Added correct Previous years/Next years accessibility labels to the Year picker arrows.
- Consolidated week formatting around the shared week-lines helper, mapped the preset checkboxes and named the Month-row spacer height.
- Changed the calendar modal cap to 94% with 12px overlay padding so the Period hint stays visible at 375x667.
- Added year-page label coverage; test:all green (165 files / 1385 tests).

[2026-10-23] docs | spec/features/001-home-screen/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md
- Updated Home spec 001 for the custom calendar modal, two-line headers, quick presets and derived checked state.
- Documented the current calendar layout, Period presets/hint and Month/Year 3x4 alignment in 6-screens, and noted the shared presets in spec 015.
- Corrected the All Transactions default period and refreshed the WeekPicker example in programming-concepts.

[2026-10-23] fix | FinlyApp/src/components/RecurringRow.tsx, FinlyApp/tests/component/RecurringRow.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Recurring rule rows now allow up to two frequency-summary lines and ellipsize after the second.
- Added long-summary coverage and flushed pending deferred refreshes in ModifyCategoryScreen tests to prevent Vitest worker teardown errors.
- test:all green (165 files / 1386 tests).

[2026-10-23] refactor | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/app.json, FinlyApp/package.json, FinlyApp/package-lock.json, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md
- Kept the Period header's second line blank while choosing an end date, avoiding a duplicated start date.
- Added accessibility labels, selected state and button roles to WeekPicker rows.
- Removed the unused DateTimePicker dependency and Expo config plugin and updated the tech-stack doc.
- Browser-checked the Period modal at 320px and the pending-end header; test:all green (165 files / 1386 tests).

[2026-10-23] feat | FinlyApp/src/database/schemas.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/database/schemas.test.ts, FinlyApp/tests/screens/HomeScreen.test.tsx, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Saved the Home chart type as the `homeChartType` config preference, defaulting to the donut chart.
- Home now reads the saved chart type and persists toggles through ConfigContext; the existing chart toggle updates the preference.
- Added schema sanitization and Home toggle coverage; browser-verified bar chart persistence across reload; test:all green (165 files / 1387 tests).

[2026-10-23] feat | FinlyApp/src/components/form/FormSectionHeader.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/screens/AddTransactionScreen.test.tsx, FinlyApp/tests/screens/ModifyTransactionScreen.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/6-screens.md
- Added a shared FormSectionHeader with a decorative text-colored icon and optional right-side action.
- Added the missing Amount and Account headers, removed the duplicate label inside the account card and added a chevron-down affordance.
- Added section icons to Categories, Date, Tags, Comment and Photo; changed the Recurring icon from primary to the title text color.
- Updated form specs and screen documentation; test:all green (165 files / 1387 tests).

[2026-10-23] fix | FinlyApp/src/components/form/FormSectionHeader.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, spec/constitution/6-screens.md
- Standardized the top gap of every form section header to 16px and removed the extra bottom margins that made Account and Photo spacing inconsistent.
- Amount keeps an 8px top offset to combine with the TabBar's 8px margin, yielding the same 16px visual gap.
- test:all green (165 files / 1387 tests).

[2026-10-23] fix | FinlyApp/src/components/CommentInput.tsx, spec/constitution/6-screens.md
- Moved the Comment counter inside the multiline comment box at the bottom-right, reserving bottom padding so it does not add a separate line.
- This keeps the Photo section at the standard 16px header gap while preserving the counter below the comment text.
- Browser-checked the Add transaction form; test:all green (165 files / 1387 tests).

[2026-10-24] fix | FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/constitution/6-screens.md
- Aligned section icons everywhere: Date calendar-outline, Tags pricetag-outline, Comment chatbubble-ellipses-outline and Photos image-outline.
- Renamed the form Photo section to Photos (add_photos) while keeping the add-photo action text singular.
- Updated Transaction details, drawer/screen headers and Comments empty state; browser-verified the form and details at 375px.
- Corrected the Add/Modify specs: the web photo section is visible with gallery-only picking.
- test:all green (165 files / 1387 tests).

[2026-10-24] docs | spec/features/023-photo-attachment/1-spec.md
- Documented the Photos section title and image-outline icon in the photo-attachment spec.

[2026-10-24] fix | FinlyApp/src/components/TransactionForm.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/6-screens.md
- Aligned the recurring Name focus scroll with the Recurring header top, removing the strip of the previous Day section above it.
- Updated the recurring and keyboard-handling specs to document the header-aligned reveal.
- Verified on the finly_test Android emulator; test:all green (165 files / 1387 tests).

[2026-10-25] refactor | FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/tests/component/LabeledTextField.test.tsx, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/013-create-account-screen/1-spec.md, spec/features/027-comments-management/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Added a shared multiline inline counter placement; transaction Comment, Modify comment and Account note now render it inside the input at the bottom-right.
- Kept single-line name counters below their inputs and normalized the five spacing variants to the shared formStyles.counter.
- Reused the inline tokens in CommentInput and added LabeledTextField coverage for both placements.
- Updated account/comment specs, design docs, roadmap and harness baseline; browser-verified at 375px; test:all green (165 files / 1389 tests).

[2026-10-25] fix | FinlyApp/App.tsx, FinlyApp/src/components/WebTabBlocked.tsx, FinlyApp/src/hooks/useWebTabLock.ts, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/database/maintenance.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/utils/photoData.ts, FinlyApp/src/utils/photoUtils.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/helpers/appStub.ts, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/context/ConfigContext.test.tsx, FinlyApp/tests/database/backupCleanup.test.ts, FinlyApp/tests/database/maintenance.test.ts, FinlyApp/tests/database/photoCleanup.test.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/hooks/useWebTabLock.test.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/features/001-home-screen/1-spec.md, spec/features/025-data-backup/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md, spec/constitution/7-platform-differences.md, docs/harnesses.md
- Config saves recover the persisted values after a failed queued write, so an older failure cannot silently drop a newer preference.
- Factory reset, delete-all-data and import clean old native photos after commit; import keeps files still referenced by the snapshot.
- Web now holds an exclusive finly-db lock and blocks a second tab with a Try again screen instead of overwriting the first tab's data.
- Refreshing accounts replaces the active account object; refreshing tags prunes invisible Home and local tag filters.
- Recurring delete reports failures and ignores a second confirm; startup load failures show a retry screen instead of an infinite spinner.
- WeekPicker, MonthGrid and YearGrid follow the date prop when reopened after a fast-arrow date change.
- Added tests and updated specs/platform notes; browser-verified the two-tab guard at 375px; test:all green (168 files / 1409 tests).

[2026-10-25] test | FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/tests/hooks/useTransactionFilters.test.tsx
- Guarded local tag-filter pruning until the tag list finishes loading, so route tag filters are not cleared on first render.
- test:all green (168 files / 1410 tests).

[2026-10-25] fix | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/MonthNav.tsx, FinlyApp/src/components/calendars/YearNav.tsx, FinlyApp/src/hooks/useToday.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/component/PeriodPicker.test.tsx, FinlyApp/tests/hooks/useToday.test.tsx, FinlyApp/tests/utils/formatters.test.ts, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md, docs/harnesses.md
- Disabled custom-range OK until the end date is selected; tapping the same day twice still creates a one-day range.
- Added both years to compact week labels when the week crosses a year boundary.
- Added a shared useToday hook that refreshes at midnight and on app/tab activation for the calendar pickers and DaySelector.
- Added 90-day/12-month preset, minDate forwarding and cross-year tests; browser-verified the custom-range OK state at 375px; test:all green (169 files / 1415 tests).

[2026-10-25] fix | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/form/FormSectionHeader.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/DataRow.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/form/PrimaryButton.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, FinlyApp/tests/component/LabeledTextField.test.tsx, FinlyApp/tests/component/PhotoSection.test.tsx, FinlyApp/tests/component/CommentInput.test.tsx, FinlyApp/tests/component/FormSectionHeader.test.tsx, FinlyApp/tests/component/DataRow.test.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md, docs/harnesses.md
- Account picker now has a button role and Account: <name> label; its chevron is hidden.
- LabeledTextField uses the visible label as the accessible name, covering the Account Note field.
- Photo add/remove and source options expose button roles; the add tile is labelled Add photo.
- Comment suggestions are pressable/focusable buttons while keeping the blur guard.
- Section titles are headings; decorative icons/currency symbols are hidden; chips/options expose selected state and disabled steppers dim.
- Added hit areas, tests and accessibility docs; browser-verified account/photo/heading labels at 375px; test:all green (170 files / 1418 tests).

[2026-10-25] fix | FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/CommentInput.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Moved the comment suggestions panel inside the Comment section, below its header and above the input, so it no longer touches the Tags area.
- Added a bulb icon, localized Suggestions heading and Tap to reuse hint; suggestion rows are 44px and expose an accessibility hint.
- Updated tests and comment/accessibility specs; browser-verified the panel at 375px; test:all green (170 files / 1418 tests).

[2026-10-26] chore | FinlyApp/package.json, FinlyApp/package-lock.json
- Bumped Expo to ~57.0.31 and expo-sharing to ~57.0.24.
- expo install --check and expo-doctor (21/21) pass; test:all green (170 files / 1418 tests).
- Prebuilt Android and rebuilt the release APK; browser smoke-tested Home and Add transaction.

[2026-10-26] fix | FinlyApp/src/components/form/CharCounter.tsx, FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/tests/component/LabeledTextField.test.tsx, FinlyApp/tests/component/CommentInput.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/screens/CreateAccountScreen.test.tsx, FinlyApp/tests/screens/ModifyCommentScreen.test.tsx, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md, docs/harnesses.md
- LabeledTextField now keeps legacy values above the configured limit editable; raw Comment and Modify Category inputs follow the same max(limit, value.length) rule.
- Inline counter reserve is derived from the scaled counter height and OS font scale, preventing overlap at Large text.
- Added over-limit and large-text coverage for LabeledTextField, CommentInput, ModifyCategory, CreateAccount Note and Modify Comment; test:all green (170 files / 1425 tests).

[2026-10-26] test | FinlyApp/tests/screens/DataScreen.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx
- Mocked the maintenance cleanup wrappers in DataScreen tests, removing the accidental getDatabase warning.
- Silenced the expected recurring-delete console error while still asserting the failure path.
- Reran the suite twice with no act, getDatabase or recurring-delete warnings; test:all green (170 files / 1425 tests).

[2026-10-26] fix | FinlyApp/src/database/backup.ts, FinlyApp/src/utils/photoUtils.ts, FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/utils/photoUtils.test.ts, spec/features/025-data-backup/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Backup import now rejects bad recurring next-due/anchor/active values, missing account/category/rule/tag references and Total-account rows before writing.
- Generated transactions must reference a rule and carry a valid date-only recurrence date.
- Native photo deletion is restricted to the app documents/photo root, ignoring arbitrary file URIs from imported backups.
- Added validation/allowlist tests; test:all green (170 files / 1427 tests).

[2026-10-26] fix | FinlyApp/src/database/transactionQueue.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/tagRepo.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/tests/database/transactionConcurrency.test.ts, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Reproduced a direct write joining an open catch-up transaction and being rolled back with it.
- Added runExclusiveWrite/serializeWrites and routed standalone account, category, tag, recurring and comment writes through the shared transaction queue.
- Added a concurrency regression test; test:all green (170 files / 1428 tests).

[2026-10-26] fix | FinlyApp/src/hooks/useKeyboardInset.ts, FinlyApp/tests/hooks/useKeyboardLift.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Hidden modals no longer accumulate keyboard height; useKeyboardLift only grows while visible and resets while hidden.
- This fixes the Month/Week/Year picker opening clipped at the top after using a form keyboard.
- Added a regression test and verified the Month modal centered on the Android release APK; test:all green (170 files / 1429 tests).

[2026-10-26] fix | FinlyApp/src/hooks/usePhotos.ts, FinlyApp/tests/hooks/usePhotos.test.tsx, spec/features/023-photo-attachment/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Awaited the asynchronous File.copy before appending a new photo URI to preview state.
- This fixes the first camera/gallery photo rendering as a black square while later photos appeared normally.
- Added a deferred-copy regression test; test:all green (170 files / 1430 tests).

[2026-10-26] fix | FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/tests/component/CalculatorModal.test.tsx, spec/features/007-calculator/1-spec.md, spec/constitution/3-roadmap.md
- Calculator: '=' now commits the rounded result, a following operator chains from it, a digit starts fresh, and reopening resets the modal
- Calculator: added commit-on-equals and reset-on-open regression tests.

[2026-10-26] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/i18n/*.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/utils/recurrenceInfo.test.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Recurring: an ended rule no longer shows a phantom Next date one day past its end date; the Summary says it has ended and the anchor keeps the post-end cursor
- Recurring: added the ended-Summary message in the 9 languages and regression tests for the anchor, plan, Summary and edit screen.

[2026-10-26] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/utils/recurrenceInfo.test.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Recurring: extending a shortened end date now checks the rule's generated occurrence dates, so an already-created today is skipped and the Summary starts at tomorrow
- Recurring: added regression tests for the anchor, plan, Summary and edit screen.

[2026-10-26] fix | FinlyApp/src/components/ModalShell.tsx, FinlyApp/tests/component/ModalShell.test.tsx, spec/constitution/6-screens.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- ModalShell now dismisses the focused form input when it opens, so a modal's keyboard cannot re-trigger the form reveal scroll behind it (e.g. Recurring name then Add tag)
- Added a ModalShell regression test; test:all green (171 files / 1445 tests).

[2026-10-26] fix | FinlyApp/src/components/SelectionCheckbox.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/tests/component/SelectionCheckbox.test.tsx, FinlyApp/tests/component/RecurringRow.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx, spec/constitution/6-screens.md, spec/features/011-accounts-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Selection: added a shared leading SelectionCheckbox and standardized Accounts, Recurring, Tags, Comments, Transactions and Select all on it
- Accounts keeps the balance visible in select mode; the Recurring checkbox, badge and text now share one tappable left area
- Added selection regression tests; test:all green (172 files / 1449 tests).

[2026-10-26] fix | FinlyApp/src/constants/calendar.ts, FinlyApp/src/utils/calendarBounds.ts, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/constants/testIds.ts, FinlyApp/tests/utils/calendarBounds.test.ts, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/DayPicker.test.tsx, FinlyApp/tests/component/MonthGrid.test.tsx, FinlyApp/tests/component/YearGrid.test.tsx, FinlyApp/tests/component/WeekPicker.test.tsx, spec/constitution/6-screens.md, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md
- Calendar: added the absolute 1900-01-01 floor and made every picker use the shared bounds
- Calendar: YearGrid now uses fixed 1900-anchored 12-year pages and no longer recenters when a year is selected
- Calendar: WeekPicker keeps six fixed slots with blank placeholders and no longer jumps months when a shared week is tapped
- Added calendar bounds, MonthGrid, YearGrid and WeekPicker regression tests; test:all green (175 files / 1460 tests).

[2026-10-26] fix | FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/src/components/calendars/MonthNav.tsx, FinlyApp/src/components/calendars/YearNav.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/NavArrows.tsx, FinlyApp/tests/component/MonthNav.test.tsx, FinlyApp/tests/component/YearNav.test.tsx, FinlyApp/tests/component/YearGrid.test.tsx, spec/constitution/6-screens.md, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md
- Calendar nav: replaced the cramped arrows with a shared row using 22px icons, compact boxes with 44px+ effective tap targets, equal side slots and a perfectly centred title
- Calendar nav: added a separated double-arrow jump to the current year/month/page when it is at least two steps away
- Calendar nav: increased the gap between year and month rows; added MonthNav/YearNav/YearGrid jump tests; test:all green (176 files / 1465 tests).

[2026-10-26] fix | FinlyApp/src/hooks/useKeyboardInset.ts, FinlyApp/src/components/ModalShell.tsx, FinlyApp/tests/hooks/useKeyboardLift.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Modal keyboard lift now releases 250ms after the keyboard hides, so blurring the currency/search field returns the modal to its normal centred size
- The short hold still lets a footer-button tap finish before the modal moves; added a release-delay regression test
- test:all green (176 files / 1466 tests).

[2026-10-26] fix | FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/hooks/useRecurringEditScope.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/utils/recurrenceInfo.matrix.test.ts, FinlyApp/tests/database/recurringService.lifecycle.test.ts, FinlyApp/tests/utils/recurrenceInfo.test.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/hooks/useRecurringEditScope.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, FinlyApp/tests/component/recurringSummary.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Recurring: Future + past now shows 'Back-fill from: <date>' when it creates missed occurrences and 'Updates N past transactions' when a past-affecting detail changed
- Recurring: fixed shortening an end date moving a future cursor backwards; extending it later resumes from the correct occurrence
- Added a broad hint/lifecycle battery across multiple rules, sequential type/date edits and both scopes; test:all green (178 files / 1490 tests).

[2026-10-26] fix | FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/tests/database/recurringRepo.test.ts, FinlyApp/tests/database/recurringService.lifecycle.test.ts, FinlyApp/tests/utils/recurrenceInfo.matrix.test.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Recurring: Future + past now updates only generated transactions inside the new start/end window; transactions outside stay linked but unchanged
- Recurring: the Summary's update count uses the same window, so moving the start to 19 Oct reports 8 updates from 1-26 Oct instead of 26
- Added repository, hint-matrix, lifecycle and screen tests for the start/end window; test:all green (178 files / 1496 tests).

[2026-10-26] test | FinlyApp/tests/utils/recurrenceInfo.matrix.test.ts, FinlyApp/tests/database/recurringService.lifecycle.test.ts, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/constitution/3-roadmap.md
- Expanded the recurring hint/lifecycle battery with future-start and ended-rule chains, start/end window cases, sequential edits and date-only scope assertions
- test:all green (178 files / 1504 tests).

[2026-10-26] feat | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/i18n/*.ts, FinlyApp/tests/component/TransactionForm.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Recurring: the name placeholder now follows the selected type: 'e.g. Rent' for expenses and 'e.g. Salary' for income
- Added the income placeholder in the 9 languages and a type-aware form test; test:all green (178 files / 1504 tests).

[2026-10-26] refactor | FinlyApp/src/i18n/*.ts, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx
- i18n: renamed the expense recurring-name placeholder key to repeat_name_placeholder_expense for symmetry with repeat_name_placeholder_income
- test:all green (178 files / 1504 tests).

[2026-10-26] fix | FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/tests/component/CategoryFilterModal.test.tsx, spec/features/021-category-filter-modal/1-spec.md, spec/constitution/3-roadmap.md
- Category filter modal now renders every visible tile and the type-matching preset as selected when the filter is empty, matching the Apply label and screen pill.
- Tapping a category from the all-selected state removes it from the full type set; empty=no-filter semantics and preset toggling are unchanged.
- Updated spec 021 and added modal tests for All/Expenses/Income, partial selections, search and deselect/reselect; test:all green (178 files / 1508 tests).

[2026-10-26] fix | FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/tests/component/CategoryFilterModal.test.tsx, FinlyApp/src/i18n/*.ts, spec/features/021-category-filter-modal/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- Category filter modal now requires at least one category: opening with no filter preselects every category for the tab, tapping the active preset clears all, Apply is disabled and reads Apply (0), and a hint asks for at least one category.
- Deselecting the last tile behaves the same, and selecting a tile re-enables Apply; the screen's empty filter state still means no filter.
- Added filter_select_at_least_one in all 9 languages, updated specs 021/015 and modal tests; test:all green (178 files / 1509 tests).

[2026-10-26] style | FinlyApp/src/components/CategoryFilterModal.tsx, spec/features/021-category-filter-modal/1-spec.md, spec/constitution/3-roadmap.md
- On the All tab, the All categories preset now occupies its own first row, with All expenses and All income sharing the second row; type tabs keep one preset row.
- Updated spec 021 and roadmap; test:all green (178 files / 1509 tests).

[2026-10-26] fix | FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/tests/component/CategoryFilterModal.test.tsx, spec/features/021-category-filter-modal/1-spec.md, spec/constitution/3-roadmap.md
- The Expenses and Income tabs now keep their section title above the category grid, matching the All tab.
- Updated spec 021 and modal tests; test:all green (178 files / 1509 tests).

[2026-10-26] fix | .github/workflows/ci.yml, FinlyApp/tests/component/helpers/configStub.ts, spec/constitution/3-roadmap.md
- CI now runs on pinned ubuntu-24.04 with a 15-minute timeout, avoiding the ubuntu-latest migration to Ubuntu 26.
- Config-stub notifications now run inside React act, removing the FormSectionHeader/SettingsRow/AppProvider update warnings.
- test:all green twice locally, including once with CI=true (178 files / 1509 tests).

[2026-10-27] fix | FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/database/recurringService.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/utils/recurrence.ts, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Recurring rules now stay started after a Future-only edit moves their start to the future; moving the start back to the past no longer back-fills occurrences or enables Future + past.
- The form, pre-save skip warning and service layer now use generated occurrence history to distinguish fresh rules from started ones; genuinely fresh future rules still re-anchor.
- Added form, screen and service regressions; browser-verified the future-then-past flow at 375px; test:all green (178 files / 1512 tests).

[2026-10-27] feat | FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/repositories/configRepo.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/database/configDefaults.test.ts, FinlyApp/tests/database/contractSuite.ts, FinlyApp/tests/database/schemas.test.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Persisted the recurring view pill independently per transaction screen, the All-transactions category filter (with deletion pruning, full-selection normalization and type-tab reset), and the Recurring status filter; type/account, period, tag and search filters remain session-only.
- Config array values now serialize as JSON; added schema/default/serialization and screen regressions, including config-stub resets between screen tests.
- Browser-verified persistence across reloads at 375px; test:all green (178 files / 1519 tests).

[2026-10-27] feat | FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/database/configDefaults.test.ts, FinlyApp/tests/database/contractSuite.ts, FinlyApp/tests/database/schemas.test.ts, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- All-transactions category filter is now remembered per type tab (All/Expenses/Income); switching tabs restores that tab's selection instead of clearing it.
- Added expense/income category config keys, per-tab pruning and full-selection normalization, and tests for independent selections and persistence.
- Browser-verified per-tab selections survive tab switches and reloads; test:all green (178 files / 1520 tests).

[2026-10-27] refactor | FinlyApp/src/utils/categoryFilterSelection.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/repositories/configRepo.ts, FinlyApp/tests/utils/categoryFilterSelection.test.ts, spec/constitution/3-roadmap.md
- Derived the All-transactions category selections and Recurring status filter directly from config, removing duplicated local state and sync effects.
- Centralized the per-tab category config keys/patch, added normalizeCategorySelection, deduplicated config array schemas and renamed usesOwnPreferences.
- No behavior change; test:all green (178 files / 1522 tests) and browser-verified persisted per-tab selections plus the Recurring status filter.

[2026-10-27] ~ | FinlyApp/src/utils/categoryFilterSelection.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/hooks/useRecurringEditScope.ts, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/components/TransactionForm.tsx, docs/recurring-rules.md, docs/programming-concepts.md, docs/harnesses.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md
- Normalize category filters against the active tab and prune wrong-type ids
- Suspend category-filter pruning while an import publishes config and categories
- Stop paused rules from recovering skips, showing the skip dialog, applying the catch-up guard or saving scope-only changes
- Keep ended cursors from rewinding under Future + past and ignore existing dates in skip counts
- Make resume atomic by reactivating and materializing in one transaction
- Add the recurring rules behavior guide with scenarios and worked examples.

[2026-10-27] fix | FinlyApp/App.tsx, FinlyApp/src/database/sqliteWeb.ts, FinlyApp/src/database/storage/indexedDb.ts, FinlyApp/src/database/database.ts, FinlyApp/src/hooks/useWebTabLock.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/repositories/configRepo.ts, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, spec/features/001-home-screen/1-spec.md, spec/features/002-db-design/1-spec.md, spec/features/007-calculator/1-spec.md, spec/constitution/3-roadmap.md
- Reject failed web IndexedDB snapshots and keep the persist queue usable.
- Fail closed on corrupt IndexedDB values and allow database init retries.
- Recover from rejected Web Locks and show a retry screen.
- Harden config boolean parsing and failed-save recovery.
- Preserve the Home period when the active account is deleted.
- Disable calculator Accept for zero or negative results.
- Enforce min/max bounds on week, month and year calendar cells.

[2026-10-27] test | FinlyApp/tests/database/sqliteWebEngine.test.ts, FinlyApp/tests/database/indexedDbStorage.test.ts, FinlyApp/tests/database/initRetry.test.ts, FinlyApp/tests/database/configDefaults.test.ts, FinlyApp/tests/hooks/useWebTabLock.test.tsx, FinlyApp/tests/context/ConfigContext.test.tsx, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/component/CalculatorModal.test.tsx, FinlyApp/tests/component/WeekPicker.test.tsx, FinlyApp/tests/component/MonthGrid.test.tsx, FinlyApp/tests/component/YearGrid.test.tsx
- Cover web persist rejection and queue recovery.
- Cover corrupt IndexedDB values, init retry and Web Lock failure.
- Cover config parsing/recovery, Home period preservation, calculator limits and calendar bounds.

[2026-10-27] fix | FinlyApp/src/utils/calculator.ts, FinlyApp/tests/utils/calculator.test.ts, FinlyApp/tests/component/CalculatorModal.test.tsx, spec/features/007-calculator/1-spec.md
- Treat a leading minus, or a minus after an operator, as a unary sign so negative intermediate results can be reused.
- Add calculator regressions for negative chaining and the 5 - 10 = -5, + 10 = 5 flow.

[2026-10-27] fix | FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/hooks/useKeyboardReveal.ts, FinlyApp/tests/component/CommentInput.test.tsx, FinlyApp/tests/hooks/useKeyboardReveal.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/constitution/3-roadmap.md
- Keep the comment input focused and the keyboard open after selecting a suggestion.
- Cancel and guard the delayed keyboard-reveal scroll when the field blurs before it fires.
- Add CommentInput and useKeyboardReveal regressions for the suggestion and blur paths.

[2026-10-28] refactor | FinlyApp/src/hooks/useSortPreference.ts, FinlyApp/tests/hooks/useSortPreference.test.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/database/configMetadata.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/repositories/configRepo.ts, FinlyApp/tests/database/configMetadata.test.ts, FinlyApp/src/database/wipe.ts, FinlyApp/src/database/database.ts, FinlyApp/src/database/backup.ts, FinlyApp/tests/database/wipe.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract useSortPreference and adopt it across the five sortable list screens.
- Centralize config DB keys and codecs in configMetadata and derive parsing/serialization from it.
- Share the FK-safe wipe sequence across reset, delete-all and backup import.
- No behavior change; add sort, config-metadata and wipe regressions.

[2026-10-28] test | FinlyApp/scripts/upgrade/build-fixture-2.1.0.mjs, FinlyApp/scripts/upgrade/fixture-2.1.0.json, FinlyApp/tests/tooling/upgradeFixture.test.ts, docs/upgrade-testing.md, spec/constitution/3-roadmap.md
- Add a pure schema-3 2.1.0 fixture with realistic multi-month data, tags, comments, photo and 2.1.0-only config.
- Add a tooling test validating the fixture with the current backup parser and import invariants.
- Document the EAS 2.1.0 to 2.2.0 in-place upgrade procedure.

[2026-10-28] docs | FinlyApp/scripts/screenshots/manifest.mjs, FinlyApp/scripts/screenshots/capture.mjs, README.md, README.ca.md, README.de.md, README.es.md, README.eu.md, README.fr.md, README.gl.md, README.it.md, README.pt.md, docs/screenshots.md, images/screenshots/v3.3-*
- Recapture the 30-screen set as v3.3 from the committed fixture.
- Update all 9 READMEs and the screenshot docs to the new set, keeping v3.2 for history.
- Update the screenshot harness to wait for the current Home total including initial balances.

[2026-10-28] fix | FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/utils/amountInput.ts, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/CategoryTile.test.tsx, FinlyApp/tests/component/AmountInput.test.tsx, FinlyApp/tests/utils/amountInput.test.ts, FinlyApp/tests/screens/ModifyAccountScreen.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/features/026-account-initial-balance/1-spec.md, images/screenshots/v3.3-*
- Reserve category tile height and border so labels are not clipped on web or native.
- Allow negative account initial balances through a sign toggle and signed amount parsing; transaction amounts remain positive-only.
- Add regressions and recapture the v3.3 screenshots.

[2026-10-28] fix | FinlyApp/src/components/AmountInput.tsx, FinlyApp/tests/component/AmountInput.test.tsx, spec/features/026-account-initial-balance/1-spec.md, spec/constitution/3-roadmap.md
- Disable the initial-balance sign toggle for empty and zero values and normalize negative zero to zero.
- Add sign-toggle state and negative-zero regressions.

[2026-10-28] docs | README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, docs/harnesses.md, docs/programming-concepts.md, docs/changelog.md
- Refresh the harness baseline to 183 files / 1580 tests, the v3.3 screenshot set and the 15-flow Maestro inventory.
- Update the release examples to 2.2.0 / versionCode 3 and document negative starting balances in all 9 READMEs.
- Repair 7 corrupted replacement characters in historical changelog entries.

[2026-10-28] fix | FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/hooks/useBulkDelete.ts, FinlyApp/src/hooks/useTransactionListScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/utils/photoUri.ts, FinlyApp/src/utils/photoUtils.ts, FinlyApp/src/utils/photoData.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/components/ErrorBoundary.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/hooks/useBusyGuard.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/hooks/useDeleteConfirmation.ts, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/i18n/, FinlyApp/tests/, docs/harnesses.md, spec/constitution/3-roadmap.md, spec/features/008-categories-screen/1-spec.md, spec/features/011-accounts-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/025-data-backup/1-spec.md, spec/features/027-comments-management/1-spec.md
- Reconcile bulk selection with visible rows and filter delete targets.
- Validate imported photos, keep 2.1 file/data URIs, and restrict file deletion to app-created photos.
- Make ErrorBoundary recoverable, split import apply/refresh, and add ref-backed busy guards.
- Add P0 regressions; test:all green (185 files / 1608 tests).

[2026-10-28] test | FinlyApp/tests/utils/recurrence.test.ts
- Repair a corrupted em dash in a recurrence test comment.

[2026-10-28] fix | FinlyApp/src/constants/types.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/utils/backupValidation.ts, FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/utils/photoUri.ts, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/database/sqliteWeb.ts, FinlyApp/src/database/storage/indexedDb.ts, FinlyApp/src/hooks/useWebTabLock.ts, FinlyApp/src/hooks/useFocusLoad.ts, FinlyApp/src/components/LoadErrorState.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/, docs/harnesses.md, spec/constitution/3-roadmap.md, spec/constitution/7-platform-differences.md, spec/features/025-data-backup/1-spec.md
- Add backup size/row/photo/config limits, duplicate-ID/config checks and recurring schedule/backlog validation.
- Delete photo files only when unreferenced; clean form-created photos on cancel and repository removals after update.
- Keep committed web writes successful when IndexedDB persistence fails; coalesce snapshots, flush and recover closed/WASM handles.
- Surface load failures with retry states and alerts.
- Add P1a regressions; test:all green (186 files / 1622 tests).

[2026-10-29] refactor | FinlyApp/src/constants/backup.ts, FinlyApp/src/constants/photo.ts, FinlyApp/src/constants/storage.ts, FinlyApp/src/constants/validation.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/database.ts, FinlyApp/src/database/sqliteWeb.ts, FinlyApp/src/database/storage/indexedDb.ts, FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/utils/backupValidation.ts, FinlyApp/src/utils/photoUri.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/hooks/useWebTabLock.ts, FinlyApp/src/hooks/useIsDirty.ts, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/hooks/useDeferredRefresh.ts, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/ModalShell.tsx, FinlyApp/src/components/form/FormHintSlot.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/RadioButton.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/i18n/index.ts, FinlyApp/App.tsx, FinlyApp/modules/finly-share/android/src/main/java/expo/modules/finlyshare/FinlyShareModule.kt, FinlyApp/tests/, docs/harnesses.md, spec/constitution/3-roadmap.md
- Centralize backup/photo/storage/validation literals and remove audit magic strings.
- Improve accessibility labels, modal focus, live hints and chart alternatives.
- Fix dirty baselines, duplicate-check fail-closed, timer cleanup, locale formatting and backup/share I/O edge cases.
- Add P1b regressions; test:all green (186 files / 1626 tests).

[2026-10-29] fix | FinlyApp/src/hooks/useDeferredRefresh.ts, FinlyApp/tests/hooks/useDeferredRefresh.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Let deferred refreshes run after the initiating screen navigates back, so created and edited records appear without restarting the app.
- Add a regression test for a refresh scheduled before unmount; test:all green (186 files / 1627 tests).

[2026-10-29] fix | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/3-roadmap.md
- Use the narrower header-title bound on the Add category search screen so the full title is not clipped under the search button.

[2026-10-29] fix | FinlyApp/src/hooks/useKeyboardInset.ts, FinlyApp/tests/hooks/useKeyboardLift.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Ignore the keyboard that was already open when a modal appears, so the Add photo card no longer jumps from the top to the centre.
- Add a regression test for the modal-open transition; test:all green (186 files / 1628 tests).

[2026-10-29] docs | docs/harnesses.md
- Refresh the harness baseline to 186 files / 1628 tests.

[2026-10-29] fix | FinlyApp/src/constants/types.ts, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/tests/screens/CreateCategoryScreen.test.tsx, FinlyApp/tests/screens/AddCategoryScreen.test.tsx, FinlyApp/tests/component/TransactionForm.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/005-add-category-screen/1-spec.md, spec/features/006-create-category-screen/1-spec.md, spec/features/008-categories-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Lock the category type to the active transaction type when creating from the transaction flow and show it read-only.
- Keep both type radios for standalone Categories creation and stop setting a pending category there.
- Add regressions for both flows; test:all green (186 files / 1633 tests).

[2026-10-29] refactor | FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/src/hooks/useTransactionListScreen.tsx, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/tests/component/TransactionListBody.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Reuse one visible-ID list across the transaction list screens and precompute filter maps/sets once per render.
- Apply safe React Navigation, Drizzle, React Native Web, SQL.js, Zod, Sharp, Vitest, ESLint and test-tooling updates.
- Expo dependency check and doctor pass; audit reduced from 27 to 8 remaining Expo CLI/tooling transitive issues.
- test:all green (186 files / 1633 tests); Android release APK builds.

[2026-10-29] fix | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/navigation/drawerNavigation.ts, FinlyApp/tests/navigation/drawerNavigation.test.ts, spec/features/003-settings-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Close the drawer for every drawer item; All transactions is a primary destination again and resets the stack.
- Keep Settings as a pushed screen with the native back button; selecting it now closes the drawer.
- Add drawer navigation regressions; test:all green (187 files / 1636 tests).

[2026-10-29] docs | docs/harnesses.md
- Record that the Android emulator must use the normal font scale for standard verification.

[2026-10-29] fix | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Make header titles ignore the OS font scale so the app text-size setting is the only scale; restore the wide bound for Add category and Settings.
- Add category now shows its full title on narrow phones; test:all green (187 files / 1636 tests).

[2026-10-29] fix | FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/components/ScreenSearchBar.tsx, FinlyApp/tests/screens/AddCategoryScreen.test.tsx, spec/features/005-add-category-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Move the Add category search into an always-visible body field, removing the header action that triggered the Android centered-title truncation.
- Pushed sub-screens now consistently use back only; the search field does not autofocus and its clear button restores the full grid.
- Add search regression coverage; test:all green (187 files / 1637 tests).

[2026-10-29] fix | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Render the header icon and label as one inline text run so Android measures the full centered title.
- Verify Add category in English, French and at a 1.3 system font scale; the title stays complete and centered on first open and reopen.
- test:all green (187 files / 1637 tests); Android release APK rebuilt (SHA-256 4BE566B02EBFC04F50BB7E2F4368AD626ADF3D901235666B5E227F02F708B892).

[2026-10-29] test | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/3-roadmap.md
- Verify the Add category header at the Large app text size; the title stays complete and centered.

[2026-10-29] feat | FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/components/HeaderSearchButton.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/tests/screens/AddCategoryScreen.test.tsx, spec/features/005-add-category-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Restore the Add category search action in the native header; the body field stays hidden until pressed, focuses on open and closes with its clear button.
- Reserve the header action width in HeaderTitle so the inline centered title remains complete with the search icon present.
- Cover header visibility, open/filter/close and header-toggle close; test:all green (187 files / 1639 tests).
- Verified on Android in English and German at Large text, including the two-line German Modify recurring header; APK rebuilt (SHA-256 E9109890FC03859EEF15485913E18FF06792F157B51100FB64284D5D2C81673A).

[2026-10-29] fix | FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Use a larger web-only header title line height so descenders such as g, p, y, q and j are not clipped by the two-line clamp.
- Verify Categories at desktop and 375px, French Add category at 375px with Large text, and French Modify recurring as two lines at 320px; test:all green (187 files / 1639 tests).
- Native line height is unchanged, so the verified Android header behavior is unaffected.

[2026-10-29] fix | FinlyApp/src/constants/layout.ts, FinlyApp/src/components/HeaderSpacer.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Add an Android-only symmetric right spacer to headers without a right action, so native-stack centers titles against the full screen instead of the space after the back button.
- Keep the spacer in the dynamic select/search hook when a list is empty, and use it in Add category when the search icon is hidden.
- Verify Home, Settings, Add transaction, Add category with search and the two-line German Modify recurring header; the title center now matches the screen center. test:all green (187 files / 1639 tests).
- Android release APK rebuilt (SHA-256 D3B774A5046A749A9E23DBBD1B7B2B5C8793F57F6ACD0F381725368E7C0481EB).

[2026-10-29] feat | FinlyApp/src/constants/types.ts, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/hooks/useCategoryUsage.ts, FinlyApp/src/database/schemas.ts, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/database/configMetadata.ts, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/screens/AddCategoryScreen.test.tsx, FinlyApp/tests/screens/CreateCategoryScreen.test.tsx, spec/features/005-add-category-screen/1-spec.md, spec/features/006-create-category-screen/1-spec.md, spec/features/008-categories-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Lock Create category to the active Categories tab and remove the type radios; the transaction flow keeps its pending-category behavior.
- Add the Add category type counter, Name/Usage sorting with independent persisted keys (Usage descending by default), and lifetime usage badges through a shared category-usage hook.
- Cover the type lock, counter, usage order and persisted sort; test:all green (187 files / 1641 tests).
- Android release APK rebuilt (SHA-256 174AEC9CCA9851A9B8F36CA375062A66D5EE019F99B043B1D5303A0F360362D2).

[2026-10-29] feat | FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/form/SectionTitle.tsx, FinlyApp/src/components/IconColorSection.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/tests/screens/CreateAccountScreen.test.tsx, FinlyApp/tests/screens/CreateCategoryScreen.test.tsx, FinlyApp/tests/screens/CreateTagScreen.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/screens/ModifyTagScreen.test.tsx, FinlyApp/tests/screens/ModifyCommentScreen.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/006-create-category-screen/1-spec.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/013-create-account-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/026-account-initial-balance/1-spec.md, spec/features/027-comments-management/1-spec.md
- Use FormSectionHeader for every Create/Modify account, category, tag and comment field group, with the Add transaction icon/title style and standard 16px/10px section rhythm.
- Rename the account, category and tag labels to Name while keeping descriptive placeholders; add the standard icons for Name, Type, Symbols, Color, Initial balance, Note and Comment.
- Remove the old SectionTitle style, give Initial balance the standard header typography, and fix the Color section gap after Symbols.
- Cover the new labels and headers; test:all green (187 files / 1641 tests). Android release APK rebuilt (SHA-256 94C99C8EB74D73FC17680099838D188CF3E717C045C2B79293A07A8FF34C9E1E).

[2026-10-29] fix | FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/tests/screens/CreateAccountScreen.test.tsx, FinlyApp/tests/screens/CreateCategoryScreen.test.tsx, FinlyApp/tests/screens/CreateTagScreen.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/screens/ModifyTagScreen.test.tsx, FinlyApp/tests/screens/ModifyCommentScreen.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/006-create-category-screen/1-spec.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/013-create-account-screen/1-spec.md, spec/features/018-tag-management/1-spec.md
- Use id-card-outline for every Name section and remove the duplicate category preview icon from Modify category; the Symbols grid is now the only icon/color preview.
- Move single-line Name counters into the section header (Account, Category, Tag and Recurring rule), keeping multiline Note/Comment counters inline and the compact Add tag modal counter below.
- Update the Name section specs and tests; test:all green (187 files / 1641 tests). Android release APK rebuilt (SHA-256 58696974E6EF6C2B8FD1FAF2089C8B77255AC861012B9B695C4411409EF4D140).

[2026-10-29] fix | FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/form/CharCounter.tsx, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/ModalHeader.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/tests/component/LabeledTextField.test.tsx, FinlyApp/tests/component/CommentInput.test.tsx, FinlyApp/tests/screens/CreateAccountScreen.test.tsx, FinlyApp/tests/screens/ModifyCommentScreen.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, spec/features/004-add-transaction-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/013-create-account-screen/1-spec.md, spec/features/019-tag-transactions/1-spec.md, spec/features/027-comments-management/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, docs/harnesses.md
- Move Account Note and Comment counters into their section headers, and the compact Add tag counter into the modal header right slot.
- Remove the inline counter machinery and input bottom padding; counters are no longer absolutely positioned inside fields.
- Update tests and specs; test:all green (187 files / 1639 tests). Android release APK rebuilt (SHA-256 18FA916D4F5860F92F061C22218ADC42BBD3DFEFBF4868637CEBDD8BDF2C41C6).

[2026-10-29] fix | FinlyApp/src/components/TagSection.tsx, spec/constitution/6-screens.md
- Give the compact Add tag modal the standard modal action rhythm: 16px above the buttons and 12px between them.
- Remove the input bottom margin and add a 4px gap before the error message so no-error and error states both remain balanced.
- test:all green (187 files / 1639 tests). Android release APK rebuilt (SHA-256 7547A18C97F1006C751361052610BD019823A455408061A930ECA87C13C07748).

[2026-10-29] fix | FinlyApp/src/components/TagSection.tsx, spec/constitution/6-screens.md, spec/features/004-add-transaction-screen/1-spec.md, spec/features/019-tag-transactions/1-spec.md
- Reserve a fixed one-line error band in the compact Add tag modal so duplicate-name errors do not move Cancel/Add.
- Keep the 12px button gap and standard modal spacing; the no-error and error states have the same modal height.
- test:all green (187 files / 1639 tests). Android release APK rebuilt (SHA-256 00F0B7AFF797B598D2E45BAA20F5BD81E2D9352E6716B91CEE8E8C0F5C469690).

[2026-10-29] fix | FinlyApp/src/components/ModalHeader.tsx, FinlyApp/src/components/TagSection.tsx, spec/constitution/6-screens.md, spec/features/004-add-transaction-screen/1-spec.md, spec/features/019-tag-transactions/1-spec.md
- Add an optional left icon to ModalHeader; center the icon and title as one group while keeping the right counter slot.
- Use a pricetag icon for Add tag and center the duplicate error inside a one-line reserved band with 8px vertical padding, so the buttons stay fixed while the error breathes.
- test:all green (187 files / 1639 tests). Android release APK rebuilt (SHA-256 7B518A7B81FABEF9F39518C90159D6980FC66CE1A2AD927EE06DB15A5EF90FEE).

[2026-10-29] fix | FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, spec/constitution/6-screens.md
- Standardize modal headers with semantic leading icons across confirmation, picker, settings, photo, recurring, transfer and calendar surfaces.
- Use an 18px centered title, caller-specific confirmation and option icons with alert/options fallbacks, and a 12px compact footer gap for Calendar and Add tag.
- Keep the Photo source full-width Cancel menu and Calendar left-aligned title as documented compact exceptions; test:all green (187 files / 1639 tests); APK rebuilt (SHA-256 99A076EBED2F402E2576696F60DE100ED4C4EC5167BF7169C0EB57FBDC411EEC).

[2026-10-29] fix | FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/de.ts, FinlyApp/tests/i18n/render.test.ts
- Correct Spanish and Catalan transaction plurals in bulk-delete titles, comment/tag usage and the comment delete message (transacciones / transaccions).
- Use matching German quotation marks in category, account and tag delete titles.
- Add regression coverage; test:all green (187 files / 1642 tests); Android release APK rebuilt (SHA-256 BAD22EC539F811D58976D390361454321EB1FE4F30F71FD94F40C91D3D9015B3).

[2026-10-29] fix | FinlyApp/src/components/CategoryModalSubject.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/constants/testIds.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/BulkCategoryTransferModal.test.tsx, FinlyApp/tests/component/CategoryTransferModal.test.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/i18n/render.test.ts, spec/features/008-categories-screen/1-spec.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Use a short one-line Delete 1 category? title plus a category subject row for single-category deletion, keeping long names out of the header.
- Use Move transactions with the source-category row in both single and bulk move modals; single move confirms with Move & delete while the bulk destination picker keeps Select.
- Remove the unused single-flow category title keys and cover the unified flows; test:all green (187 files / 1644 tests); Android APK rebuilt (SHA-256 686C68B4DB2354AA5891D1E9E163905B32F917C1112CB52E784B2B7922F663D2).

[2026-10-29] fix | FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/tests/component/ModalFooter.test.tsx, spec/constitution/6-screens.md
- Add a compact ModalFooter layout with equal 128px buttons, capped at 47% on narrow screens and right-aligned with a 12px gap.
- Use it for the Calendar and Add tag modals; buttons stay equal, centered and single-line, with German Hinzufügen and Abbrechen fitting at Large text.
- Add compact-footer coverage; test:all green (188 files / 1645 tests); Android APK rebuilt (SHA-256 A033EE365E50B0BCE539FEFDF25673FB1D9FD3E64355D6AED60428B1848A19A6).

[2026-10-29] fix | FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/tests/component/ModalFooter.test.tsx, spec/constitution/6-screens.md
- Match compact footer heights to the standard modal footers with 12px vertical padding and 14px labels.
- Cover the compact padding in tests; test:all green (188 files / 1645 tests); Android APK rebuilt (SHA-256 8959792698B3888394145CCDD113884F9E403D444F506DA667A4C1BD1FB460B7).

[2026-10-29] fix | FinlyApp/src/i18n/it.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/components/ModalHeader.tsx, FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/constants/testIds.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/tests/i18n/render.test.ts, FinlyApp/tests/screens/ModifyAccountScreen.test.tsx, FinlyApp/tests/screens/ModifyTagScreen.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, FinlyApp/tests/component/BulkCategoryTransferModal.test.tsx, FinlyApp/tests/component/CategoryTransferModal.test.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, FinlyApp/tests/component/PhotoSection.test.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/009-modify-delete-category-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Correct Italian transaction, tag and recurring plurals and Catalan category and recurring plurals.
- Render modal header icons inline so they stay on the first line when a long title wraps.
- Use Delete 1 account? and Delete 1 tag? with shared ModalEntitySubject rows; user-entered names no longer appear in modal titles.
- Verified German factory-reset wrapping on Android; test:all green (188 files / 1647 tests); Android APK rebuilt (SHA-256 1D5FDAF5CBB14FCB3B57585BCACBE5F4C5FAB7AE628FE86A65480F2756F811F6).

[2026-10-30] fix | FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/ColorPickerModal.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, FinlyApp/tests/screens/DataScreen.test.tsx, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/BulkCategoryTransferModal.test.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/features/016-transaction-details-screen/1-spec.md, spec/features/025-data-backup/1-spec.md, spec/constitution/6-screens.md
- Add the permanent-delete warning to the transaction details delete modal and use Cancel/Delete.
- Normalize every plain cancel label to the generic cancel key and every simple delete to Delete; keep Permanent delete, Delete all, Reset, Import, Skip them and picker actions semantic.
- Import now confirms with Import and typed confirmations use Delete/Delete all/Reset; remove the obsolete labels across the 9 locales.
- test:all green (188 files / 1647 tests); Android APK rebuilt (SHA-256 BC0FF79812D59834BC1F52D093A68D2712355631958EE59336B4149C721F4AF8).

[2026-10-30] feat | FinlyApp/src/components/FullScreenModalHeader.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/ColorPickerModal.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/tests/component/AccountModal.test.tsx, FinlyApp/tests/component/CalculatorModal.test.tsx, FinlyApp/tests/component/CategoryFilterModal.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/021-category-filter-modal/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Add FullScreenModalHeader with a centered inline icon title and optional right action.
- Use standard centered headers for the shared account selector, color picker, category filter and calculator.
- Keep the native calculator full screen but anchor the keypad and Cancel/Accept footer to the bottom, with the display flexing above them.
- test:all green (189 files / 1649 tests); Android APK rebuilt (SHA-256 334A430DC122E081082ACF1571481F892F44EF869F36A9CC2AB6016BF554709B).

[2026-10-30] fix | FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/tests/component/ModalEntitySubject.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx, spec/features/009-modify-delete-category-screen/1-spec.md, spec/features/012-modify-delete-account-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Center modal entity subject rows horizontally, with the icon centered against the name and subtitle/counts.
- Show transaction and recurring-rule counts in the Modify category delete and move subject rows, omitting them when counts are unknown or zero.
- Keep the top-level bulk category resolution list left-aligned for scanning and its right-side action.
- test:all green (190 files / 1651 tests); Android APK rebuilt (SHA-256 D597E3133591951318A00284ACFBFCA8F0FD68FE16844D411BE8ABFC307E4DC6).

[2026-10-30] fix | FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/tests/component/ModalEntitySubject.test.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Keep the modal entity subject group centered while left-aligning the name and subtitle/counts with each other.
- test:all green (190 files / 1651 tests); Android APK rebuilt (SHA-256 55234CA5CC024720ABF609DBFE2EBDB18F89CD3C86208AD8726CD2D7676F4D8F).

[2026-10-30] refactor | FinlyApp/src/components/ModalTitle.tsx, FinlyApp/src/components/DeleteConfirmationModal.tsx, FinlyApp/src/components/ModalHeader.tsx, FinlyApp/src/components/FullScreenModalHeader.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/DeleteConfirmationModal.test.tsx, FinlyApp/tests/component/CalendarModal.test.tsx, spec/constitution/3-roadmap.md
- Extract ModalTitle so modal headers share the inline icon/title rendering and header semantics.
- Add DeleteConfirmationModal and migrate the repeated trash/Cancel/Delete confirmation wiring across entity and bulk deletes.
- Share one internal FooterButton across row, single, stacked and compact ModalFooter layouts.
- Remove unused modal/form code and the obsolete i18n keys cal_period_to_hint, add_day, add_photo and create_cat_name.
- test:all green (191 files / 1653 tests); Android APK rebuilt (SHA-256 5719E4E0245DF0F797D713C42379FE8FB0087FDB9FE9496273209889BBA12D40).

[2026-10-30] refactor | FinlyApp/src/hooks/useBulkDelete.ts, FinlyApp/src/hooks/useDeleteConfirmation.ts, FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/tests/hooks/useBulkDelete.test.tsx, FinlyApp/tests/hooks/useSelectAndSearch.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx
- Compose useBusyGuard into useBulkDelete and useDeleteConfirmation, removing the duplicated busy refs and state.
- Move Accounts and Categories bulk deletion onto useBulkDelete, preserving default-account sanitization, category failure semantics and the transfer flow.
- Remove the unused delete-modal state from useSelectAndSearch and extend the hook and screen coverage.
- test:all green (191 files / 1659 tests); Android APK rebuilt (SHA-256 75515923E835285148B9B29BB48913F9DE5E5B9300479FE886440533AE008D48).

[2026-10-30] refactor | FinlyApp/src/database/repositories/repoHelpers.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/tagRepo.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/tests/database/repoHelpers.test.ts
- Add pickDefined and share partial update field selection across the account, category, tag, transaction and recurring repositories.
- Cover defined, falsy, allowlist and immutability behavior; test:all green (192 files / 1664 tests).

[2026-10-30] refactor | FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/tests/database/categoryWrites.test.ts, FinlyApp/tests/database/helpers/sqliteHarness.ts, FinlyApp/tests/database/recurringRepo.test.ts
- Extract moveCategoryData, deleteCategoryRows and deleteCategoryData so category delete and reassign methods share one mutation path.
- Add mutation-order and photo-cleanup coverage plus a recurring-rule reassignment regression; test:all green (193 files / 1673 tests).

[2026-10-30] refactor | FinlyApp/src/hooks/useCategoryBulkDelete.ts, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/constants/types.ts, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/tests/hooks/useCategoryBulkDelete.test.tsx, FinlyApp/tests/component/BulkCategoryTransferModal.test.tsx
- Extract useCategoryBulkDelete to own in-use counts, guard state, permanent deletion and transfer decisions, reducing CategoriesScreen to presentation and selection.
- Move TransferTargetId and BulkCategoryItem to shared modules and replace the raw delete target literal with CATEGORY_TRANSFER_TARGETS.
- test:all green (194 files / 1681 tests).

[2026-10-30] refactor | FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx
- Reuse useSortPreference in useTransactionFilters instead of duplicating field and direction toggle logic.
- Cover persistence for both transactions sort scopes; test:all green (194 files / 1682 tests).

[2026-10-30] refactor | FinlyApp/src/components/settings/ConfirmWithTextModal.tsx, FinlyApp/src/screens/settings/DataScreen.tsx
- Move the typed DELETE confirmation modal out of DataScreen into components/settings without changing its behavior.
- test:all green (194 files / 1682 tests).

[2026-10-30] refactor | FinlyApp/src/hooks/useTwoStepConfirmation.ts, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/tests/hooks/useTwoStepConfirmation.test.tsx
- Extract useTwoStepConfirmation and replace the three duplicated typed-confirmation state groups in DataScreen.
- Preserve stacked modals, busy close blocking and unconditional reset after actions; test:all green (195 files / 1689 tests).

[2026-10-30] refactor | FinlyApp/src/utils/photoUri.ts, FinlyApp/src/utils/photoUtils.ts, FinlyApp/tests/utils/photoUri.test.ts
- Extract parsePhotoFilePath so isFilePhotoUri and isAppPhotoUri share the same file URI, traversal and photo-name validation.
- Add direct parser coverage; test:all green (195 files / 1691 tests).

[2026-10-30] refactor | FinlyApp/src/hooks/useToday.ts
- Reuse isSameDay from formatters in useToday instead of keeping a duplicate day comparison.
- test:all green (195 files / 1691 tests).

[2026-10-30] test | FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/tests/screens/CategoriesScreen.test.tsx, FinlyApp/tests/screens/TagsScreen.test.tsx, FinlyApp/tests/screens/CommentsScreen.test.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx
- Add hidden-selection regressions proving tab, filter and search changes cannot bulk-delete invisible rows.
- test:all green (195 files / 1698 tests).

[2026-10-30] docs | FinlyApp/scripts/screenshots/manifest.mjs, FinlyApp/scripts/screenshots/capture.mjs, FinlyApp/tests/tooling/screenshots.test.ts, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, docs/screenshots.md, docs/harnesses.md, spec/constitution/3-roadmap.md, images/screenshots/v3.4-*
- Recapture the 30-screen v3.4 set from the committed fixture against the current UI.
- Point all 9 READMEs and the screenshot/harness docs at v3.4; update capture selectors and assert the fixture is fully importable.
- Record the post-audit refactors, regression closure and v3.4 refresh in the roadmap; test:all green (195 files / 1698 tests).

[2026-10-31] docs | docs/upgrade-testing.md, spec/constitution/3-roadmap.md
- Record the published GitHub release v2.2.0, the successful Android 2.1.0 to 2.2.0 in-place upgrade and the iOS simulator compile.
- Explicitly mark the canonical backup re-import, new config defaults, recurring creation and sort persistence as not separately re-verified.

[2026-11-26] fix | FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/005-add-category-screen/1-spec.md, spec/constitution/3-roadmap.md
- Always pin the category picked in Add category to the first grid position; the visibility check used the alphabetical AppContext order instead of the 90-day per-account usage ranking the grid renders.
- Add regression tests for a pending category outside and inside the usage top 7.

[2026-11-26] Release | 2.2.1
- Version bump 2.2.0 -> 2.2.1: app.json `version` 2.2.1, `android.versionCode` 4 (was 3) and `ios.buildNumber` 2.2.1; `package.json`/`package-lock.json` root versions to 2.2.1. The Drawer footer version (`Constants.expoConfig?.version`) picks up 2.2.1 automatically with no code change.
- All 9 README version rows bumped to 2.2.1 and the current-version references updated in `spec/constitution/2-tech-stack.md` (app.json comment) and `spec/constitution/6-screens.md` (drawer footer diagram/format example). Added a 2.2.1 release-readiness entry to `spec/constitution/3-roadmap.md` and moved the Release and Distribution worked examples in `docs/programming-concepts.md` from 2.2.0/versionCode 3 to 2.2.1/versionCode 4.
- First patch release since 2.2.0: the Add transaction category-pin fix (the category picked in Add category now always lands in the first grid position) plus the 2.2.0 release-verification docs.

[2026-11-26] docs | docs/upgrade-testing.md, spec/constitution/3-roadmap.md
- Record the 2.2.1 verification: EAS 2.2.0 (versionCode 3) upgraded in place to 2.2.1 (versionCode 4) with the data preserved and the drawer showing v2.2.1, plus the confirmed category-pin behavior for Family and Games (outside the usage top 7).
- List the 2.2.1 EAS build IDs (Android 15cf9553, iOS simulator 814e8a59) and the published v2.2.1 GitHub release, and note that the full backup round-trip and sort-preference persistence were not re-verified.

[2026-12-04] fix | FinlyApp/src/database/transactionQueue.ts, FinlyApp/src/utils/errors.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/tests/database/transactionQueue.test.ts, FinlyApp/tests/utils/errors.test.ts, FinlyApp/tests/context/AppContext.test.tsx, spec/constitution/3-roadmap.md, AGENTS.md
- Queue every statement on the shared database queue (`runStatement`) so two expo-sqlite prepare/execute/finalize pairs can no longer overlap on the single connection; statements run inline while a queued transaction or serialized write holds the queue, which keeps the join-the-transaction semantics and avoids a self-queue deadlock.
- Retry a statement once when it fails with `ERR_USING_RELEASED_SHARED_OBJECT` (raised while preparing, before any SQL runs) and log it with the new `ERROR_PREFIXES.statementRetry`.
- Stop showing the generic error modal for background refresh failures in `AppContext`: log the failure and keep the last good data, so a transient refresh error no longer looks like a failed save.
- Tests: statements never overlap, a transaction runs its statements inline, an external write waits for the open transaction, one retry for the released-object code and none for other errors; the AppContext refresh-failure test now asserts the log and no modal.

[2026-12-04] docs | AGENTS.md, docs/git-commands.md
- Document the commit workflow: after every implementation the agent inspects `git status --short`, `git diff --stat` and `git diff --cached --stat` and replies with a branch name plus a Conventional Commit whose body lists the real changes.
- AGENTS.md gains an After every implementation subsection; `docs/git-commands.md` now runs on every change (not only on request), names untracked paths, warns about staged files and requires repo-relative paths, mirroring the Listly convention.

[2026-12-05] chore | FinlyApp/package.json, FinlyApp/package-lock.json, FinlyApp/tests/types/vitest-matchers.d.ts, AGENTS.md
- Upgrade the test runner from vitest 4.1.12 to 5.1.2 and add the `vite` 8.4.1 dev dependency that Vitest 5 now requires as a peer; 5.1.2 carries the upstream guard that swallows `EnvironmentTeardownError` for console-log RPCs, ending the intermittent `Closing rpc while onUserConsoleLog was pending` failure that turned a fully green suite red (vitest-dev/vitest#11153).
- Add `tests/types/vitest-matchers.d.ts`: RNTL augments `@jest/expect`, which Vitest 5 no longer merges, so the UI test matchers (`toBeDisabled`, `toBeEnabled`, `toHaveTextContent`, ...) are mirrored onto vitest `Matchers<R, T>`.
- Document the teardown flake and the matcher shim in AGENTS.md VERIFICATION; the suite was re-run five times on Vitest 5.1.2 with 195 files / 1705 tests and no unhandled errors.

[2026-12-05] fix | FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- Reconcile the transaction account filter with the account list: when the filtered account is deleted, fall back to the active account, the first regular account or Total instead of filtering by a missing id (which silently emptied the list).
- Do not reconcile while the account list is still loading, and cover the empty-list, deleted-account and only-Total cases in the hook test.

[2026-12-05] refactor | FinlyApp/src/hooks/useFontSize.ts, FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/utils/formatters.ts, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/screens, FinlyApp/tests/hooks/useFontSize.test.tsx, FinlyApp/tests/hooks/useSelectAndSearch.test.tsx, FinlyApp/tests/utils/formatters.test.ts, spec/constitution/3-roadmap.md
- Memoize `useFontSize` with `useCallback([config.textSize])`: `fs` now keeps a stable identity between renders, so the memos that list it as a dependency stop recomputing for no reason (83 call sites).
- Remove the unused `formatDate` helper and its test; drop the write-only `hasItems` option and the `setSelectedIds` return from `useSelectAndSearch` and call it argument-free from the seven list screens.
- Use stable keys for comment suggestions (the suggestion text, unique via `selectDistinct`) and week rows (the week start) instead of the array index.
- Keep `isAndroidPlatform()` documented as intentional: it is a call-time platform check used by the Android export flow and its tests, not a dead duplicate.

[2026-12-05] fix | FinlyApp/src/utils/formatters.ts, FinlyApp/tests/utils/formatters.test.ts, spec/features/025-data-backup/1-spec.md, spec/constitution/3-roadmap.md
- Build the backup file name from the local date instead of `new Date().toISOString()` (UTC), so an export at 00:30 is no longer labelled with the previous day (or the next day late at night west of UTC).
- `backupFileName(now = new Date())` accepts an injected date for tests; callers are unchanged.
- Tests: a local date with a stubbed ISO string (fails on any host with the old implementation), a late-night case and the no-argument shape; 025 documents the local-date rule.

[2026-12-05] fix | FinlyApp/src/database/drizzle/timestamps.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/tests/database/contractSuite.ts, FinlyApp/tests/database/transactionCreatedAt.test.ts, FinlyApp/tests/hooks/useExternalRowRefresh.test.tsx, FinlyApp/tests/utils/formatters.test.ts, spec/features/017-modify-transaction-screen/1-spec.md, spec/constitution/3-roadmap.md
- Stamp `updated_at` with milliseconds through the new `DB_NOW` SQL constant (strftime with %f and localtime), replacing the seven duplicated second-precision datetime literals in `recurringRepo` and `transactionRepo.writes`.
- An open modify form compares `updated_at` by value, so a rewrite inside the same second (for example a Future + past rule edit) is now detected instead of leaving a stale draft.
- `parseDbDate` accepts the optional millisecond suffix, keeping the transaction-details Updated line correct; `created_at` and the migration defaults stay at second precision on purpose.
- Tests: the contract update asserts the millisecond shape, a second same-second write changes the value, the hook detects a millisecond-only change and the parser keeps the milliseconds.

[2026-12-05] refactor | FinlyApp/src/constants/fontSizes.ts, FinlyApp/src (182 fs() call sites in 71 files), FinlyApp/tests/tooling/fontSizes.test.ts, AGENTS.md, spec/constitution/3-roadmap.md
- Add `FONT_SIZES` (14 values matching the existing scale) and migrate all 182 `fs(<number>)` call sites in 71 files to `fs(FONT_SIZES.<name>)` with their relative import; values are unchanged, so there is no visual diff.
- Add `tests/tooling/fontSizes.test.ts`: it fails on raw `fs(<number>)` literals in `src/`, on duplicate or unsorted token values and on tokens nobody uses.
- Document the convention in AGENTS.md; the 7 raw `fontSize:` literals that render without `useFontSize` and the icon sizes stay out of scope, and collapsing the dense steps is a later design task.

[2026-12-05] refactor | FinlyApp/src/constants/spacing.ts, FinlyApp/src/components (254 spacing values in 66 files), FinlyApp/tests/tooling/spacingTokens.test.ts, AGENTS.md, spec/constitution/3-roadmap.md
- Add the 4px `SPACING` grid (4/8/12/16/24/32) and migrate every matching `padding`/`margin`/`gap` value in `src/components` (254 replacements, 66 files); `componentStyles.ts` now derives `SECTION_GAP`/`SECTION_GAP_SM` from the tokens.
- Keep half-steps (2/6/10/14), layout insets (44/112) and 0 literal: they are optical adjustments, not scale steps. Radii keep their existing semantic tokens.
- Add `tests/tooling/spacingTokens.test.ts` (scoped to components): fails on raw grid values on spacing properties, on duplicate/unsorted values and on unused tokens; the screens pass widens the scan.

[2026-12-05] refactor | FinlyApp/src/screens (spacing values in 18 files), FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/App.tsx, FinlyApp/src/constants/layout.ts, FinlyApp/tests/tooling/spacingTokens.test.ts, AGENTS.md, spec/constitution/3-roadmap.md
- Extend the 4px `SPACING` grid to `src/screens`, `src/navigation`, `App.tsx` and `src/constants/layout.ts`: 73 padding/margin/gap values in 20 files now use the tokens; values are unchanged.
- Widen `tests/tooling/spacingTokens.test.ts` to scan all of `src/` plus `App.tsx`, so a raw grid value fails the gate anywhere in the UI.
- Half-steps (2/6/10/14), layout insets (20/80/112/128) and 0 stay literal, as in the components pass.

[2026-12-05] style | FinlyApp/src/components/WebTabBlocked.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/ModalShell.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/tests/component/componentStyles.test.ts, spec/constitution/3-roadmap.md
- Replace the last hardcoded colours in components (`WebTabBlocked`: white and #94A3B8) with `WHITE`/`darkColors.textSecondary`, and its font sizes/radius with `FONT_SIZES`/`BUTTON_BORDER_RADIUS`.
- Move the category-filter preset identifiers into a colocated `PRESET_KEYS` vocabulary instead of raw all/expenses/income strings.
- Add `MODAL_SIZING` and `modalBoxHeight()` to componentStyles: ModalShell defaults and the ConfirmationModal scroll/footer math now share one source, with the header budget named; all computed values are unchanged.
- Cover the helper with `tests/component/componentStyles.test.ts` (default 70%, rounding, custom percentage).

[2026-12-05] refactor | FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, spec/features/011-accounts-screen/1-spec.md, spec/constitution/3-roadmap.md
- Move `AccountsScreen` to `useFocusLoad`: one `{ accounts, total }` snapshot plus the shared loading/error/retry instead of two states and an ad-hoc focus effect.
- First load shows the shared loading indicator (`TEST_IDS.listLoading`) instead of the empty state/0,00 flash; a failed load shows `LoadErrorState` instead of a blocking alert, and retry reloads the list.
- Bulk delete updates the snapshot through `setData`, keeping the hook comparison baseline in sync.
- Tests: loading until the first result resolves, and the error state plus a successful retry.

[2026-12-05] refactor | FinlyApp/src/hooks/useSelectableList.tsx, FinlyApp/src/hooks/useSelectAndSearch.tsx, FinlyApp/src/components/SelectSearchHeader.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/tests/hooks/useSelectableList.test.tsx, spec/constitution/3-roadmap.md
- Add `useSelectableList`: one call installs the shared header actions and the prune effect that drops selections hidden by a filter, with an explicit `ready` flag for the screens that must wait for their load.
- `SelectSearchHeader` now takes the `useSelectAndSearch` controller instead of three callbacks, so each screen passes a one-line header.
- Apply the hook to Accounts, Categories, Comments, Recurring, Tags, Transactions and All Transactions; bulk-delete wiring stays per screen because the flows differ.
- The hook receives the header node from the screen instead of importing the component, keeping the boundaries layering intact.
- Tests: header installation, pruning on filter change and the `ready` guard.

[2026-12-05] refactor | FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/useTransactionWindow.ts, FinlyApp/src/context/useAppFilters.ts, FinlyApp/src/context/useRecurringMaterialization.ts, FinlyApp/tests/context/useTransactionWindow.test.tsx, FinlyApp/tests/context/useAppFilters.test.tsx, FinlyApp/tests/context/useRecurringMaterialization.test.tsx, spec/constitution/3-roadmap.md
- Split the 479-line `AppContext` into three context-layer hooks: `useTransactionWindow` (Home window query, tag links, totals, balances, refresh effect, clear), `useAppFilters` (filtered transactions, totals, category breakdown) and `useRecurringMaterialization` (foreground listener + midnight timer).
- The provider keeps reference-data loading, home defaults, active-account validity, tag filters, `resetAll` and the unchanged `AppContextType` contract; the hooks live in `src/context` because the boundaries rule forbids context -> hooks.
- `resetAll` clears the window through the hook instead of reaching into its state.
- Tests: focused suites for the window (load, refetch, failure keeps data, clear), the filters (type/tag/untagged/percentages) and the recurring listener (active/background, cleanup).

[2026-12-05] fix | FinlyApp/src/utils/chunks.ts, FinlyApp/src/constants/types.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/tests/utils/chunks.test.ts, FinlyApp/tests/database/largeIdLists.test.ts, spec/constitution/3-roadmap.md
- Add `chunkArray` with `MAX_SQL_PARAM_BATCH` (500) and `MAX_SQL_INSERT_ROWS` (200), and batch the four places that built one host parameter per transaction id.
- Batch `getTagsByTransactionIds`, `deleteMany`, the photo lookup in `selectPhotoRows` and the recurring tag-link rewrite (delete + multi-row insert).
- On SQLite builds with a 999-parameter ceiling (minSdk 24) a 1 000+ row history no longer throws `too many SQL variables`, and a delete of that size no longer skips photo cleanup and leaks files.
- Tests: the batching helper and a 1 200-id end-to-end case covering tag lookup, photo collection and bulk delete.

[2026-12-05] feat | FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/constants/types.ts, FinlyApp/tests/database/contractTypes.ts, FinlyApp/tests/database/transactionPaging.test.ts, spec/constitution/3-roadmap.md
- `transactionRepo.list` gains `limit`/`offset`, a server-side sort (`sortBy` date/amount plus direction) with an `id` tiebreaker for stable pages, and a `recurring_view` filter (all / recurring / one-time).
- Add `transactionRepo.netByFilters` for the signed total of the filtered set, sharing one condition builder with the list so the aggregate cannot drift.
- Add `TRANSACTION_PAGE_SIZE = 50`; no UI change yet (the paginated All Transactions screen is the follow-up).
- Tests: paging without overlap, amount sorting both ways, the signed aggregate and recurring-view filtering.

[2026-12-05] refactor | FinlyApp/src/hooks/useTransactionQueryState.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/hooks/useTransactionQueryState.test.tsx, spec/constitution/3-roadmap.md
- Extract `useTransactionQueryState` with the query half of a transaction list (account, sort, recurring view, tags) and its handlers/effects.
- `useTransactionFilters` becomes a composition over it and keeps only the row-dependent work (`tagsByTransaction`, client filtering, sections); its public shape is unchanged.
- Prerequisite for the paginated All Transactions screen, which can now build SQL filters without loading the whole history.
- Tests: existing filter cases unchanged plus a direct suite for the moved state.

[2026-12-05] feat | FinlyApp/src/hooks/useTransactionPage.ts, FinlyApp/src/hooks/usePaginatedTransactionListScreen.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/utils/transactionSections.ts, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/src/utils/errors.ts, FinlyApp/src/constants/testIds.ts, FinlyApp/tests/hooks/useTransactionPage.test.tsx, FinlyApp/tests/utils/transactionSections.test.ts, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/utils/errors.test.ts, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md
- All Transactions now pages the database: useTransactionPage loads one 50-row page with the filters and sort in SQL, appends the next page at the end of the list and ignores stale responses.
- The header balance comes from netByFilters and covers the whole filtered set; while searching it sums the client-matched rows.
- Search keeps its semantics by loading the full filtered set and reusing the matcher (description, localized category, tags, account and rule names).
- Add usePaginatedTransactionListScreen (query state + page + bulk delete, same controller shape) and a shared buildTransactionSections utility; TransactionListBody gains an optional pagination footer on both lists.
- Tests: paging, append, search, balance and stale responses for the new hook, the section builder, and a query-aware screen fake with a 60-row/50-row-page case.

[2026-12-05] feat | FinlyApp/src/database/migrations/005_transaction_date_index.ts, FinlyApp/src/database/database.ts, FinlyApp/tests/database/helpers/sqliteHarness.ts, FinlyApp/tests/database/dbDrift.test.ts, FinlyApp/tests/database/upgrade.test.ts, FinlyApp/tests/database/initRetry.test.ts, FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/database/backupCleanup.test.ts, AGENTS.md, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, spec/features/002-db-design/1-spec.md, docs/harnesses.md, docs/programming-concepts.md
- Add additive migration 005_transaction_date_index creating idx_transactions_date, and raise SCHEMA_VERSION to 5 with its own migration branch; no table, column or row changes.
- The paged lists can now walk ORDER BY date DESC, id DESC backwards instead of scanning and sorting the whole transactions table (Total account with no type/category filter).
- Harness applies 001-005; dbDrift asserts user_version 5 plus the index; the v2.1.0 upgrade test reaches 5 with the index and keeps every row intact; backup/retry version literals updated.
- Docs: schema 5 in AGENTS, tech stack, DB spec, programming concepts and harness baseline.

[2026-12-05] fix | FinlyApp/src/utils/accessibility.ts, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/TabBar.tsx, FinlyApp/src/components/PeriodTabs.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/SelectorInline.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/IconGrid.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/RadioButton.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/form/PrimaryButton.tsx, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/components/settings/CheckboxRow.tsx, FinlyApp/src/components/settings/ToggleRow.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/tests/utils/accessibility.test.ts, FinlyApp/tests/component/SelectAllRow.test.tsx, docs/harnesses.md, docs/programming-concepts.md, spec/constitution/3-roadmap.md
- Add ariaStateFrom/ariaPressed: React Native Web forwards aria-* but ignores accessibilityState, so stateful controls now pass both (native keeps the RN state, the DOM gets aria-selected/checked/disabled/busy/expanded/pressed).
- Apply it to tabs, segmented selectors, checkbox/switch/radio rows, selectable chips/tiles/grids, calendar grids, disabled/busy buttons and expand/collapse controls; ListItemRow covers every row built on it.
- Hide the inner native Switch in ToggleRow from the accessibility tree and label CheckboxRow explicitly, so the icon glyph no longer joins the accessible name.
- Tests: helper unit tests; existing component role/state suites stay green. Browser check at 375 px: aria-selected on tabs, aria-pressed on chips, aria-checked on checkboxes/switches, 0 unnamed interactives, 0 console errors.

[2026-12-05] fix | FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/EyeToggle.tsx, FinlyApp/src/components/DrawerMenuButton.tsx, FinlyApp/src/components/HeaderCloseButton.tsx, FinlyApp/src/components/HeaderSearchButton.tsx, FinlyApp/src/components/SelectToggleButton.tsx, FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/src/components/IconBadge.tsx, FinlyApp/src/components/settings/SettingsRow.tsx, FinlyApp/src/components/settings/SettingsSection.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx, FinlyApp/tests/component/SettingsRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Accessible names: SettingsRow includes its description, TransactionRow composes category/description/tags/rule/amount, Tags and Comments rows include usage and dates; IconBadge and the drawer/header icons are hidden from the accessibility tree so no glyph leaks into a name.
- SettingsSection titles are headings; DonutChart/BarChart expose the image role with their summary label.
- Add MIN_TOUCH_TARGET/TOUCH_TARGET_STYLE (44) and apply it to icon-only controls (eye, drawer menu, sort direction, calendar arrows, header close/search/select, clear); sort field buttons are at least 24 high.
- Tests: TransactionRow label composition and a new SettingsRow suite. Browser scan at 375 px: 0 unnamed, 0 glyph names, 0 targets below 24, clean row names, settings headings, unchanged layout, 0 console errors.

[2026-12-06] fix | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/components/ModalTitle.tsx, FinlyApp/tests/component/ModalTitle.test.tsx
- Device testing on Android 17 showed the native navigation and modal titles still included the icon glyph in their text, so TalkBack (and Maestro) could not read the title. HeaderTitle and ModalTitle now set an explicit accessibilityLabel; the visible layout is unchanged.
- New ModalTitle test for the clean heading label with and without an icon.

[2026-12-06] fix | FinlyApp/src/hooks/useDebouncedValue.ts, FinlyApp/src/hooks/useTransactionPage.ts, FinlyApp/tests/hooks/useDebouncedValue.test.tsx, FinlyApp/tests/hooks/useTransactionPage.test.tsx, docs/programming-concepts.md, docs/harnesses.md, spec/constitution/3-roadmap.md
- Debounce the transaction search term (300 ms, immediate clear) so typing no longer runs the full filtered query plus tag lookup per keystroke; new useDebouncedValue hook.
- Re-run an active search when the category/account/recurring-rule name maps arrive or change, so late rule names and renames are matched.
- Fetch the balance aggregate only on the first page / filter change, not on every appended page.
- Keep the loaded rows when a silent refresh fails (alert only); page-0/filter failures keep the error state; append failures alert without hiding the list.
- Dedupe appended rows and ignore a second onEndReached or a load-more during a replace.
- Tests: debounce hook, late name maps, one aggregate across pages, silent/first/append failures, overlapping pages and duplicate load-more.

[2026-12-06] fix | FinlyApp/src/utils/dbDates.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/utils/dbDates.test.ts, FinlyApp/tests/database/transactionDateRange.test.ts, FinlyApp/tests/database/upgrade.test.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, spec/features/002-db-design/1-spec.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Add dbDayStart/dbDayEnd: legacy date-only transaction dates sorted before the same day at 00:00:00 and were excluded from a period starting that day (verified in SQLite).
- Apply whole-day boundaries to list/netByFilters, totalByPeriod, the category/tag breakdown queries, category usage counts and the Home/Transactions client filter, without rewriting data or changing SCHEMA_VERSION.
- The date index still serves the range; the v2.1.0 upgrade rows stay byte-identical.
- Tests: helper cases, a date-only range suite (list/net/usage/breakdown), the client filter and the real upgrade path querying its date-only October rows.

[2026-12-06] fix | FinlyApp/src/utils/transactionSearch.ts, FinlyApp/src/hooks/useTransactionPage.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/hooks/usePaginatedTransactionListScreen.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/tests/utils/transactionSearch.test.ts, FinlyApp/tests/hooks/useTransactionPage.test.tsx, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, spec/features/015-all-transactions-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Match the account name as stored and as displayed in the current language: searching the visible localized name (Mi Cartera) previously returned nothing because the matcher only saw the stored English My Wallet.
- Pass the account object from useTransactionPage and useTransactionFilters; custom account names keep matching as stored.
- Add a searchLanguage option fed from config.language so an active search re-runs when the UI language changes (accounts and categories).
- Tests: search context (stored, localized, custom), the page hook re-running on a language change, the client filter and an All transactions search for Cartera. Specs 014/015 updated.

[2026-12-06] fix | FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/component/CalculatorModal.test.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, FinlyApp/tests/screens/ModifyCommentScreen.test.tsx, FinlyApp/tests/screens/ModifyTagScreen.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, spec/constitution/3-roadmap.md, docs/programming-concepts.md
- Add accessibilityRole=button to the last interactive controls without a role: calendar period box, calculator keys, Home account row, account trigger, All transactions category pill, DeleteButton and the Transaction details Delete/Edit actions.
- Give the category pill and the details actions explicit labels so the Ionicons glyph text does not leak into the accessible name.
- Update the delete-confirmation tests to take the modal button with getAllByRole(...).at(-1) now that the form Delete button is a button too; add role assertions to the affected suites.
- Document the accessibility role concept and record the roadmap entry; the touchable-vs-role scan reports zero files.

[2026-12-06] fix | FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/tests/component/CalendarPicker.test.tsx, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- The jump and next period arrows were 44 + gap 12 + 44 = 100dp inside the fixed 76dp side slot, so the group overflowed 24dp into the centred period box (visible with wide labels, stealing taps near the date).
- Split the slot into two 38dp boxes with no gap; each arrow keeps a 44dp target through a 6dp slop on its outer side (the next one lands in the row padding), and the 12dp visual spacing between chevrons is preserved.
- Add a CalendarPicker geometry test (boxes fit the slot, 44dp effective targets); the arrow behaviour tests are unchanged.
- Spec 001 arrow requirement and 44dp criterion; roadmap and harness baseline updated.

[2026-12-06] test | FinlyApp/.maestro/flow-004-add-transaction.yaml, FinlyApp/.maestro/flow-016-transaction-details.yaml, FinlyApp/.maestro/flow-017-modify-transaction.yaml, FinlyApp/.maestro/flow-021-category-filter.yaml, FinlyApp/.maestro/flow-023-photo-attachment.yaml, FinlyApp/.maestro/flow-forms-standard.yaml, FinlyApp/.maestro/helpers/create-daily-rule.yaml, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add permanent hideKeyboard steps after the amount/tag/comment inputs and before the bottom actions (flow-004/016/017, create-daily-rule, forms-standard) and dismiss the keypad before back in forms-standard.
- Update stale device selectors: details confirmation is Cancel/Delete (dialog button matched rightOf Cancel) and the OS-localized back label is no longer asserted; the category modal uses the scoped presets (All categories/expenses/income, All expenses) with its fully-selected default; the photo section is Photos and the add card is Add photo.
- Device pass on the Galaxy S24 Ultra with the release APK built from develop: 14/14 Maestro flows pass (20m41s). The phone 30s screen timeout turned the display off mid-run, so the pass used a longer timeout + stay-awake (restored afterwards).
- Targeted checks: Spanish account-name search (Cartera) keeps the row; period arrows measured inside the 76dp slot without overlapping the period box and all three navigate. Harness doc and roadmap updated.

[2026-12-06] fix | FinlyApp/src/hooks/useLanguage.ts, FinlyApp/src/components/HeaderMenuButton.tsx, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/tests/component/HeaderMenuButton.test.tsx, FinlyApp/tests/hooks/useSelectableScreen.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- The drawer hamburger stayed in the previous language after a runtime switch because it read t() once inside a memo with no config subscription. New HeaderMenuButton + useLanguage hook derive the label from tFor(config.language), so the header relabels immediately.
- useSelectableScreen re-registers the header actions when the language changes, so already-mounted list screens get fresh labels too.
- Tests: HeaderMenuButton language switch and the useSelectableScreen re-registration (stable navigation fixture); web check switches Spanish/English both ways without reload.
- Spec 003 runtime-label bullet, roadmap, concepts entry and harness baseline updated.

[2026-12-06] fix | FinlyApp/src/hooks/useTransactionPage.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/hooks/useTransactionPage.test.tsx, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, spec/features/015-all-transactions-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- refresh() after a bulk delete now reloads max(pageSize, loadedLimit) instead of resetting to one page, so a delete no longer collapses a 120-row list to 50.
- Paging reads one look-ahead row and trims it, so hasMore is exact at page-size multiples and a 100-row set no longer asks for a third empty page; the repository API and page size are unchanged.
- The client list (useTransactionFilters) breaks equal date/amount ties by id in the same direction as the SQL lists.
- Tests: exact-multiple paging, refresh-after-delete keeps the window and the sort tie-break; query assertions use the look-ahead limit. Spec 015, roadmap and harness baseline updated.

[2026-12-06] refactor | FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/tests/screens/CommentsScreen.test.tsx, FinlyApp/.maestro/flow-debug.yaml, spec/features/027-comments-management/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Replace the bespoke Comments focus loader with useFocusLoad: shared list spinner on first load, LoadErrorState + Retry on failure (no alert and no empty-state confusion) and a silent reload after a bulk delete.
- Remove the dead .maestro/flow-debug.yaml legacy debug flow.
- Test: a rejected load shows the retry state and Retry reloads the comments.
- Spec 027 loader/failure requirement and criterion, roadmap and harness baseline updated.

[2026-12-06] refactor | FinlyApp/src/utils/dbDates.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/utils/dbDates.test.ts, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- One date implementation: datePart moved to dbDates (re-exported from formatters), dbDayStart delegates to it, and dateOnlyToTimestamp replaces the duplicated date-only padding in backup import and recurring occurrences.
- New CHIP_BORDER_RADIUS shared by the six chip/tag styles; PRESSED_OPACITY used by the three activeOpacity 0.7 controls; MIN_TOUCH_TARGET replaces the 44s in CommentInput and CalendarNavRow.
- useTransactionForm scroll delay is a named constant; useTransactionFilters uses stable EMPTY maps and its stale Home comment is fixed.
- Tests: dateOnlyToTimestamp expansion. Design-system radius line, roadmap and harness baseline updated.

[2026-12-06] refactor | FinlyApp/src/hooks/useTransactionPage.ts, FinlyApp/src/utils/badgeShape.ts, FinlyApp/src/components/TagChip.tsx, FinlyApp/src/components/ModalTitle.tsx, FinlyApp/src/screens/settings/SettingsScreen.tsx, FinlyApp/src/navigation/drawerNavigation.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/database/database.ts, FinlyApp/src/database/drizzle/proxy.ts, spec/constitution/3-roadmap.md
- Replace the last raw string unions with named constant maps and derived types: page-load modes, badge kinds, tag-chip variants, modal-title alignment, settings subsections, drawer screens, seeded tables and proxy methods.
- The drawer and AppNavigator share DRAWER_SCREENS, SettingsScreen rows use SETTINGS_SECTIONS, countRows uses SEEDED_TABLES and the proxy switch uses PROXY_METHODS. Values are unchanged.
- Left as-is: Pick<> key lists and the ARIA mixed value (not union declarations). test:all green (215 files / 1813 tests) with a drawer/Settings/All transactions web smoke.

[2026-12-06] perf | FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.ts, FinlyApp/src/context/useTransactionWindow.ts, FinlyApp/src/context/useAppFilters.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/tests/database/categoryTotals.test.ts, FinlyApp/tests/context/useTransactionWindow.test.tsx, FinlyApp/tests/context/useAppFilters.test.tsx, FinlyApp/tests/context/AppContext.test.tsx, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Add transactionRepo.categoryTotals: SUM(amount) grouped by type and category in SQL, with the account, whole-day date range and tag filter applied in the query. Home no longer loads the period rows or their tag links.
- Extract the shared tagFilterCondition (subqueries, no join) used by buildTransactionConditions and the new aggregate, so a multi-tag transaction is counted once.
- useTransactionWindow stores the aggregate and applies activeTagIds; useAppFilters is a pure derivation of the active type categories/percentages; AppContext drops the unused transactions/filteredTransactions/tagsByTransaction fields.
- Home tag breakdown uses all active-type category ids, no longer waiting for the aggregate. Tests: categoryTotals suite (account/Total, date-only bounds, tag modes, no double count) plus rewritten window/filters/context tests.

[2026-12-06] fix | FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/tests/hooks/useTransactionFilters.test.tsx, spec/features/014-transactions-screen-from-home/1-spec.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Debounce the Transactions drill-down search by DEBOUNCE_MS (300 ms) through useDebouncedValue, so typing no longer re-filters and re-sorts the whole period list on every keystroke; clearing is immediate and the initial term is not delayed.
- Test: the unfiltered list stays until the delay, filters afterwards and clears instantly; the synchronous search tests pass searchDebounceMs: 0.
- Record the measured amount-index decision in the roadmap (20k rows: 5.2/15.9 ms, no plan change with the index, so no migration).

[2026-12-06] feat | FinlyApp/src/utils/search.ts, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/tests/utils/search.test.ts, FinlyApp/tests/utils/transactionSearch.test.ts, FinlyApp/tests/hooks/useSearchFilter.test.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/005-add-category-screen/1-spec.md, spec/features/008-categories-screen/1-spec.md, spec/features/011-accounts-screen/1-spec.md, spec/features/014-transactions-screen-from-home/1-spec.md, spec/features/015-all-transactions-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/019-tag-transactions/1-spec.md, spec/features/021-category-filter-modal/1-spec.md, spec/features/027-comments-management/1-spec.md, spec/features/028-recurring-transactions/1-spec.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Add normalizeSearchText: lowercase plus NFD decomposition and combining-mark strip, with an explicit ligature map (ss, ae, oe, o). searchTerms/matchesAllTerms normalize both sides, so every client-side search box becomes case- and accent-insensitive (alimentacion finds Alimentacion, cafe finds Cafe, strasse finds Strasse).
- Route the two raw toLowerCase().includes filters (TagSection tag picker, OptionPickerModal settings picker) through the shared matcher; the SQL comment autocomplete stays accent-sensitive (documented).
- Update search specs (004, 005, 008, 011, 014, 015, 018, 019, 021, 027, 028) to case- and accent-insensitive; tests cover accent/ligature folding and accented haystacks in search, transaction search, useSearchFilter and OptionPickerModal.

[2026-12-06] fix | FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/component/CalendarNavRow.test.tsx, spec/features/001-home-screen/1-spec.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Give the calendar arrows a real 44px touch box: react-native-web ignores hitSlop, so the period next/jump (38px) and the modal prev/next/jump (30/28px) were under the target on web. Negative horizontal margins keep the 38/30/28px visual layout, so the centred date, the equal side slots and the modal title width stay unchanged.
- Tests: the CalendarPicker geometry case now asserts 44px boxes that still fit the 76dp slot; a new CalendarNavRow suite covers the 44px boxes, the 66dp slot fit and that the enlarged boxes still step.

[2026-12-07] refactor | FinlyApp/src/components/AccountForm.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/ColorPickerModal.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/DateIcon.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/DeleteConfirmationModal.tsx, FinlyApp/src/components/DrawerMenuButton.tsx, FinlyApp/src/components/EmptyState.tsx, FinlyApp/src/components/Fab.tsx, FinlyApp/src/components/HeaderCloseButton.tsx, FinlyApp/src/components/HeaderSearchButton.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/IconColorSection.tsx, FinlyApp/src/components/IconGrid.tsx, FinlyApp/src/components/LoadErrorState.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/SelectSearchHeader.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/SelectionCheckbox.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/components/form/FormSectionHeader.tsx, FinlyApp/src/components/form/LabeledTextField.tsx, FinlyApp/src/components/settings/CheckboxRow.tsx, FinlyApp/src/components/settings/ConfirmWithTextModal.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/components/settings/SettingsRow.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md, FinlyApp/src/constants/categoryIcons.ts, FinlyApp/src/constants/icons.ts, FinlyApp/tests/constants/
- Add src/constants/icons.ts: a typed ICONS registry (~58 semantic tokens) whose values are the Ionicons glyphs the components already rendered, plus src/constants/categoryIcons.ts; CATEGORY_ICONS moves out of IconGrid next to ACCOUNT_ICONS.
- Replace every icon literal under src/components: Ionicons name strings, icon/labelIcon/emptyIcon props, modal and field defaults, DATE_ICON_KINDS, LOAD_ERROR_ICON, the selection checkbox aliases and the sort arrows. FormSectionHeader now imports the shared IconName.
- Add tests/constants/icons.test.ts (every token is a real glyph, camelCase keys). No visual change; screens/navigation and the literal guard are the next PRs.

[2026-12-07] refactor | FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/settings/AppearanceScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/src/screens/settings/SettingsScreen.tsx, spec/constitution/3-roadmap.md
- Move the 91 remaining icon literals in src/screens and AppNavigator to ICONS.*: drawer items, stack screen defs, settings rows and options, transaction-details rows/actions, list empty states (incl. the emptyStateProps icon argument) and the create/modify form labelIcon props.
- Use the shared IconName in AppNavigator instead of four inline keyof typeof Ionicons.glyphMap annotations.
- No behaviour change (identical glyphs); the literal guard and the convention note are the next PR.

[2026-12-07] test | FinlyApp/tests/tooling/iconLiterals.test.ts, FinlyApp/src/constants/icons.ts, FinlyApp/src/components/EyeToggle.tsx, FinlyApp/src/components/SelectToggleButton.tsx, FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/components/TransactionForm.tsx, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Add the icon literal guard: tests/tooling/iconLiterals.test.ts scans src (and App.tsx) for glyphs in Ionicons blocks, *Icon props/fields/defaults and emptyStateProps, allowlisting only icons.ts, accountIcons.ts, categoryIcons.ts and seedData.ts; it also fails on an unused ICONS token. Verified it catches a temporary literal.
- Migrate the last six conditional/multi-line glyphs the earlier passes missed: EyeToggle (eye/eyeOff), SelectToggleButton (closeOutline/checkboxOutline), ClearButton (clearCircle) and the recurring chevron in TransactionForm.
- Document the convention in 6-screens and programming-concepts; test:all green (219 files / 1836 tests).

[2026-12-07] refactor | AGENTS.md, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/DataRow.tsx, FinlyApp/src/components/DateIcon.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/EmptyState.tsx, FinlyApp/src/components/EyeToggle.tsx, FinlyApp/src/components/Fab.tsx, FinlyApp/src/components/HeaderCloseButton.tsx, FinlyApp/src/components/HeaderSearchButton.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/IconGrid.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/LoadErrorState.tsx, FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/SelectSearchHeader.tsx, FinlyApp/src/components/SelectToggleButton.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/SelectionCheckbox.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/form/FormSectionHeader.tsx, FinlyApp/src/components/settings/CheckboxRow.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/components/settings/SettingsRow.tsx, FinlyApp/src/constants/icons.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/settings/AppearanceScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, docs/harnesses.md, docs/programming-concepts.md, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md, FinlyApp/tests/tooling/iconSizes.test.ts
- Add ICON_SIZES next to ICONS (meta 11 ... hero 64), preserving every previous pixel value; migrate all Ionicons/DateIcon/iconSize/badgeIconSize sizes and the five module constants, including the DateIcon and ListItemRow defaults.
- Add tests/tooling/iconSizes.test.ts: rejects numeric size in Ionicons/DateIcon blocks, numeric iconSize/badgeIconSize, local *_ICON_SIZE/*_ARROW_SIZE declarations, duplicate or unsorted token values and unused tokens. Verified it catches a temporary size={28}.
- Document the scale in AGENTS, 6-screens and programming-concepts; test:all green (220 files / 1839 tests). No visual change.

[2026-12-07] chore | AGENTS.md, FinlyApp/eslint.config.mjs, FinlyApp/src/components/HeaderSpacer.tsx, FinlyApp/src/components/settings/ToggleRow.tsx, FinlyApp/src/constants/layout.ts, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/tests/hooks/useTransactionListScreen.test.tsx, FinlyApp/tests/navigation/drawerNavigation.test.ts, docs/harnesses.md, docs/programming-concepts.md, spec/constitution/3-roadmap.md
- Enable type-aware @typescript-eslint/no-deprecated for src and tests and ban the deprecated pointerEvents JSX prop with no-restricted-syntax.
- Move the three pointerEvents usages into styles: HEADER_SPACER_STYLE (HeaderSpacer/useSelectableScreen) and a wrapper View around the Switch in ToggleRow; add a scoped suppression for the react-native-svg Rect x/y type collision.
- Update two tests to assert raw navigation mocks instead of the deprecated typed navigate property; document the guard in AGENTS, harness, concepts and roadmap. Verified both rules fail on temporary offenders.

[2026-12-07] fix | FinlyApp/src/context/AppContext.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/tests/component/helpers/appStub.ts, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, docs/harnesses.md, docs/programming-concepts.md, spec/constitution/3-roadmap.md, spec/features/020-tag-home-filter/1-spec.md
- Expose the existing transactionsVersion refresh signal from AppContext and add it to the HomeScreen tag-breakdown effect, so an add/edit/delete refreshes the per-category chips instead of leaving them stale until a period/filter change.
- Tests: HomeScreen reloads the breakdown when the version moves; the AppContext refresh test asserts the exposed version increments. test:all green (220 files / 1840 tests).
- Document the refresh-signal pattern in programming-concepts; spec 020 records the requirement and criterion. Web check: an untagged expense appears/disappears as the Untagged chip after adding/deleting it.

[2026-12-07] test | FinlyApp/.maestro/flow-030-all-transactions-pagination.yaml, FinlyApp/.maestro/flow-031-search-accents.yaml, FinlyApp/.maestro/flow-032-language-relabel.yaml, FinlyApp/.maestro/flow-033-account-filter-prune.yaml, FinlyApp/.maestro/flow-034-period-arrows.yaml, FinlyApp/.maestro/helpers/import-fixture.yaml, FinlyApp/.maestro/helpers/fixture-english.yaml, docs/harnesses.md
- Added flow-030-all-transactions-pagination: imports the legacy fixture (53 rows, schema 3 -> 5), scopes the list to Total and asserts 50 items -> 53 items after scrolling, with the oldest row only reachable through pagination and the aggregate staying at +13.972,50.
- Added flow-031-search-accents: Spanish fixture, nomina/alimentacion match Nomina/Alimentacion, zzzz shows the empty state and closing the search restores the list.
- Added flow-032-language-relabel: English -> Spanish -> English from Regional, checking that titles, drawer entries and list chrome relabel without a restart.
- Added flow-033-account-filter-prune: filters by Credit Card, deletes it, and asserts the filter falls back to the default account, the picker drops it and the aggregate moves to 14.832,50.
- Added flow-034-period-arrows: Year tab jump-control visibility and the year grid Previous/Next years paging.
- Added helpers/import-fixture.yaml (drives the DocumentsUI picker by text) and helpers/fixture-english.yaml (restores English after a Spanish backup).
- All five flows PASS on the Galaxy S24 Ultra release APK; docs/harnesses.md records the fixture push precondition and the swipe / Show amounts notes.

[2026-12-07] fix | FinlyApp/src/components/AmountText.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/component/AmountText.test.tsx, FinlyApp/tests/component/ListItemRow.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/.maestro/flow-035-huge-amount.yaml, FinlyApp/.maestro/fixtures/huge-amount.json, FinlyApp/.maestro/helpers/import-backup.yaml, FinlyApp/.maestro/helpers/import-fixture.yaml, spec/features/011-accounts-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Added AmountText (font shrunk with fitFontSize to the width the caller allows, one line, middle ellipsis) and routed every money label through it: Home header and income/expense summary, All transactions summary, category rows, transaction rows, recurring rows, account picker, transaction details, the 014 category header and both chart totals.
- ListItemRow caps the right slot (flexShrink 0, maxWidth 48%) so a value can no longer starve the title/subtitle; Accounts moves the balance to its own right-aligned line under the note, which keeps its three lines.
- The Home income/expense summary now measures its row width so both amounts shrink to fit beside their labels.
- Tests: AmountText sizing/floor/ellipsis, the ListItemRow right-slot cap and an AccountsScreen case with a 13-digit balance; npm run test:all green (221 files / 1847 tests).
- New flow-035-huge-amount with .maestro/fixtures/huge-amount.json (schema 5, one 13-digit expense) and a parameterised helpers/import-backup.yaml (import-fixture delegates to it). The flow passes on the Galaxy S24 Ultra release APK.

[2026-12-09] fix | FinlyApp/src/components/AmountText.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/component/AmountText.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, spec/features/011-accounts-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Replaced the per-value font shrink with a fixed size per screen: AmountText keeps the size and lets the currency symbol fall to a second line, so a row with a small balance looks the same as one with a huge balance.
- Removed the window-ratio sizing (AMOUNT_WIDTH) and the measured Home summary row; the summary now wraps its two items when they do not fit.
- Kept the pre-existing fit-to-width size only in the donut and bar chart centres, where the 119 dp hole cannot hold a 13-digit value.
- Tests updated: AmountText keeps one size for any length, 2-line budget and 1-line pin; npm run test:all green (221 files / 1846 tests).

[2026-12-09] fix | FinlyApp/src/components/AmountText.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/AccountModal.tsx, FinlyApp/tests/component/AmountText.test.tsx, spec/features/011-accounts-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- A value wider than a list row's right slot now takes a line of its own, right-aligned under the title (TransactionGroup and AccountModal), decided by the new fitsRowSlot helper; the platform was breaking 13-digit numbers in half inside the slot.
- AmountText stays fixed-size and keeps the 2-line budget only for values wider than a full row; the Accounts row keeps its own-line balance as before.
- Device check on the Galaxy S24 Ultra with 999,99 / 999.999.999,99 / 11.009.000.014.473,95 / 999.999.999.999.999,99: every balance renders at the same size, the huge transaction row shows its amount on its own line, and the picker rows do the same.
- Tests: fitsRowSlot selection added to the AmountText suite; test:all green (221 files / 1847 tests).

[2026-12-09] test | FinlyApp/tests/component/HomeHeader.test.tsx, spec/features/001-home-screen/1-spec.md
- Added tests/component/HomeHeader.test.tsx: with two huge totals (900e12 income + 500e12 expenses) both amounts render at the fixed size and the summary row wraps, so Income keeps its line and Expenses the next one instead of shrinking.
- Recorded the two-row fallback as a requirement and criterion in spec/features/001-home-screen/1-spec.md.
- Device check: the same fixture renders as two centered rows on the Galaxy S24 Ultra (Downloads/finly-amount/06-home-both-huge.png).
- npm run test:all green (222 files / 1849 tests).

[2026-12-09] fix | FinlyApp/src/components/HomeHeader.tsx, FinlyApp/tests/component/HomeHeader.test.tsx, spec/features/001-home-screen/1-spec.md, spec/constitution/3-roadmap.md
- Home hero balance moved from the display size (28 px) to FONT_SIZES.amount (24 px): measured on device, 28 px fits 24 characters at the default text size and only ~21 at Large, so a 13-digit balance broke mid-number there.
- At 24 px the header fits ~28 characters at the default size and ~25 at Large, covering the 2^53 cents ceiling at the default size; longer values still wrap the currency to a second line.
- Tests: HomeHeader pins the hero size at FONT_SIZES.amount so a later change cannot silently shrink the capacity; test:all green (222 files / 1850 tests).
- Spec 001 records the header size rule.

[2026-12-09] fix | FinlyApp/src/components/CategoryList.tsx
- CategoryList gives a total wider than its right slot a line of its own under the bar (fitsRowSlot, like transaction rows), so the percentage keeps the slot and a 13-digit category total is never split mid-number; seen at Large text on the device before the fix.
- Device check on the Galaxy S24 Ultra: Home at the default text size and at Large shows the 24-character header on one line, the summary wrapped into two rows at Large, and the category total on its own line.
- npm run test:all green (222 files / 1850 tests).

[2026-12-09] Release | FinlyApp/app.json, FinlyApp/package.json, FinlyApp/package-lock.json, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, spec/constitution/2-tech-stack.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md, docs/harnesses.md
- Version bump 2.2.1 -> 2.3.0: app.json version 2.3.0, android.versionCode 5 (was 4) and ios.buildNumber 2.3.0; package.json/package-lock.json root versions to 2.3.0. The Drawer footer (Constants.expoConfig?.version) picks up 2.3.0 automatically with no code change.
- All 9 README version rows bumped to 2.3.0 and the current-version references updated in spec/constitution/2-tech-stack.md (app.json comment) and spec/constitution/6-screens.md (drawer footer diagram and format example). Added a 2.3.0 release-readiness entry to spec/constitution/3-roadmap.md and moved the tag/release/semver examples in docs/programming-concepts.md to 2.3.0/versionCode 5.
- Minor release highlights: paginated All transactions (50-row pages over the new schema 5 date index), accent-insensitive search everywhere plus a debounced drill-down search, readable screen titles and the missing button roles, shared icon/font/spacing tokens with their guards, a deprecated-API lint gate, and fixed-size amount labels that never squeeze or split row text.
- Refreshed the test baseline in docs/harnesses.md to 222 files / 1850 tests.

[2026-12-09] fix | FinlyApp/src/components/DrawerFooter.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/tests/component/DrawerFooter.test.tsx, spec/constitution/6-screens.md
- Extract the drawer version footer into DrawerFooter and reserve the bottom safe-area inset there; the Android gesture/navigation bar no longer covers the version.
- DrawerFooter takes the inset from useSafeAreaInsets and keeps the previous top padding, so web and 3-button navigation render exactly as before.
- Tests: DrawerFooter renders the version and adds the inset to its bottom padding (24 dp inset and zero-inset cases).

[2026-12-09] docs | docs/upgrade-testing.md, spec/constitution/3-roadmap.md, docs/screenshots.md, FinlyApp/scripts/screenshots/manifest.mjs, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/v3.5-*.png (30 files)
- Add the 2.3.0 verification section to docs/upgrade-testing.md: EAS 2.2.1 (versionCode 4) upgraded in place to EAS 2.3.0 (versionCode 5) with the data intact and the drawer footer at v2.3.0, a schema-5 backup accepted on 2.3.0 while 2.2.1 refuses it, the EAS build ids, 20/20 Maestro flows, and what was not tested.
- Add the 2.3.0 release-verification entry to spec/constitution/3-roadmap.md, including the drawer footer safe-area fix from PR #418.
- Regenerate the README screenshot set as v3.5: 30 captures from the committed fixture (375x812, English, dark, EUR, frozen clock), SET bumped in scripts/screenshots/manifest.mjs, the 9 READMEs and docs/screenshots.md repointed to the new files. The captures show the 2.3.0 UI (24 px hero balance, Accounts balance on its own line, drawer footer v2.3.0).
- npm run test:all green (223 files / 1853 tests).

[2026-12-09] docs | docs/upgrade-testing.md, spec/constitution/3-roadmap.md
- Record the final 2.3.0 artifacts: Android preview build 4ababd15-b361-47a8-a54d-2a0b0f8fce55 and iOS simulator build 546ceaa1-5454-4aae-a068-eada61b0b1a4, both built from main commit 0281f61.
- Link the published GitHub release v2.3.0 (https://github.com/Alfonfdez/Finly/releases/tag/v2.3.0) in docs/upgrade-testing.md and the roadmap verification entry.

[2026-12-29] refactor | FinlyApp/App.tsx, FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/DataRow.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/ErrorBoundary.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/LoadErrorState.tsx, FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/ModalTitle.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/PeriodTabs.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/RecurrenceInfo.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/SelectorInline.tsx, FinlyApp/src/components/SortRow.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/TabBar.tsx, FinlyApp/src/components/TagChip.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/WebTabBlocked.tsx, FinlyApp/src/components/calendars/CalendarNavRow.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/components/calendars/YearGrid.tsx, FinlyApp/src/components/calendars/calendarStyles.ts, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/components/form/FormHintSlot.tsx, FinlyApp/src/components/form/FormSectionHeader.tsx, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/settings/CheckboxRow.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/components/settings/SettingsRow.tsx, FinlyApp/src/components/settings/ToggleRow.tsx, FinlyApp/src/components/settings/settingsStyles.ts, FinlyApp/src/constants/spacing.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CreateTagScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/settings/AppearanceScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md, spec/constitution/4-design-system.md, FinlyApp/src/constants/fontWeights.ts, FinlyApp/tests/tooling/fontWeights.test.ts
- Complete the SPACING scale with Listly's vocabulary (xxs 2, xs 4, xsMid 6, sm 8, smMid 10, md 12, mdMid 14, lg 16, xl 20, xxl 24, xxxl 32) and rename SPACING.xl (24) to xxl and SPACING.xxl (32) to xxxl; sweep 99 raw spacing literals (half-steps 2/6/10/14 and 20) into tokens and add the missing SPACING imports in 4 components.
- Add FONT_WEIGHTS (regular 400, medium 500, semibold 600, bold 700) and replace the 126 raw fontWeight literals across src and App.tsx.
- Tooling: spacingTokens now rejects every raw value of the full scale; the new fontWeights test rejects raw fontWeight literals, non-ascending values and unused tokens.
- Document the scale and weights in spec/constitution/4-design-system.md; no visual change (values numeric-identical).
- Verified: npm run test:all green (224 files / 1856 tests); fast Gradle APK installed on the Galaxy S24 Ultra, flow-smoke and Home/Accounts/Settings screenshots match.

[2026-12-29] refactor | FinlyApp/App.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/ColorPickerModal.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/DataRow.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/EyeToggle.tsx, FinlyApp/src/components/Fab.tsx, FinlyApp/src/components/FullScreenModalHeader.tsx, FinlyApp/src/components/HeaderCloseButton.tsx, FinlyApp/src/components/HeaderSearchButton.tsx, FinlyApp/src/components/IconGrid.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/ModalShell.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/components/RadioButton.tsx, FinlyApp/src/components/RecurrenceInfo.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/SelectToggleButton.tsx, FinlyApp/src/components/SelectionActionBar.tsx, FinlyApp/src/components/SelectorInline.tsx, FinlyApp/src/components/SortRow.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/form/DeleteButton.tsx, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/settings/ConfirmWithTextModal.tsx, FinlyApp/src/components/settings/SettingsPickerRow.tsx, FinlyApp/src/constants/calendar.ts, FinlyApp/src/constants/flagColors.ts, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/tests/component/Fab.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md, spec/constitution/4-design-system.md, FinlyApp/tests/tooling/visualTokens.test.ts
- Add corner-radius tokens THIN_BORDER_RADIUS (2), SMALL_BORDER_RADIUS (4) and DAY_CELL_RADIUS (20, constants/calendar.ts); all 20 raw numeric borderRadius literals now use tokens, perfect circles via PILL_RADIUS.
- Add BORDER_WIDTH (none 0, hairline 1, thin 1.5, thick 2, heavy 3) and replace 56 raw border-width literals across 36 files.
- Add MUTED_OPACITY (0.4) for the disabled sign/calculator buttons, HIT_SLOP/HIT_SLOP_MEDIUM/HIT_SLOP_LARGE (8/10/12) for 11 raw hitSlop literals, and the shared modal/FAB shadow and viewer-overlay tokens in componentStyles; Fab, ModalShell and PhotoViewer use them.
- Move the remaining flag hex colours into constants/flagColors.ts (UK, France, Italy, Germany, Portugal) and replace the raw colour in App.tsx with darkColors.textSecondary.
- Guard: new tests/tooling/visualTokens.test.ts rejects raw numeric radius, opacity, border width, hit slop and raw colour literals outside the palettes, token files and seed data; Fab test pins PILL_RADIUS/FAB_ELEVATION.
- Document the tokens in spec/constitution/4-design-system.md; no visual change (values numeric-identical).
- Verified: npm run test:all green (225 files / 1861 tests); fast Gradle APK installed on the Galaxy S24 Ultra, flow-smoke and Home/Accounts/Settings screens open cleanly.

[2026-12-29] refactor | FinlyApp/App.tsx, FinlyApp/src/components/AccountTrigger.tsx, FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/ColorGrid.tsx, FinlyApp/src/components/ColorPickerModal.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/ConfirmationModal.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/Fab.tsx, FinlyApp/src/components/FullScreenModalHeader.tsx, FinlyApp/src/components/IconBadge.tsx, FinlyApp/src/components/IconGrid.tsx, FinlyApp/src/components/ModalEntitySubject.tsx, FinlyApp/src/components/ModalHeader.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/PhotoViewer.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RecurringStatusChip.tsx, FinlyApp/src/components/RecurringViewChip.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/SelectorInline.tsx, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/TagChip.tsx, FinlyApp/src/components/TagFilterBar.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/form/formStyles.ts, FinlyApp/src/components/settings/settingsStyles.ts, FinlyApp/src/constants/layout.ts, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/navigation/AppNavigator.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/screens/settings/AppearanceScreen.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/tests/component/Fab.test.tsx, FinlyApp/tests/tooling/visualTokens.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md, spec/constitution/4-design-system.md, FinlyApp/src/constants/alpha.ts, FinlyApp/src/constants/typography.ts, FinlyApp/tests/tooling/geometryTokens.test.ts
- Add constants/alpha.ts (ALPHA_FAINT 8 to ALPHA_SPECIAL 80) and replace all 22 raw withAlpha tints (including web scrollbar CSS), the 4 badgeAlpha props, the 3 backgroundAlpha props and IconBadge's default.
- Add constants/typography.ts (LINE_HEIGHTS compact 18 / body 20 / title 24, LETTER_SPACING.section 1) and replace the 4 lineHeight and 1 letterSpacing literals.
- Add geometry tokens in constants/layout.ts (FAB_SIZE, FAB_BOTTOM_OFFSET, DRAWER_WIDTH, SPLASH_LOGO_SIZE, LIST_MODAL_MAX_HEIGHT, CHIP_TEXT_MAX_WIDTH, CHIP_TEXT_COMPACT_MAX_WIDTH, HAIRLINE_THICKNESS, Z_INDEX_RAISED) and componentStyles.ts (LARGE_BORDER_RADIUS, SMALL_CONTROL_SIZE, SELECTION_BADGE_SIZE, COUNT_BADGE_MIN_SIZE, LEGEND_DOT_SIZE, PHOTO_REMOVE_BADGE_SIZE, DETAIL_PHOTO_SIZE, PHOTO_TILE_SIZE); one-off geometry lives in local named constants.
- Sweep raw numeric width/height/min/max literals, nonzero top/right/bottom/left offsets (negative insets use -SPACING.*), 2 zIndex literals and the 2 remaining ternary borderWidth literals (TagFilterBar, CategoryFilterModal).
- Fix the PR2 over-reach: App.tsx splash logo radius uses LARGE_BORDER_RADIUS (20) instead of DAY_CELL_RADIUS; AppNavigator header width constants named locally.
- Guard: new tests/tooling/geometryTokens.test.ts rejects raw numeric geometry, nonzero offsets, lineHeight, letterSpacing, zIndex, withAlpha alphas and alpha props; visualTokens border-width check catches numeric ternary operands; Fab test pins FAB_SIZE.
- Document geometry/offsets/alpha tokens and LINE_HEIGHTS/LETTER_SPACING in spec/constitution/4-design-system.md; no visual change (values numeric-identical).
- Verified: npm run test:all green (226 files / 1866 tests); fast Gradle APK installed on the Galaxy S24 Ultra, flow-smoke and Home/Accounts/Settings screens checked.

[2026-12-29] refactor | AGENTS.md, FinlyApp/src/components/AccountModal.tsx, FinlyApp/src/components/BarChart.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/DaySelector.tsx, FinlyApp/src/components/DonutChart.tsx, FinlyApp/src/components/HomeHeader.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/TransactionGroup.tsx, FinlyApp/src/components/calendars/DayPicker.tsx, FinlyApp/src/components/calendars/MonthGrid.tsx, FinlyApp/src/components/calendars/MonthNav.tsx, FinlyApp/src/components/calendars/PeriodPicker.tsx, FinlyApp/src/components/calendars/WeekPicker.tsx, FinlyApp/src/constants/types.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/useTransactionWindow.ts, FinlyApp/src/database/backup.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/repositories/tagRepo.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/hooks/useFontSize.ts, FinlyApp/src/hooks/usePaginatedTransactionListScreen.ts, FinlyApp/src/hooks/usePeriodNavigation.ts, FinlyApp/src/hooks/useRecurringDraft.ts, FinlyApp/src/hooks/useRecurringEditScope.ts, FinlyApp/src/hooks/useToday.ts, FinlyApp/src/hooks/useTransactionFilters.ts, FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AddTransactionScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/CreateRecurringScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/utils/calendarBounds.ts, FinlyApp/src/utils/dbDates.ts, FinlyApp/src/utils/formatters.ts, FinlyApp/src/utils/periodNavigation.ts, FinlyApp/src/utils/recurrence.ts, FinlyApp/src/utils/recurrenceInfo.ts, FinlyApp/src/utils/recurrenceSummary.ts, FinlyApp/src/utils/recurringRuleValidation.ts, FinlyApp/src/utils/search.ts, FinlyApp/tests/component/BarChart.test.tsx, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/CalendarPicker.test.tsx, FinlyApp/tests/component/CategoryList.test.tsx, FinlyApp/tests/component/DonutChart.test.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/component/recurringSummary.test.tsx, FinlyApp/tests/database/recurringService.lifecycle.test.ts, FinlyApp/tests/database/recurringService.preview.test.ts, FinlyApp/tests/hooks/recurringEditGate.test.tsx, FinlyApp/tests/hooks/useRecurringEditScope.test.tsx, FinlyApp/tests/screens/AllTransactionsScreen.test.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, FinlyApp/tests/screens/ModifyRecurringScreen.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, FinlyApp/tests/utils/backupIO.test.ts, FinlyApp/tests/utils/backupIO.web.test.ts, FinlyApp/tests/utils/calendarBounds.test.ts, FinlyApp/tests/utils/dbDates.test.ts, FinlyApp/tests/utils/formatters.test.ts, FinlyApp/tests/utils/recurrence.test.ts, FinlyApp/tests/utils/recurrenceInfo.matrix.test.ts, FinlyApp/tests/utils/search.test.ts, docs/harnesses.md, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, spec/features/028-recurring-transactions/1-spec.md, FinlyApp/src/constants/domainTokens.ts, FinlyApp/src/constants/limits.ts, FinlyApp/src/constants/routes.ts, FinlyApp/src/constants/uiTokens.ts, FinlyApp/src/utils/backupFileName.ts, FinlyApp/src/utils/currencyFormat.ts, FinlyApp/src/utils/dateFormat.ts, FinlyApp/src/utils/dateMath.ts, FinlyApp/src/utils/recurrenceEdit.ts, FinlyApp/src/utils/textScale.ts, FinlyApp/tests/utils/backupFileName.test.ts, FinlyApp/tests/utils/currencyFormat.test.ts, FinlyApp/tests/utils/dateFormat.test.ts, FinlyApp/tests/utils/dateMath.test.ts, FinlyApp/tests/utils/recurrenceEdit.test.ts, FinlyApp/tests/utils/textScale.test.ts
- Split src/utils/formatters.ts into currencyFormat.ts, dateMath.ts, dateFormat.ts, textScale.ts and backupFileName.ts; move DB date helpers into dbDates.ts and escapeLikePattern into search.ts.
- Split src/utils/recurrence.ts into the schedule/progression core (recurrence.ts) and the edit planner (recurrenceEdit.ts); move date-only helpers (toDateOnly, fromDateOnly, todayDateOnly), daysBetween, clampDay and dayAfter/isEndAfterStart into dateMath.ts; calendarBounds.ts keeps only resolveDateBounds.
- Remove the database Config dependency from formatAmount via a local structural AmountFormatConfig; update all importers and the five tests mocking todayDateOnly to mock utils/dateMath.
- Split src/constants/types.ts into domainTokens.ts, uiTokens.ts, limits.ts and routes.ts; types.ts is now a 4-line barrel matching Listly 1.4.0, with type-only IconName and React Navigation imports.
- Split tests/utils/formatters.test.ts into currencyFormat/dateMath/dateFormat/textScale/backupFileName suites, fold DB date tests into dbDates.test.ts, split recurrence tests into recurrence.test.ts and recurrenceEdit.test.ts, and add escapeLikePattern tests to search.test.ts.
- Update spec/constitution/2-tech-stack.md (tree + barrel convention), spec/features/028-recurring-transactions/1-spec.md (pure-logic paths), AGENTS.md conventions, docs/harnesses.md test map and baseline (231 files / 1868 tests), and roadmap entry.
- No behaviour change; npm run test:all green (231 files / 1868 tests); fast Gradle APK installed and targeted Maestro flows passed on the Galaxy S24 Ultra.

[2026-12-30] chore | .github/workflows/ci.yml, AGENTS.md, FinlyApp/.nvmrc, FinlyApp/eslint.config.mjs, FinlyApp/package-lock.json, FinlyApp/package.json, FinlyApp/vitest.config.mts, docs/harnesses.md, spec/constitution/3-roadmap.md, FinlyApp/tests/mocks/react-native-node.ts, FinlyApp/vitest.app.config.mts, FinlyApp/vitest.unit.config.mts, FinlyApp/vitest.web.config.mts
- Split Vitest into three projects: unit (Node; constants/database/i18n/tooling/utils minus *.web.test.ts, react-native aliased to tests/mocks/react-native-node.ts), app (Node + vitest-native/RNTL + configStub; component/context/hooks/navigation/screens) and web (happy-dom; tests/utils/*.web.test.ts); added test:unit, test:app and test:web scripts.
- Pin pool: forks in every project because vitest-native defaults to threads, which segfaults under Node 24 + Vite 8/rolldown worker threads in CI.
- Root vitest.config.mts now only orchestrates projects and filters React Native import-time deprecation warnings via onConsoleLog.
- Add vitest.unit.config.mts, vitest.app.config.mts, vitest.web.config.mts and tests/mocks/react-native-node.ts; update eslint config to classify the project config files.
- Pin CI Node to FinlyApp/.nvmrc (24.18.0) and split CI into typecheck, lint and test steps.
- Upgrade vitest-native 0.9.0 -> 0.16.2 and vite 8.4.1 -> 8.4.6 (Vitest 5.1.2, rolldown 1.6.0).
- Full suite ~23 s -> ~11-13 s locally; 231 files / 1868 tests pass. Update AGENTS verification notes, docs/harnesses.md runner/CI sections and roadmap entry.

[2026-12-30] refactor | FinlyApp/src/database/backup.ts, FinlyApp/src/database/recurringService.ts, FinlyApp/src/database/repositories/recurringRepo.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/utils/recurringRuleValidation.ts, FinlyApp/tests/utils/recurringRuleValidation.test.ts, docs/harnesses.md, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/database/backupApply.ts, FinlyApp/src/database/backupBuild.ts, FinlyApp/src/database/backupFormat.ts, FinlyApp/src/database/backupValidate.ts, FinlyApp/src/database/recurringMaterialize.ts, FinlyApp/src/database/recurringQueue.ts, FinlyApp/src/database/recurringRuleEditService.ts, FinlyApp/src/database/repositories/recurringOccurrenceRepo.ts, FinlyApp/src/database/repositories/recurringRepo.types.ts, FinlyApp/src/database/repositories/transactionRepo.comments.ts, FinlyApp/src/database/repositories/transactionRepo.filters.ts, FinlyApp/src/database/repositories/transactionRepo.stats.ts
- Split database/backup.ts (483 lines) into backupFormat.ts (snapshot schema, parse/serialize, date helpers), backupValidate.ts (importability rules), backupBuild.ts and backupApply.ts; backup.ts stays the public facade so backupService and existing tests/mocks are unchanged.
- Split repositories/transactionRepo.reads.ts (463 lines) into transactionRepo.filters.ts (TransactionFilters + SQL conditions + countByGroup), transactionRepo.stats.ts (aggregates/breakdowns/counts/usage), transactionRepo.comments.ts (comment queries) and the reads composition facade.
- Split repositories/recurringRepo.ts (296 lines) into recurringRepo.types.ts, recurringOccurrenceRepo.ts (occurrence queries/materialisation writes) and the rule repo composition with the same public methods and serialized-write list.
- Split database/recurringService.ts (294 lines) into recurringQueue.ts (single shared queue), recurringMaterialize.ts, recurringRuleEditService.ts and the recurringService.ts lifecycle facade with unchanged re-exports; move assertValidRule to utils/recurringRuleValidation.ts as assertValidRecurringRule with 2 new tests.
- Update spec/constitution/2-tech-stack.md database tree (and fix the misplaced constants block), docs/harnesses.md baseline (231 files / 1870 tests) and module map, roadmap entry.
- No behaviour change: existing database suites pass unchanged; fast Gradle APK installed and flow-smoke, flow-028-recurring, flow-028-recurring-dirty-form, flow-015-all-transactions, flow-004-add-transaction pass on the Galaxy S24 Ultra.

[2026-12-30] refactor | FinlyApp/src/components/RepeatSection.tsx, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/hooks/useTransactionForm.ts, docs/harnesses.md, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/repeat/, FinlyApp/src/components/transactionForm/, FinlyApp/src/hooks/useTransactionFields.ts, FinlyApp/src/hooks/useTransactionFormReveal.ts, FinlyApp/src/hooks/useTransactionFormStatus.ts, FinlyApp/src/utils/transactionFormDirty.ts, FinlyApp/tests/utils/transactionFormDirty.test.ts
- Split TransactionForm.tsx (471 lines) into the container and components/transactionForm/ view pieces (TransactionCoreFields, TransactionSubmitButton, TransactionFormModals); TransactionFormProps now extends exported UseTransactionFormProps.
- Split useTransactionForm.ts (432 lines) into useTransactionFields.ts (field state, pending category, usage, category grid, tags, refs) and the useTransactionForm facade; add useTransactionFormStatus.ts and useTransactionFormReveal.ts for derived visibility/validation/hints and keyboard reveal.
- Extract pure dirty/baseline helpers into utils/transactionFormDirty.ts and add tests/utils/transactionFormDirty.test.ts (8 assertions).
- Split RepeatSection.tsx (422 lines) into components/repeat/ (RepeatNameField, RepeatFrequencyChips, RepeatIntervalStepper, RepeatEndDateField, RepeatScopeToggle) while keeping the same public props, test IDs and accessibility.
- Update spec/constitution/2-tech-stack.md component/hook/util tree, docs/harnesses.md baseline (232 files / 1878 tests) and test map, roadmap entry.
- No behaviour change: all existing suites pass; fast Gradle APK installed and flow-smoke, flow-004-add-transaction, flow-028-recurring, flow-028-recurring-hints, flow-028-recurring-dirty-form, flow-017-modify-transaction, flow-016-transaction-details pass on the Galaxy S24 Ultra.

[2026-12-30] refactor | FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/ModifyCategoryScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/src/screens/settings/DataScreen.tsx, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/accounts/AccountListRow.tsx, FinlyApp/src/components/accounts/AccountsTotalHeader.tsx, FinlyApp/src/components/allTransactions/AllTransactionsControls.tsx, FinlyApp/src/components/allTransactions/AllTransactionsPeriod.tsx, FinlyApp/src/components/categories/CategoryDeleteModals.tsx, FinlyApp/src/components/recurring/RecurringControls.tsx, FinlyApp/src/components/settings/DataActionModals.tsx, FinlyApp/src/components/transactionDetails/TransactionDetailsActions.tsx, FinlyApp/src/components/transactionDetails/TransactionDetailsData.tsx, FinlyApp/src/hooks/useAccountsList.ts, FinlyApp/src/hooks/useAllTransactionsCategoryFilter.ts, FinlyApp/src/hooks/useCategoryDeleteFlow.ts, FinlyApp/src/hooks/useDataScreenActions.ts, FinlyApp/src/hooks/useModifyCategoryForm.ts, FinlyApp/src/hooks/useRecurringListScreen.ts, FinlyApp/src/hooks/useTransactionDetails.ts
- Split TransactionDetailsScreen into useTransactionDetails, TransactionDetailsData and TransactionDetailsActions.
- Split AccountsScreen into useAccountsList, AccountsTotalHeader and AccountListRow.
- Split AllTransactionsScreen into useAllTransactionsCategoryFilter, AllTransactionsControls and AllTransactionsPeriod.
- Split ModifyCategoryScreen into useModifyCategoryForm, useCategoryDeleteFlow and CategoryDeleteModals.
- Split RecurringScreen into useRecurringListScreen and RecurringControls.
- Split DataScreen into useDataScreenActions and DataActionModals.
- Preserve screen public exports, test IDs, accessibility labels and styles; update spec/constitution/2-tech-stack.md tree, roadmap entry and changelog.
- No behaviour change: all existing suites pass (232 files / 1878 tests); fast Gradle APK installed and flow-smoke, flow-008-categories, flow-015-all-transactions, flow-016-transaction-details, flow-017-modify-transaction, flow-021-category-filter, flow-022-total-account, flow-028-recurring and flow-028-recurring-dirty-form pass on the Galaxy S24 Ultra; Settings > Data rows checked.

[2026-12-30] refactor | FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/CommentInput.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/TagSection.tsx, FinlyApp/src/components/TransactionListBody.tsx, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/calculator/CalculatorDisplay.tsx, FinlyApp/src/components/calculator/CalculatorKeypad.tsx, FinlyApp/src/components/categoryFilter/CategoryFilterPresets.tsx, FinlyApp/src/components/categoryFilter/CategoryFilterSections.tsx, FinlyApp/src/components/comments/CommentSuggestionsPanel.tsx, FinlyApp/src/components/modal/FooterButton.tsx, FinlyApp/src/components/modal/ModalFooterLayouts.tsx, FinlyApp/src/components/tags/TagCreateModal.tsx, FinlyApp/src/components/tags/TagSectionChips.tsx, FinlyApp/src/components/transactionList/TransactionListContent.tsx, FinlyApp/src/hooks/useCalculator.ts, FinlyApp/src/hooks/useCategoryFilterSelection.ts, FinlyApp/src/hooks/useCommentSuggestions.ts, FinlyApp/src/hooks/useTagSection.ts
- Split ModalFooter into components/modal/FooterButton and ModalFooterLayouts (single/stacked/compact/row) with a slim ModalFooter deriving colors/state/layout.
- Split CalculatorModal into hooks/useCalculator (state machine, reset-on-open, shared operator keys) and components/calculator/CalculatorDisplay + CalculatorKeypad.
- Split CategoryFilterModal into hooks/useCategoryFilterSelection and components/categoryFilter/CategoryFilterPresets + CategoryFilterSections.
- Split CommentInput into hooks/useCommentSuggestions and components/comments/CommentSuggestionsPanel.
- Split TagSection into hooks/useTagSection and components/tags/TagSectionChips + TagCreateModal.
- Split TransactionListBody into components/transactionList/TransactionListContent (loading/empty/list/pagination) and chrome-only TransactionListBody.
- No behaviour or visual change: all suite tests pass (232 files / 1878 tests); test IDs/accessibility preserved; update spec/constitution/2-tech-stack.md tree, roadmap entry and changelog.
- Verified on Galaxy S24 Ultra: fast Gradle APK installed; flow-smoke, flow-004-add-transaction, flow-007-amount-calculator, flow-008-categories, flow-015-all-transactions, flow-021-category-filter and flow-028-recurring pass; logcat clean.

[2026-12-30] refactor | FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/ConfigContext.tsx, FinlyApp/src/navigation/AppNavigator.tsx, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/context/configTheme.ts, FinlyApp/src/context/useAppHomeSelection.ts, FinlyApp/src/context/useAppReferenceData.ts, FinlyApp/src/context/useConfigStore.ts, FinlyApp/src/context/useConfigTheme.ts, FinlyApp/src/navigation/CustomDrawerContent.tsx, FinlyApp/src/navigation/HeaderTitle.tsx, FinlyApp/src/navigation/HomeStack.tsx, FinlyApp/src/navigation/stackNavigation.ts
- Split AppContext (311 lines) into useAppHomeSelection (home selection/defaults/active-account reconciliation/tag filter), useAppReferenceData (reference lists/loading/startup lifecycle/refresh/reload) and a thin AppContext provider composing transaction window, filters, recurring materialization and resetAll.
- Split ConfigContext (160 lines) into useConfigStore (load/optimistic update/save queue/rollback/language), configTheme (resolveTheme/resolveColors), useConfigTheme (derived activeColors, Appearance listener, web scrollbar style) and a thin provider.
- Split AppNavigator (298 lines) into stackNavigation (stack ref), HeaderTitle, CustomDrawerContent, HomeStack (26 screen definitions/options + HomeNavCapture) and the NavigationContainer/Drawer shell; drawerNavigation.ts untouched.
- No behaviour change: existing context/navigation suites pass unchanged (232 files / 1878 tests); update spec/constitution/2-tech-stack.md context/navigation tree, roadmap entry and changelog.
- Verified on Galaxy S24 Ultra: fast Gradle APK installed; flow-smoke, flow-004-add-transaction, flow-008-categories, flow-015-all-transactions, flow-021-category-filter, flow-022-total-account, flow-028-recurring, flow-032-language-relabel pass; Settings > Appearance Dark/Light/System theme toggle checked; logcat clean.

[2026-12-30] refactor | FinlyApp/src/components/AmountInput.tsx, FinlyApp/src/components/BulkCategoryTransferModal.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/src/components/CategoryList.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/PhotoSection.tsx, FinlyApp/src/components/RecurringRow.tsx, FinlyApp/src/components/TransactionGroup.tsx, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/calendars/CalendarModalPickers.tsx, FinlyApp/src/components/categoryList/CategoryListRow.tsx, FinlyApp/src/components/categoryList/CategoryTagChips.tsx, FinlyApp/src/components/categoryTransfer/BulkCategoryDecisionList.tsx, FinlyApp/src/components/categoryTransfer/BulkCategoryPickerView.tsx, FinlyApp/src/components/categoryTransfer/CategoryTransferBody.tsx, FinlyApp/src/components/form/AmountSignButton.tsx, FinlyApp/src/components/photos/PhotoSourceModal.tsx, FinlyApp/src/components/photos/PhotoThumbnailGrid.tsx, FinlyApp/src/components/recurring/RecurringRowInfo.tsx, FinlyApp/src/components/recurring/RecurringRowSide.tsx, FinlyApp/src/components/transactionList/TransactionDateHeader.tsx, FinlyApp/src/components/transactionList/TransactionRow.tsx, FinlyApp/src/components/transactionList/formatTransactionDateHeader.ts, FinlyApp/src/hooks/useAmountInput.ts, FinlyApp/src/hooks/useBulkCategoryTransfer.ts, FinlyApp/src/hooks/useCalendarModalState.ts, FinlyApp/src/hooks/useCalendarPicker.ts, FinlyApp/src/hooks/usePhotoSection.ts
- Split CalendarPicker (197 lines) into useCalendarPicker (display text, range lines, forward/jump flags, period navigation) and CalendarModal (184 lines) into useCalendarModalState (temp date/range, reset-on-open, info lines, OK/cancel) + CalendarModalPickers (per-period picker switch).
- Split PhotoSection (193 lines) into usePhotoSection (source/delete modal state, confirm/cancel), PhotoThumbnailGrid and PhotoSourceModal.
- Split AmountInput (176 lines) into useAmountInput (focus, display/error/sign derivation, blur zero normalization) and AmountSignButton.
- Split CategoryTransferModal (196 lines) and BulkCategoryTransferModal (183 lines) into categoryTransfer CategoryTransferBody, BulkCategoryDecisionList, BulkCategoryPickerView + useBulkCategoryTransfer (picker state, decision labels, resolve check); keep CategoryTransferBody named re-export.
- Split TransactionGroup (176 lines) into transactionList TransactionRow, TransactionDateHeader and formatTransactionDateHeader behind the re-export facade; split RecurringRow (199 lines) into RecurringRowInfo/RecurringRowSide and CategoryList (167 lines) into CategoryListRow/CategoryTagChips.
- No behaviour or visual change: all suites pass unchanged (232 files / 1878 tests); update spec/constitution/2-tech-stack.md components/hooks tree, spec/constitution/3-roadmap.md entry and changelog.
- Verified on Galaxy S24 Ultra: fast Gradle APK installed; flow-smoke, flow-004-add-transaction, flow-007-amount-calculator, flow-008-categories, flow-015-all-transactions, flow-016-transaction-details, flow-021-category-filter, flow-022-total-account, flow-023-photo-attachment, flow-028-recurring, flow-032-language-relabel, flow-034-period-arrows and flow-035-huge-amount pass; Categories bulk move picker + single-category move modal checked; logcat clean.

[2026-12-30] feat | FinlyApp/package-lock.json, FinlyApp/package.json, FinlyApp/src/constants/backup.ts, FinlyApp/src/constants/limits.ts, FinlyApp/src/database/backupBuild.ts, FinlyApp/src/database/backupFormat.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/backupValidate.ts, FinlyApp/src/hooks/useDataScreenActions.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/utils/backupIO.ts, FinlyApp/src/utils/backupIO.web.ts, FinlyApp/src/utils/backupValidation.ts, FinlyApp/src/utils/errors.ts, FinlyApp/src/utils/photoData.ts, FinlyApp/src/utils/photoUri.ts, FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/database/backupCleanup.test.ts, FinlyApp/tests/database/transactionConcurrency.test.ts, FinlyApp/tests/hooks/usePhotos.test.tsx, FinlyApp/tests/screens/DataScreen.test.tsx, FinlyApp/tests/utils/backupIO.test.ts, FinlyApp/tests/utils/backupIO.web.test.ts, FinlyApp/tests/utils/errors.test.ts, FinlyApp/tests/utils/photoUri.test.ts, FinlyApp/tests/utils/photoUtils.test.ts, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, spec/features/023-photo-attachment/1-spec.md, spec/features/025-data-backup/1-spec.md, FinlyApp/src/database/backupPhotos.ts, FinlyApp/src/utils/byteSize.ts, FinlyApp/src/utils/photoSave.ts, FinlyApp/src/utils/photoStorage.ts, FinlyApp/tests/database/backupPhotos.test.ts, FinlyApp/tests/utils/byteSize.test.ts, FinlyApp/tests/utils/photoSave.test.ts, FinlyApp/tests/utils/photoStorage.test.ts, spec/features/029-portable-photo-backups/1-spec.md, spec/features/029-portable-photo-backups/2-plan.md, spec/features/029-portable-photo-backups/3-tasks.md
- Added expo-image-manipulator photo pipeline (utils/photoSave.ts): picked/taken photos are re-encoded as JPEG at quality 0.7 and downscaled to 1600 px on the longest side (no upscale) on native and web; native stores photos/photo_<timestamp>_<counter>.jpg and deletes the cache copy, web returns a JPEG data URI; usePhotos now uses it.
- Added photo storage/byte helpers (utils/photoStorage.ts, utils/byteSize.ts, photoUri/photoData helpers), MAX_PHOTO_DIMENSION=1600 and MAX_BACKUP_BYTES raised to 100 MB.
- Backup format 2 embeds data.photos (app photo name -> base64 JPEG data URI), accepts format-1 imports, validates photo payloads/transaction photo arrays and enforces the size cap in UTF-8 bytes.
- Export embeds every stored app photo file (document root + photos/), estimates size before reading bytes, throws BackupTooLargeError over the cap, and backupIO removes its temporary export file when sharing is unavailable.
- Added database/backupPhotos.ts import handling: writes embedded photos locally, rewrites transaction photo URIs, reuses existing files for format-1 backups, counts missing photos, restores overwritten/created files on failure and cleans unused old files after commit; DataScreen shows export-too-large, import-too-large and missing-photo alerts; 5 new keys in 9 language packs.
- Tests added/updated for byteSize, photoStorage, photoSave, backup format/photos/service, usePhotos, backupIO and DataScreen; baseline 236 files / 1927 tests green.
- Verified on web (JPEG 1600x1200 downscale, format-2 export/import, format-1 missing-photo alert) and Galaxy S24 Ultra (embedded format-2 import/export roundtrip after uninstall/reinstall, native gallery pick saved as 738x1600 JPEG, real format-1 backup warned 1 missing photo, regression flows pass, logcat clean).

[2026-12-30] feat | FinlyApp/src/constants/layout.ts, FinlyApp/src/constants/limits.ts, FinlyApp/src/constants/routes.ts, FinlyApp/src/constants/themes.ts, FinlyApp/src/constants/uiTokens.ts, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/index.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/navigation/CustomDrawerContent.tsx, FinlyApp/src/navigation/HomeStack.tsx, FinlyApp/src/navigation/drawerNavigation.ts, FinlyApp/src/utils/byteSize.ts, FinlyApp/src/utils/errors.ts, FinlyApp/tests/component/helpers/configStub.ts, FinlyApp/tests/navigation/drawerNavigation.test.ts, FinlyApp/tests/utils/byteSize.test.ts, FinlyApp/tests/utils/errors.test.ts, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/ProgressBar.tsx, FinlyApp/src/components/photos/MissingPhotosBanner.tsx, FinlyApp/src/components/photos/PhotoCategoryHeader.tsx, FinlyApp/src/components/photos/PhotoCategorySection.tsx, FinlyApp/src/components/photos/PhotoCell.tsx, FinlyApp/src/components/photos/PhotoSummaryCard.tsx, FinlyApp/src/components/photos/PhotoTransactionCard.tsx, FinlyApp/src/components/photos/PhotosEmptyState.tsx, FinlyApp/src/components/photos/PhotosHeader.tsx, FinlyApp/src/components/photos/PhotosScreenModals.tsx, FinlyApp/src/hooks/useFormatBytes.ts, FinlyApp/src/hooks/usePhotoDeleteFlow.ts, FinlyApp/src/hooks/usePhotoLibrary.ts, FinlyApp/src/hooks/usePhotoScreenInteractions.ts, FinlyApp/src/screens/PhotosScreen.tsx, FinlyApp/src/utils/formatBytes.ts, FinlyApp/src/utils/photoLibrary.ts, FinlyApp/src/utils/photoLibraryBuild.ts, FinlyApp/src/utils/photoLibraryView.ts, FinlyApp/src/utils/photoQueries.ts, FinlyApp/src/utils/photoSummary.ts, FinlyApp/tests/component/PhotoSummaryCard.test.tsx, FinlyApp/tests/database/transactionPhotos.test.ts, FinlyApp/tests/hooks/usePhotoDeleteFlow.test.tsx, FinlyApp/tests/hooks/usePhotoLibrary.test.tsx, FinlyApp/tests/screens/PhotosScreen.test.tsx, FinlyApp/tests/utils/formatBytes.test.ts, FinlyApp/tests/utils/photoLibrary.test.ts, spec/features/030-photos-library/1-spec.md, spec/features/030-photos-library/2-plan.md, spec/features/030-photos-library/3-tasks.md
- Added the Photos drawer screen grouped by category then transaction: summary card (count/size, backup estimate bar against 100 MB with 1% sliver and 80% amber / 95% red thresholds, unlinked file size), missing-photos banner with filter and Remove missing, photo cells with per-photo sizes/missing placeholders/selection state, viewer, category/transaction navigation, pinned select-all row and selection action bar, empty/no-results/error states.
- Added photo-library logic: pure build/query/view/summary utils (accent-insensitive multi-term search, visible/missing URI derivation, distinct totals, backup estimate), formatBytes/useFormatBytes, byteSize snapshot base estimate, warning palette token, photo thresholds/tokens/metrics and 21 i18n keys across all 9 language packs.
- Added repository support: transactionRepo.listWithPhotos and removePhotoUris (one transaction removes URIs from every referencing transaction, file cleanup only after commit when enabled, missing removal skips files), getBackupBaseBytes from buildBackup without copying payloads; new Photos route/drawer entry/screen registration and error prefixes.
- Added tests for formatBytes, byteSize snapshot estimate, photoLibrary build/queries/view/summary, transaction photo repository, usePhotoLibrary, usePhotoDeleteFlow, PhotoSummaryCard and PhotosScreen (243 files / 1969 tests), and updated drawer navigation coverage.
- Verified on web (summary/grouping/search/viewer/select-all delete/category nav) and Galaxy S24 Ultra (embedded+orphan fixture summary/unlinked, viewer, select-all delete removes photo from export while orphan remains, real format-1 missing banner/filter/remove missing, regression flows pass, logcat clean); updated spec/features/030-photos-library, spec/constitution/2-tech-stack.md and roadmap.

[2026-12-30] feat | FinlyApp/package-lock.json, FinlyApp/package.json, FinlyApp/src/database/maintenance.ts, FinlyApp/src/database/photoCleanup.ts, FinlyApp/src/database/repositories/accountRepo.ts, FinlyApp/src/database/repositories/categoryRepo.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/hooks/usePhotos.ts, FinlyApp/src/utils/photoSave.ts, FinlyApp/src/utils/photoStorage.ts, FinlyApp/src/utils/photoUri.ts, FinlyApp/tests/database/backup.test.ts, FinlyApp/tests/database/categoryTotals.test.ts, FinlyApp/tests/database/categoryWrites.test.ts, FinlyApp/tests/database/largeIdLists.test.ts, FinlyApp/tests/database/maintenance.test.ts, FinlyApp/tests/database/photoCleanup.test.ts, FinlyApp/tests/database/recurringRepo.test.ts, FinlyApp/tests/database/recurringService.lifecycle.test.ts, FinlyApp/tests/database/recurringService.preview.test.ts, FinlyApp/tests/database/recurringService.test.ts, FinlyApp/tests/database/selfHeal.test.ts, FinlyApp/tests/database/sqliteContract.test.ts, FinlyApp/tests/database/transactionConcurrency.test.ts, FinlyApp/tests/database/transactionCreatedAt.test.ts, FinlyApp/tests/database/transactionDateRange.test.ts, FinlyApp/tests/database/transactionPaging.test.ts, FinlyApp/tests/database/transactionPhotos.test.ts, FinlyApp/tests/database/transactionWrites.test.ts, FinlyApp/tests/hooks/usePhotos.test.tsx, FinlyApp/tests/utils/photoLibrary.test.ts, FinlyApp/tests/utils/photoSave.test.ts, FinlyApp/tests/utils/photoStorage.test.ts, FinlyApp/tests/utils/photoUri.test.ts, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, spec/features/023-photo-attachment/1-spec.md, spec/features/029-portable-photo-backups/1-spec.md, spec/features/031-content-addressed-photos/1-spec.md, spec/features/031-content-addressed-photos/2-plan.md, spec/features/031-content-addressed-photos/3-tasks.md
- Added content-addressed photo storage: native saves hash the stored JPEG base64 with expo-crypto SHA-256 into photos/photo_<64hex>.jpg, reuse an existing identical file with created=false and always delete the cache copy; web keeps the inline JPEG data URI with created=false; legacy photo_<timestamp>_<counter> names stay valid.
- Draft photo lifecycle in usePhotos now tracks only created files, dedupes identical URIs, deletes unsaved created files on remove/unmount and never deletes reused or shared existing files.
- Added transactional reference-aware cleanup: photoCleanup exposes photoUrisFromRows and releasedPhotoUris; transaction, category, account and Photos update/delete paths collect candidates before mutation, scan remaining references inside the transaction and delete files only after commit, so rollback deletes nothing and shared photos survive until their last reference is removed.
- Wipes (delete all data and factory reset) collect every stored app photo file including orphans and legacy root files and delete them only after the wipe commits.
- Backups keep format 2 data.photos with one entry per file name, export shared files once and accept both naming formats; Photos library counts a shared content-addressed file once.
- Updated and added tests across photoSave, photoStorage, photoUri, photoCleanup, usePhotos, transaction/category/account repositories, maintenance, backups and photoLibrary; baseline 243 files / 1986 tests green.
- Verified on web (duplicate draft photo, shared photo across two transactions, edit removal keeps the other owner) and Galaxy S24 Ultra (two transactions share one photo_<hash>.jpg, export embeds one entry matching SHA-256 of base64, removing one keeps the file, removing the last deletes it, legacy timestamp + orphan fixture imports/exports and wipe clears stored photos, logcat clean).
- Updated spec/features/031-content-addressed-photos, 029/023 specs, tech-stack and roadmap; added expo-crypto dependency.

[2026-12-30] feat | FinlyApp/src/components/photos/PhotoCategorySection.tsx, FinlyApp/src/components/photos/PhotoCell.tsx, FinlyApp/src/components/photos/PhotoTransactionCard.tsx, FinlyApp/src/components/photos/PhotosHeader.tsx, FinlyApp/src/components/photos/PhotosScreenModals.tsx, FinlyApp/src/constants/layout.ts, FinlyApp/src/constants/uiTokens.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/database/backupService.ts, FinlyApp/src/database/index.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/hooks/usePhotoDeleteFlow.ts, FinlyApp/src/hooks/usePhotoScreenInteractions.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/screens/PhotosScreen.tsx, FinlyApp/src/utils/errors.ts, FinlyApp/src/utils/photoLibrary.ts, FinlyApp/src/utils/photoLibraryBuild.ts, FinlyApp/src/utils/photoLibraryView.ts, FinlyApp/src/utils/photoQueries.ts, FinlyApp/src/utils/photoSave.ts, FinlyApp/src/utils/photoStorage.ts, FinlyApp/tests/component/PhotoSection.test.tsx, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/database/backupCleanup.test.ts, FinlyApp/tests/database/transactionPhotos.test.ts, FinlyApp/tests/hooks/usePhotoDeleteFlow.test.tsx, FinlyApp/tests/hooks/usePhotoLibrary.test.tsx, FinlyApp/tests/screens/PhotosScreen.test.tsx, FinlyApp/tests/utils/errors.test.ts, FinlyApp/tests/utils/photoLibrary.test.ts, FinlyApp/tests/utils/photoStorage.test.ts, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/photos/MissingPhotosActions.tsx, FinlyApp/src/components/photos/MissingPhotosCard.tsx, FinlyApp/src/components/photos/PhotoCellThumbnail.tsx, FinlyApp/src/components/photos/PhotoOwnerRow.tsx, FinlyApp/src/components/photos/PhotoOwnersSheet.tsx, FinlyApp/src/components/photos/PhotoSharedCaption.tsx, FinlyApp/src/database/photoDedupe.ts, FinlyApp/src/utils/photoDeleteTargets.ts, FinlyApp/src/utils/photoHash.ts, FinlyApp/src/utils/photoItemMeta.ts, FinlyApp/src/utils/photoMerge.ts, FinlyApp/tests/database/photoDedupe.test.ts, FinlyApp/tests/utils/photoDeleteTargets.test.ts, FinlyApp/tests/utils/photoItemMeta.test.ts, FinlyApp/tests/utils/photoMerge.test.ts, spec/features/032-photo-sharing/1-spec.md, spec/features/032-photo-sharing/2-plan.md, spec/features/032-photo-sharing/3-tasks.md
- Added photo owners to the library (PhotoOwner with category + transaction, sharedWith on entries); visiblePhotoRefs/photoRefKey select transactionId:uri independently and photoItemMeta builds the shared caption.
- Photos UI: shared count badge on the tile, wrap-safe 3-line tappable "Also in ..." caption, Used in owners sheet highlighting the current transaction and opening TransactionDetails, and a MissingPhotosCard/MissingPhotosActions warning card with explanation and centred wrapping filter/remove buttons.
- Per-reference deletion: transactionRepo.removePhotoRefs removes only the selected transaction occurrences in one transaction and deletes files only after commit when no reference remains; usePhotoDeleteFlow uses it for selections while missing cleanup stays URI-level; form and bulk delete copy updated across all 9 language packs.
- Automatic legacy duplicate cleanup: photoMerge groups stored files by size, hashes same-size candidates with SHA-256 and maps canonical + legacy-root URIs to photos/photo_<hash>.jpg; photoDedupe.autoMergeDuplicatePhotos repoints every transaction via transactionRepo.replacePhotoUris (deduping, preserving updated_at) and deletes old copies after commit; runs once after initial load and after backup import, web no-op.
- Added photoHash, photoMerge, photoDedupe, photoItemMeta, photoDeleteTargets and legacyPhotoUri support; new i18n keys photos_also_in, photos_also_in_count, photos_used_in, photos_missing_message and reference-aware delete strings.
- Updated and added tests across photoLibrary, photoStorage, photoMerge, photoDedupe, photoItemMeta, photoDeleteTargets, transactionPhotos, backupCleanup, AppContext, usePhotoDeleteFlow, PhotosScreen and PhotoSection; baseline 247 files / 2015 tests green.
- Verified on web at 375 px (shared badge/captions, Used in sheet navigation, per-ref delete keeping the other owner, last delete clearing the library, missing card filter/remove) and Galaxy S24 Ultra (shared photo_<sha256>.jpg exported once with matching hash, delete one keeps file/other photo, delete last removes file, legacy duplicate backup import auto-merged both names into canonical with both transactions repointed, missing card filter/remove, regression flows pass, logcat clean).
- Updated spec/features/032-photo-sharing, tech-stack and roadmap.

[2026-12-30] feat | FinlyApp/src/components/CategoryGrid.tsx, FinlyApp/src/components/CategoryTile.tsx, FinlyApp/src/components/ListItemRow.tsx, FinlyApp/src/components/SelectAllRow.tsx, FinlyApp/src/components/SelectionCheckbox.tsx, FinlyApp/src/components/accounts/AccountListRow.tsx, FinlyApp/src/components/categoryFilter/CategoryFilterSections.tsx, FinlyApp/src/components/componentStyles.ts, FinlyApp/src/components/photos/PhotoCellThumbnail.tsx, FinlyApp/src/components/recurring/RecurringRowInfo.tsx, FinlyApp/src/components/transactionList/TransactionRow.tsx, FinlyApp/src/constants/layout.ts, FinlyApp/src/constants/typography.ts, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/utils/textScale.ts, FinlyApp/tests/component/CategoryFilterModal.test.tsx, FinlyApp/tests/component/CategoryGrid.test.tsx, FinlyApp/tests/component/CategoryTile.test.tsx, FinlyApp/tests/component/ListItemRow.test.tsx, FinlyApp/tests/component/SelectAllRow.test.tsx, FinlyApp/tests/component/SelectionCheckbox.test.tsx, FinlyApp/tests/screens/AccountsScreen.test.tsx, FinlyApp/tests/screens/CommentsScreen.test.tsx, FinlyApp/tests/screens/RecurringScreen.test.tsx, FinlyApp/tests/screens/TagsScreen.test.tsx, FinlyApp/tests/utils/textScale.test.ts, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, FinlyApp/src/components/SelectionChip.tsx, FinlyApp/src/hooks/useStackedLayout.ts, FinlyApp/tests/component/SelectableRowRoles.test.tsx, FinlyApp/tests/component/SelectionChip.test.tsx, FinlyApp/tests/hooks/useStackedLayout.test.tsx, spec/features/033-selection-search-ux/1-spec.md, spec/features/033-selection-search-ux/2-plan.md, spec/features/033-selection-search-ux/3-tasks.md
- Added effective text-scale helpers (TEXT_SIZE_SCALE, STACKED_LAYOUT_FONT_SCALE 1.5, effectiveTextScale/isStackedTextScale/usesStackedLayout) and useStackedLayout hook.
- SelectAllRow now stacks its label (two-line cap) above the count above effective scale 1.5 and stays inline otherwise, preserving disabled state and checkbox accessibility; verified on phone with Large app text and OS font scale 1.4.
- Added SelectionChip component and shared chip/corner tokens (SELECTION_CHIP_SIZE/RADIUS/BORDER_WIDTH, TILE_CORNER_INSET); SelectionCheckbox accepts a chip glyph size; PhotoCellThumbnail reuses SelectionChip and emits aria-checked.
- Multi-select CategoryTile/CategoryGrid/CategoryFilterSections now show a corner checkbox chip on every tile and primary border/stronger tint when selected instead of the icon check circle; single-select category pickers unchanged.
- ListItemRow supports checkbox role with checked state/aria-checked; select-mode TransactionRow, AccountListRow (Total stays a button), Comments, Tags and RecurringRowInfo use checkbox semantics while keeping entity labels.
- Updated and added tests: textScale, useStackedLayout, SelectAllRow, SelectionChip, SelectionCheckbox, ListItemRow, SelectableRowRoles, CategoryTile, CategoryGrid, CategoryFilterModal, Accounts/Comments/Tags/Recurring screen assertions; baseline 250 files / 2032 tests green.
- Verified on web 375 px (category chips/primary border/aria-checked, select-all + search pruning, Comments checkbox roles, Photos aria-checked/chips) and Galaxy S24 Ultra (all selectable surfaces show Select all + counts, checkbox classes/checked states, stacked select-all row at Large text + OS font scale 1.4, regression flows pass, logcat clean).
- Updated spec/features/033-selection-search-ux, tech-stack and roadmap.

[2026-12-30] fix | FinlyApp/package.json, FinlyApp/package-lock.json
- Bump react-native-reanimated 4.5.1 -> 4.5.5, which includes upstream PR #9527 (backported as #9987) fixing settled animated values reverting to stale state after app pause/re-animation; this caused the Android drawer to stay visually stuck open after importing data or background/resume. Keep react-native-worklets on 0.10.1 and list react-native-reanimated in expo.install.exclude because Expo SDK 57 still pins 4.5.1.
- Verified on the Galaxy S24 Ultra (local debug-signed release APK): imported the 98-transaction/19-tag backup, edge-swiped the drawer from Data and navigated Home (drawer closed), backgrounded and resumed with the drawer open (Close drawer stayed functional), and tapping outside closed it; data intact and logcat clean. npm run test:all green (250 files / 2032 tests).

[2026-12-30] refactor | FinlyApp/src/constants/routes.ts, FinlyApp/src/navigation/, FinlyApp/src/components/, FinlyApp/src/screens/, FinlyApp/src/hooks/, FinlyApp/src/context/, FinlyApp/src/database/configDefaults.ts, FinlyApp/src/utils/textScale.ts, FinlyApp/tests/tooling/
- Added typed ROUTES map and replaced runtime route literals in navigation, screens and hooks; added DRAWER_ROOT_SCREEN for the drawer route.
- Reused existing tokens/helpers: BADGE_KINDS for badge shapes, formatDayShort for dated rows, isTotalAccount/TOTAL_ACCOUNT_FLAGS in config cleanup, one category-config key map, and Language-keyed Regional flag maps.
- Replaced raw font, badge, radio, radius, timing, typography-fit and scrollbar literals with tokens/constants; moved inline font weights to FONT_WEIGHTS and negative spacing literals to -SPACING.
- Extended tooling guards for raw fontSize/typography props, roundedRadius/size props, negative spacing and magic strings; npm run test:all green (251 files / 2038 tests); web smoke at 375px passed across drawer routes, Settings Appearance/Regional, transaction details/modify/add and recurring form.

[2026-12-30] refactor | FinlyApp/src/hooks/useTransactionForm.ts, FinlyApp/src/hooks/useTransactionFormDirty.ts, FinlyApp/src/hooks/useTransactionFormSubmit.ts, FinlyApp/src/hooks/useTransactionFormController.ts, FinlyApp/src/hooks/useTransactionFormStatus.ts, FinlyApp/src/components/TransactionForm.tsx, FinlyApp/src/components/RepeatSection.tsx, FinlyApp/tests/component/RepeatSection.test.tsx, FinlyApp/tests/component/recurringSummary.test.tsx
- Split transaction form orchestration into useTransactionFormDirty (baseline, dirty/canSubmit, rule state) and useTransactionFormSubmit (submitting guard, save, photo finalize, navigation) while keeping the flat useTransactionForm API.
- Added useTransactionFormController to compose form state with useTransactionFormStatus; grouped status input into config/initial/draft and made TransactionForm consume status from the controller.
- Grouped RepeatSection props into draft and rule groups and updated the RepeatSection and recurring summary test helpers.
- Verified test:all (251 files / 2038 tests), web 375px Add/Modify transaction and recurring form/summary, and rebuilt the release APK for Galaxy S24 Ultra smoke (Add/Modify transaction, CreateRecurring form/summary); logcat clean.

[2026-12-31] fix | FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/tests/i18n/recurrencePlurals.test.ts, FinlyApp/tests/i18n/render.test.ts, FinlyApp/tests/utils/recurrenceInfo.test.ts
- Fixed recurring singular/plural copy across all 9 languages: Spanish/Catalan/Galician/Basque creation and skip verbs, Basque backfill agreement, and skip-warning verbs, pronouns and objects; these now render correctly for 1 vs 2 occurrences, e.g. Spanish "Se creará 1 transacción".
- Made recurring_skip_warning_title and recurring_skip_warning_confirm count-aware in every language and updated ModifyRecurringScreen to pass skipWarning.count.
- Added table-driven tests/i18n/recurrencePlurals.test.ts covering singular/plural copy for all 9 languages, updated the i18n render test regex for typed function returns, and added a Spanish singular recurrenceInfo test; npm run test:all green (252 files / 2049 tests).
- Verified in Spanish on web at 375px ("Se creará 1 transacción") and rebuilt the release APK for Galaxy S24 Ultra showing the singular copy; logcat clean.

[2026-12-31] refactor | FinlyApp/src/components/flags/FlagGlyphs.tsx, FinlyApp/src/components/flags/LanguageFlag.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/src/hooks/useModifyAccountForm.ts, FinlyApp/src/hooks/useAccountDeleteFlow.ts, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/tests/component/LanguageFlag.test.tsx, FinlyApp/tests/hooks/useAccountDeleteFlow.test.tsx
- Extract RegionalScreen flag glyphs and LanguageFlag dispatcher into components/flags; typed language maps, preserved native emoji vs SVG behavior and forwarded SVG size on web.
- Extract ModifyAccount form state, prefill, validation, save and delete/config cleanup into useModifyAccountForm and useAccountDeleteFlow; ModifyAccountScreen now composes the hooks and renders AccountForm/delete modal.
- Add LanguageFlag component tests (web/native paths, size) and useAccountDeleteFlow hook tests (delete cleanup, refresh, last-account state); npm run test:all green (254 files / 2055 tests).
- Verified web 375px Settings Regional flags/language picker and Accounts ModifyAccount dirty/save/delete-disabled behavior; rebuilt release APK for Galaxy S24 Ultra and smoke-tested Regional + ModifyAccount; logcat clean.

[2026-12-31] refactor | FinlyApp/src/hooks/useModifyRecurringScreen.ts, FinlyApp/src/hooks/useHomeTagBreakdowns.ts, FinlyApp/src/hooks/dataScreenAction.ts, FinlyApp/src/hooks/useBackupExport.ts, FinlyApp/src/hooks/useBackupImport.ts, FinlyApp/src/hooks/useDataResets.ts, FinlyApp/src/hooks/useDataScreenActions.ts, FinlyApp/src/components/transactionForm/RecurringTransactionNotice.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx
- Extract ModifyRecurringScreen rule loading, scope/past state, skip-warning promise flow, delete and save-rule persistence into useModifyRecurringScreen; screen now renders TransactionForm and modals from the hook.
- Extract Home tag-breakdown query/effect into useHomeTagBreakdowns; HomeScreen now consumes the hook with the same period/account/tag/version dependencies.
- Split useDataScreenActions into dataScreenAction tokens plus useBackupExport, useBackupImport and useDataResets; parent hook keeps the shared pendingAction busy lock and DataScreen API unchanged.
- Extract recurring transaction notice JSX/styles into components/transactionForm/RecurringTransactionNotice; ModifyTransactionScreen keeps the same topNotice behavior.
- Verified test:all (254 files / 2055 tests), web 375px tag/Data dialogs/ModifyTransaction smoke, and rebuilt release APK for Galaxy S24 Ultra smoke (tag filter, Data delete dialog, ModifyTransaction); logcat clean.

[2026-12-31] refactor | FinlyApp/src/components/ScreenLoading.tsx, FinlyApp/src/components/SelectableListAllRow.tsx, FinlyApp/src/components/DatedListRow.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/ModifyAccountScreen.tsx, FinlyApp/src/screens/ModifyRecurringScreen.tsx, FinlyApp/src/screens/ModifyTransactionScreen.tsx, FinlyApp/src/screens/PhotosScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/TransactionDetailsScreen.tsx, FinlyApp/tests/component/ScreenLoading.test.tsx, FinlyApp/tests/component/SelectableListAllRow.test.tsx, FinlyApp/tests/component/DatedListRow.test.tsx
- Add shared ScreenLoading component and replace duplicated full-screen loading blocks across 9 screens while preserving testIDs and layout.
- Add SelectableListAllRow wrapper for the repeated SelectAllRow conditional/label wiring across Accounts, Categories, Comments, Tags, Recurring, Photos and TransactionListBody; Photos keeps its custom labels.
- Add DatedListRow and use it in TagsScreen and CommentsScreen for the shared title/subtitle/date row, checkbox/chevron and accessibility behavior.
- Add component tests for ScreenLoading, SelectableListAllRow and DatedListRow; verify test:all (257 files / 2061 tests), web smoke, and rebuilt release APK on Galaxy S24 Ultra (Tags/Comments rows, select-all toggling); logcat clean.

[2026-12-31] refactor | FinlyApp/src/database/repositories/transactionRepo.photos.ts, FinlyApp/src/database/repositories/transactionRepo.counts.ts, FinlyApp/src/database/repositories/transactionRepo.writes.ts, FinlyApp/src/database/repositories/transactionRepo.stats.ts, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/src/database/repositories/transactionRepo.ts
- Extract photo-reference maintenance (removePhotoUris/removePhotoRefs/replacePhotoUris) from transactionRepo.writes.ts into transactionRepo.photos.ts and spread transactionPhotoWrites into transactionRepo; transaction lifecycle photo cleanup stays in writes.
- Extract count/usage queries (countByCategoryIds, countByCategoryIdsMap, countByAccountIdsMap, countByTagIdsMap, getCategoryUsageCounts) from transactionRepo.stats.ts into transactionRepo.counts.ts and spread transactionCountReads into transactionRepo.reads.
- Preserve all SQL, batching, updated_at and release-after-commit semantics; public transactionRepository API unchanged.
- Verified test:all (257 files / 2061 tests), web smoke (Photos and AllTransactions), and rebuilt release APK for Galaxy S24 Ultra smoke (Photos and AllTransactions screens); logcat clean.

[2026-12-31] refactor | FinlyApp/src/screens/HomeScreen.tsx
- Replace Home's custom load-error block and local error/retry styles with the shared LoadErrorState component; retry still calls retryInitialLoad inside ScreenShell.
- Remove now-unused View/Text, useFontSize, FONT_SIZES, FONT_WEIGHTS and BUTTON_BORDER_RADIUS references from HomeScreen; no i18n or behavior changes to the normal Home flow.
- Verified test:all (257 files / 2061 tests), web 375px Home smoke with no console errors, and rebuilt release APK on the Galaxy S24 Ultra (Home renders with data intact; logcat clean).

[2026-12-31] refactor | FinlyApp/src/components/modal/ModalFooterLayouts.tsx, FinlyApp/src/components/ModalFooter.tsx, FinlyApp/src/components/CalculatorModal.tsx, FinlyApp/src/components/CalendarModal.tsx, FinlyApp/src/components/tags/TagCreateModal.tsx, FinlyApp/src/components/CategoryTransferModal.tsx, FinlyApp/src/components/categoryTransfer/BulkCategoryDecisionList.tsx, FinlyApp/src/components/categoryTransfer/BulkCategoryPickerView.tsx, FinlyApp/tests/component/ModalFooter.test.tsx
- Deduplicate ModalFooter layouts through shared confirm/cancel button helpers and a shared container style helper; all four layouts keep the same markup, styles, accessibility labels and callbacks.
- Replace raw footer defaults and call-site metrics with existing tokens (SPACING.md/mdMid/lg, FONT_SIZES.body/title, MIN_TOUCH_TARGET) with identical values; add layout/state tests for row, single, stacked, loading/disabled and container styling.
- Verified test:all (257 files / 2066 tests), web 375px calculator and calendar modal smoke with no console errors, and rebuilt release APK on the Galaxy S24 Ultra (calculator and calendar modals open; logcat clean).

[2026-12-31] refactor | FinlyApp/src/context/AppContext.tsx, FinlyApp/src/context/useAppLifecycle.ts, FinlyApp/src/context/useAppReset.ts, spec/constitution/2-tech-stack.md
- Extract AppProvider transactionsVersion, dataRefreshing, refresh, recurring materialization and post-load duplicate-photo cleanup into useAppLifecycle; keep the useApp() context contract unchanged.
- Extract resetAll reload/filter/version sequencing and error handling into useAppReset; AppContext now composes hooks as a thin provider and re-exports ResetAllOptions.
- Update the context tree in spec/constitution/2-tech-stack.md; verify test:all (257 files / 2066 tests), web 375px Home/Recurring smoke with no console errors, and rebuilt release APK on the Galaxy S24 Ultra (Home and Recurring load; logcat clean).

[2026-12-31] fix | FinlyApp/src/hooks/useTransactionPage.ts, FinlyApp/src/hooks/useNameDuplicateCheck.ts, FinlyApp/src/hooks/useTagSection.ts, FinlyApp/src/hooks/useCommentSuggestions.ts, FinlyApp/src/hooks/useCategoryDeleteFlow.ts, FinlyApp/tests/hooks/useTransactionPage.test.tsx, FinlyApp/tests/hooks/useNameDuplicateCheck.test.tsx, FinlyApp/tests/hooks/useTagSection.test.tsx, FinlyApp/tests/component/CommentInput.test.tsx, FinlyApp/tests/screens/ModifyCategoryScreen.test.tsx
- Fix All Transactions staying empty after adding the first transaction: useTransactionPage now skips only the initial mount focus and reloads on later focus events even with zero rows.
- Fix duplicate-name check race by invalidating in-flight checks on every name change; block double-tap tag creation with an in-flight guard and synchronous duplicate check, and invalidate stale comment-suggestion searches on input changes.
- Replace category-delete transaction listing with countByCategoryIdsMap; add regression tests for focus refresh, stale duplicate check, tag creation guard, stale comment suggestions and updated category-delete mocks.
- Verified test:all (258 files / 2072 tests), web 375px All Transactions/Add transaction smoke with no console errors, and rebuilt release APK on the Galaxy S24 Ultra (Home and All Transactions load; logcat clean).

[2026-12-31] fix | FinlyApp/src/utils/currencyFormat.ts, FinlyApp/src/hooks/useBackupImport.ts, FinlyApp/src/hooks/useTransactionFields.ts, FinlyApp/src/utils/photoLibraryBuild.ts, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/tests/utils/currencyFormat.test.ts, FinlyApp/tests/screens/DataScreen.test.tsx, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/utils/photoLibrary.test.ts, FinlyApp/tests/screens/PersonalizationScreen.test.tsx
- Normalize amounts before deriving currency signs so tiny negative floating-point sums render as 0,00 instead of -0,00 in both formatCurrency and formatSignedCurrency.
- Catch up imported recurring rules immediately after a successful backup import by calling materializeDueRecurring (best-effort, logged) before resetAll; add import catch-up and failure tests.
- Sort zero-usage transaction category chips, photo category groups and personalization account options by localized display names; add localized ordering tests.
- Verified test:all (258 files / 2078 tests), web 375px Home/Data smoke with no console errors, and rebuilt release APK on the Galaxy S24 Ultra (Home and Data load; logcat clean).

[2027-01-01] refactor | FinlyApp/src/screens/TransactionsScreen.tsx, FinlyApp/src/hooks/useTransactionsScreen.tsx, FinlyApp/src/components/transactions/TransactionCategoryHeader.tsx, FinlyApp/src/components/transactions/TransactionsControls.tsx, FinlyApp/src/utils/transactionPeriodLabel.ts, FinlyApp/tests/utils/transactionPeriodLabel.test.ts, FinlyApp/tests/screens/TransactionsScreen.test.tsx, FinlyApp/tests/component/CalendarModal.test.tsx, FinlyApp/tests/component/TransactionGroup.test.tsx
- Decompose TransactionsScreen into useTransactionsScreen (route query, focus load, list/selection wiring, category total, period label, balance visibility), TransactionCategoryHeader, TransactionsControls and a pure formatTransactionPeriodLabel utility; screen is now a thin composition root.
- Preserve route-param queries, category header/total hide-reveal, period labels, recurring view, sorting, search/select header registration, FAB and delete flow; add header/controls styling and accessibility unchanged.
- Add transactionPeriodLabel unit tests and screen route-param/period-label tests; make CalendarModal and TransactionGroup date assertions timezone/current-year independent.
- Verified test:all (259 files / 2085 tests), web 375px category drill-down Transactions header/period/controls smoke with no console errors, and rebuilt release APK on the Galaxy S24 Ultra (launch/Home smoke; logcat clean).

[2027-01-01] refactor | FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/hooks/useCategoriesScreen.ts, FinlyApp/src/hooks/useTagsScreen.ts, FinlyApp/src/hooks/useCommentsScreen.ts, FinlyApp/src/components/categories/CategoriesHeader.tsx, FinlyApp/src/components/categories/CategoriesGridArea.tsx, FinlyApp/src/components/categories/CategoriesModals.tsx, FinlyApp/src/components/tags/TagRow.tsx, FinlyApp/src/components/comments/CommentRow.tsx
- Decompose CategoriesScreen into useCategoriesScreen (type state, usage/sort/search, selection, bulk delete), CategoriesHeader, CategoriesGridArea and CategoriesModals; screen is now a thin composition root.
- Decompose TagsScreen and CommentsScreen into dedicated screen hooks (usage counts, sort/search, selection, bulk delete, row navigation) plus TagRow and CommentRow presentational row adapters.
- Keep existing markup, styles, test IDs, accessibility labels, queries, modals and navigation unchanged; existing screen suites pass without changes.
- Verified test:all (259 files / 2085 tests), web 375px Categories/Tags/Comments smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra Categories/Tags/Comments smoke (logcat clean).

[2027-01-01] refactor | FinlyApp/src/utils/sortFields.ts, FinlyApp/src/components/SortToggle.tsx, FinlyApp/src/components/settings/OptionalFieldsCard.tsx, FinlyApp/src/components/settings/DefaultAccountRow.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/src/components/transactionDetails/EntityValueBadge.tsx, FinlyApp/src/components/transactionDetails/DetailsPhotoGrid.tsx, FinlyApp/src/components/transactionDetails/TransactionDetailsData.tsx, FinlyApp/src/components/calendars/CalendarPickerButton.tsx, FinlyApp/src/components/calendars/CalendarPickerArrows.tsx, FinlyApp/src/components/CalendarPicker.tsx, FinlyApp/tests/utils/sortFields.test.ts
- Move sort-field factories and SortField type from SortToggle to utils/sortFields and update all eight consumer imports; SortToggle keeps only its component.
- Decompose PersonalizationScreen with OptionalFieldsCard and DefaultAccountRow; keep account option ordering, selected fallbacks, checkbox order and config updates unchanged.
- Decompose TransactionDetailsData into EntityValueBadge and DetailsPhotoGrid, and CalendarPicker into CalendarPickerButton and CalendarPickerArrows; keep styles, accessibility labels, test IDs and query behavior unchanged.
- Add sortFields factory tests; verified test:all (260 files / 2088 tests), web 375px calendar/personalization/transaction-details smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra smoke (calendar modal, details, personalization; logcat clean).

[2027-01-02] refactor | FinlyApp/src/screens/ModifyTagScreen.tsx, FinlyApp/src/screens/ModifyCommentScreen.tsx, FinlyApp/src/hooks/useModifyTagScreen.ts, FinlyApp/src/hooks/useModifyCommentScreen.ts
- Extract useModifyTagScreen and useModifyCommentScreen hooks for form state, validation, dirty tracking, save/delete persistence and deferred refresh.
- Reduce ModifyTagScreen and ModifyCommentScreen to JSX composition while preserving labels, styles, hints, accessibility, modals and navigation behavior.
- Verify existing screen suites pass unchanged (260 files / 2088 tests), web 375px comment-edit smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra modify-tag and modify-comment smoke (logcat clean).

[2027-01-02] refactor | FinlyApp/src/screens/CreateCategoryScreen.tsx, FinlyApp/src/screens/CreateAccountScreen.tsx, FinlyApp/src/hooks/useCreateCategoryForm.ts, FinlyApp/src/hooks/useCreateAccountForm.ts
- Extract useCreateCategoryForm and useCreateAccountForm hooks for form state, duplicate checks, color/icon selection, validation hints, create persistence and deferred refresh.
- Reduce CreateCategoryScreen and CreateAccountScreen to JSX composition while preserving fields, hints, disabled rules, labels and create payloads.
- Verify existing screen suites pass unchanged (260 files / 2088 tests), web 375px create-account/create-category smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra smoke (logcat clean).

[2027-01-02] refactor | FinlyApp/src/screens/HomeScreen.tsx, FinlyApp/src/screens/AllTransactionsScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/hooks/useHomeScreen.ts, FinlyApp/src/hooks/useAllTransactionsScreen.ts, FinlyApp/src/hooks/useAddCategoryScreen.ts
- Extract useHomeScreen for Home state, tag breakdowns, balance visibility, period/account/category handlers and derived totals.
- Extract useAllTransactionsScreen for type/category/calendar state, period dates, filter hook, paginated list wiring, selection and account handlers.
- Extract useAddCategoryScreen for category usage/sorting/search, header search toggle state, limit counter and pending-category selection.
- Reduce HomeScreen, AllTransactionsScreen and AddCategoryScreen to JSX roots; preserve markup, labels, test IDs, navigation params and behavior. Verified test:all (260 files / 2088 tests), web 375px smoke and rebuilt release APK with Galaxy S24 Ultra smoke (logcat clean).

[2027-01-02] refactor | FinlyApp/src/components/settings/OptionalFieldsCard.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx
- Make OptionalFieldsCard config-driven with typed boolean config keys and field descriptors, replacing per-row checked/onToggle boilerplate.
- Compact PersonalizationScreen optional-field sections using field descriptors; keep section order, checkbox order, labels, account/period pickers and config payloads unchanged.
- Verify existing PersonalizationScreen tests pass unchanged (260 files / 2088 tests), web 375px sections/count/toggle smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra Personalization smoke (logcat clean).

[2027-01-02] feat | FinlyApp/src/components/SelectSearchHeader.tsx, FinlyApp/src/components/HeaderSearchButton.tsx, FinlyApp/src/components/SearchBar.tsx, FinlyApp/src/components/ScreenSearchBar.tsx, FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/components/CategoryFilterModal.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/categories/CategoriesHeader.tsx, FinlyApp/src/components/photos/PhotosHeader.tsx, FinlyApp/src/components/tags/TagSectionChips.tsx, FinlyApp/src/hooks/useSearchClear.ts, FinlyApp/src/hooks/useSelectableList.tsx, FinlyApp/src/hooks/useSelectableScreen.tsx, FinlyApp/src/screens/AccountsScreen.tsx, FinlyApp/src/screens/AddCategoryScreen.tsx, FinlyApp/src/screens/CategoriesScreen.tsx, FinlyApp/src/screens/CommentsScreen.tsx, FinlyApp/src/screens/PhotosScreen.tsx, FinlyApp/src/screens/RecurringScreen.tsx, FinlyApp/src/screens/TagsScreen.tsx, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/SearchBar.test.tsx, FinlyApp/tests/component/SelectSearchHeader.test.tsx, FinlyApp/tests/component/HeaderSearchButton.test.tsx, FinlyApp/tests/hooks/useSearchClear.test.ts, FinlyApp/tests/hooks/useSelectableScreen.test.tsx, FinlyApp/tests/screens/AddCategoryScreen.test.tsx
- Search header toggles between search-outline and non-bold close-outline in the search icon color (select close remains close-outline in primary); useSelectableScreen re-registers header on search toggles and HeaderSearchButton matches the same behavior.
- SearchBar inline clear only clears typed text and refocuses the input, hidden while empty; remove onClose plumbing from ScreenSearchBar and all callers; add a11y_clear_search across all 9 language packs.
- Add SelectSearchHeader/HeaderSearchButton/useSearchClear tests and update SearchBar/AddCategory/useSelectableScreen tests; verified test:all (263 files / 2097 tests), web 375px search/clear/select flow smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra header search/select smoke (logcat clean).

[2027-01-02] feat | FinlyApp/src/components/settings/OptionPickerSearchField.tsx, FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/components/ClearButton.tsx, FinlyApp/src/constants/icons.ts, FinlyApp/src/i18n/en.ts, FinlyApp/src/i18n/es.ts, FinlyApp/src/i18n/ca.ts, FinlyApp/src/i18n/gl.ts, FinlyApp/src/i18n/eu.ts, FinlyApp/src/i18n/fr.ts, FinlyApp/src/i18n/de.ts, FinlyApp/src/i18n/pt.ts, FinlyApp/src/i18n/it.ts, FinlyApp/tests/component/OptionPickerSearchField.test.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, FinlyApp/tests/component/ClearButton.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- Add OptionPickerSearchField matching Listly compact picker search: filled 16px search icon, Search placeholder/label, autoCorrect off, no autoFocus, compact metrics, and clear-only action; use it in OptionPickerModal.
- Add ClearButton compact size prop and searchFilled icon token; update settings_picker_search labels across all 9 languages; update spec 003 and roadmap.
- Add OptionPickerSearchField tests, ClearButton size test and OptionPickerModal clear-keeps-open test; verify test:all (264 files / 2104 tests), web 375px currency picker smoke with no console errors, and rebuilt release APK with Galaxy S24 Ultra picker smoke (logcat clean).

[2027-01-02] fix | FinlyApp/src/components/ClearButton.tsx, FinlyApp/tests/component/ClearButton.test.tsx, FinlyApp/tests/component/OptionPickerSearchField.test.tsx, spec/constitution/3-roadmap.md
- Remove ClearButton's 44px layout min-size so search bars keep a constant height when the clear button appears; box dimensions follow the icon size and a 12px hitSlop preserves the touch target.
- Add regression tests for ClearButton box/hitSlop and OptionPickerSearchField clear size; verified test:all (264 files / 2105 tests), web 375px picker height 38->38px and screen search 42->42px, and rebuilt release APK picker smoke (logcat clean).

[2027-01-02] fix | FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- Disable OptionPickerModal Select while the draft equals the current selection or is hidden by the search filter; only a different visible option can be confirmed, matching Listly.
- Update OptionPickerModal tests/spec 003/roadmap; verified test:all (264 files / 2107 tests), web 375px Currency picker disabled/enabled/cancel flow, and rebuilt release APK with Galaxy S24 Ultra disabled-Select smoke (logcat clean).

[2027-01-02] fix | FinlyApp/src/components/OptionPickerModal.tsx, FinlyApp/src/screens/settings/RegionalScreen.tsx, FinlyApp/src/screens/settings/PersonalizationScreen.tsx, FinlyApp/tests/component/OptionPickerModal.test.tsx, FinlyApp/tests/screens/RegionalScreen.test.tsx, FinlyApp/tests/screens/PersonalizationScreen.test.tsx, spec/features/003-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- Match Listly: OptionPickerModal options render in a ScrollView with keyboardShouldPersistTaps=handled and row taps only update the draft, so a tapped option selects on the first tap while search focus/keyboard stay put.
- Add keyboardShouldPersistTaps=handled to the Regional and Personalization settings ScrollViews so their responder no longer swallows the first tap/blurs the modal search.
- Update tests/spec/roadmap; verified test:all (264 files / 2110 tests), web 375px single-click selection smoke, and rebuilt release APK with Galaxy S24 Ultra single-tap selection while keyboard remains shown (logcat clean).

[2027-01-02] feat | FinlyApp/src/utils/tagSort.ts, FinlyApp/src/hooks/useTagOrder.ts, FinlyApp/src/context/useTagUsage.ts, FinlyApp/src/context/AppContext.tsx, FinlyApp/src/hooks/useTagsScreen.ts, FinlyApp/src/hooks/useTransactionFields.ts, FinlyApp/src/hooks/useHomeScreen.ts, FinlyApp/src/hooks/useHomeTagBreakdowns.ts, FinlyApp/src/hooks/useTransactionsScreen.tsx, FinlyApp/src/hooks/useAllTransactionsScreen.ts, FinlyApp/src/hooks/useTransactionDetails.ts, FinlyApp/src/components/TransactionListBody.tsx, FinlyApp/src/components/transactionList/TransactionListContent.tsx, FinlyApp/src/database/repositories/transactionRepo.reads.ts, FinlyApp/tests/utils/tagSort.test.ts, FinlyApp/tests/context/AppContext.test.tsx, FinlyApp/tests/component/helpers/appStub.ts, FinlyApp/tests/hooks/useTransactionForm.test.tsx, FinlyApp/tests/hooks/useHomeTagBreakdowns.test.tsx, FinlyApp/tests/component/CategoryTagChips.test.tsx, FinlyApp/tests/screens/TagsScreen.test.tsx, FinlyApp/tests/screens/HomeScreen.test.tsx, FinlyApp/tests/screens/TransactionsScreen.test.tsx, FinlyApp/tests/screens/TransactionDetailsScreen.test.tsx, spec/features/004-add-transaction-screen/1-spec.md, spec/features/016-transaction-details-screen/1-spec.md, spec/features/017-modify-transaction-screen/1-spec.md, spec/features/018-tag-management/1-spec.md, spec/features/019-tag-transactions/1-spec.md, spec/features/020-tag-home-filter/1-spec.md, spec/constitution/3-roadmap.md
- Add shared tag ordering (tagRankById/sortTagRowsByRank, useTagOrder) backed by app-level tagUsage refreshed on tag/transaction changes, replacing the TagsScreen-local usage query.
- Apply the saved Tags-screen sort to form tag chips (stable while toggling), filter bars, Home category breakdown (untagged last, truncation after sort), transaction row chips and details chips; add deterministic ORDER BY to getTagsByTransactionIds.
- Update specs 004/016/017/018/019/020 and tests; verified test:all (266 files / 2120 tests), web 375px and rebuilt release APK on Galaxy S24 Ultra; logcat clean.
