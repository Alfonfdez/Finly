# Programming concepts

> **Purpose:** This document is a **learning reference** for the programming concepts used
> across the project. It explains ideas in a general, educational way. It is **not** a
> project working/tooling document — for the actual Finly setup, conventions, and tooling
> see `docs/harnesses.md`, `docs/changelog.md`, `docs/git-commands.md`, and `docs/assets.md`.

# React Native

## React Native
**Definition:** Framework for building native mobile applications using JavaScript/TypeScript and React.
**Explanation:** Allows writing an app that runs on iOS and Android with the same codebase. Uses real native components (not WebView). Finly uses React Native with Expo to simplify development.
**Example:**
```tsx
import { View, Text } from 'react-native';
export default function Saludo() {
  return <View><Text>Hola</Text></View>;
}
```

## Expo
**Definition:** Platform and set of tools that simplifies development with React Native.
**Explanation:** Provides a preconfigured SDK, build management, OTA updates, and access to device APIs without native configurations. Finly uses Expo managed workflow.
**Example:**
```bash
npx create-expo-app@latest FinlyApp --template blank-typescript
npx expo start
```

## StyleSheet.create
**Definition:** React Native method for creating styles efficiently.
**Explanation:** Styles are defined as JavaScript objects. `create()` optimizes performance by creating styles once and reusing them. It is the alternative to traditional CSS.
**Example:**
```tsx
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  text: { color: '#E2E8F0', fontSize: 16 },
});
```

## react-native-worklets
**Definition:** Library that runs JavaScript functions on a separate thread to avoid blocking the UI.
**Explanation:** react-native-reanimated uses it internally for smooth animations on the UI thread. Each Expo SDK version requires a specific version. If there is a mismatch, it throws the error `TurboModule method "installTurboModule" called with 1 arguments`.
**Example:**
```bash
# SDK 57 requires worklets 0.10.1
npx expo install react-native-worklets@0.10.1
```

# TypeScript

## Interfaces vs Types
**Definition:** TypeScript mechanisms for defining the shape of objects.
**Explanation:** Interfaces (`interface`) are used to define object contracts and are extensible. Types (`type`) are more flexible (unions, tuples). In Finly, interfaces are used for data models.
**Example:**
```tsx
interface Account {
  id: number;
  name: string;
  balance: number;
  icon: string;
}
```

## Type Re-export
**Definition:** TypeScript pattern for re-exporting types from a centralized file, maintaining a Single Source of Truth.
**Explanation:** When multiple files need the same type, it is defined in a single location and re-exported with `export type { X }`. This avoids duplicate definitions and facilitates maintenance. In Finly, `calendars/types.ts` re-exports `Periodo` from `constants/types.ts`.
**Example:**
```tsx
// constants/types.ts — original definition
export type Period = 'day' | 'week' | 'month' | 'year' | 'period';

// calendars/types.ts — re-export
import { Period } from '../../constants/types';
export type { Period };
```

# React

## Context API
**Definition:** React system for sharing state between components without passing props manually.
**Explanation:** `createContext` creates a state container. `Provider` injects the state into the tree. `useContext` (or a custom hook like `useApp`) consumes it. Avoids "prop drilling".
**Example:**
```tsx
const AppContext = createContext<AppContextType | null>(null);
// Provider wraps the entire app
// useApp() consumes the context from any child component
```

## useState
**Definition:** React hook for adding local state to functional components.
**Explanation:** Returns a [value, setter] pair. When the state changes, the component re-renders. In Finly, it is used to control modals, active tabs, etc.
**Example:**
```tsx
const [modalVisible, setModalVisible] = useState(false);
```

## useMemo
**Definition:** React hook that memoizes the result of an expensive calculation.
**Explanation:** Only recalculates when dependencies change. In Finly, it is used to filter transactions, calculate totals, and generate active categories without recalculating on every render.
**Example:**
```tsx
const totalExpenses = useMemo(() =>
  transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
  [transactions]
);
```

## useCallback
**Definition:** React hook that memoizes functions to avoid recreating them on every render.
**Explanation:** Similar to useMemo but for functions. Useful for passing them as props to child components and avoiding unnecessary re-renders.
**Example:**
```tsx
const handleCategoryPress = useCallback((cat) => {
  navigation.navigate('Transactions', { categoryId: cat.id });
}, [navigation]);
```

# Navigation

## React Navigation (Stack Navigator)
**Definition:** Navigation system that stacks screens on top of each other.
**Explanation:** Each new screen is placed on top of the previous one. The user can go back with the native button. In Finly, it is used to navigate from Home to AddTransaction or Transactions.
**Example:**
```tsx
const Stack = createNativeStackNavigator({
  screens: {
    Home: { screen: HomeScreen, options: { headerShown: false } },
    AddTransaction: { screen: AddTransactionScreen },
  },
});
```

## React Navigation (Drawer Navigator)
**Definition:** Side menu that slides from the left edge of the screen.
**Explanation:** Shows navigation options in a hidden panel. In Finly, it contains Home, Transactions, Accounts, Categories, Tags, and Settings.
**Example:**
```tsx
const Drawer = createDrawerNavigator({
  screens: { Main: { screen: HomeStack } },
  screenOptions: { drawerStyle: { backgroundColor: '#1E293B' } },
});
```

## DrawerActions
**Definition:** Reusable actions for controlling the Drawer Navigator from any screen, even if nested inside another navigator.
**Explanation:** When a Screen is inside a Stack that is itself inside a Drawer, `navigation.openDrawer()` does not exist on the Stack's type. The solution is to dispatch the action with `navigation.dispatch(DrawerActions.openDrawer())`. This is the pattern recommended by React Navigation.
**Example:**
```tsx
import { useNavigation, DrawerActions } from '@react-navigation/native';

function MyScreen() {
  const navigation = useNavigation();
  return (
    <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
      <Text>Open menu</Text>
    </TouchableOpacity>
  );
}
```

## NativeStackNavigationProp
**Definition:** TypeScript type that defines the navigation operations available in a NativeStackNavigator.
**Explanation:** Used to type `useNavigation()` and get autocompletion for `navigation.navigate('ScreenName', params)`. Prevents compile-time errors when passing incorrect screen names or parameters.
**Example:**
```tsx
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Home: undefined;
  AddTransaction: undefined;
  Transactions: { categoryId?: number } | undefined;
};

type Navigation = NativeStackNavigationProp<RootStackParamList, 'Home'>;

function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  navigation.navigate('Transactions', { categoryId: 1 });
}
```

## RouteProp
**Definition:** TypeScript type that defines the shape of route parameters received by a screen.
**Explanation:** Used with `useRoute()` to access navigation parameters with type safety. Eliminates the need for casts with `as`. In Finly, it is used in TransactionsScreen to receive `categoryId` and `type`.
**Example:**
```tsx
import { useRoute, RouteProp } from '@react-navigation/native';

type RootStackParamList = {
  Transactions: { categoryId?: number; type?: string } | undefined;
};

type TransactionsRouteProp = RouteProp<RootStackParamList, 'Transactions'>;

function TransactionsScreen() {
  const route = useRoute<TransactionsRouteProp>();
  const categoryId = route.params?.categoryId;
}
```

# SVG and Charts

## react-native-svg
**Definition:** Library for rendering SVG graphics in React Native.
**Explanation:** Allows drawing vector shapes (circles, rectangles, paths) directly in the app. Finly uses it for the donut chart (DonutChart) with `<Circle>` elements and `strokeDasharray`.
**Example:**
```tsx
import Svg, { Circle } from 'react-native-svg';
<Svg width={160} height={160}>
  <Circle cx="80" cy="80" r={60} stroke="#22D3EE" strokeWidth={15} fill="none" />
</Svg>
```

## strokeDasharray
**Definition:** SVG property that controls the dash and gap pattern on a line.
**Explanation:** Used in the DonutChart to create ring segments. Each category occupies a portion of the total circumference calculated as `(percentage / 100) * 2 * PI * radius`.
**Example:**
```tsx
<Circle
  strokeDasharray={`${longitud} ${circunferencia - longitud}`}
  strokeDashoffset={-offsetAcumulado}
/>
```

# Persistence

## SQLite (expo-sqlite)
**Definition:** Embedded relational database for React Native with native support in Expo.
**Explanation:** Stores data in a local file with a schema of tables, relationships, and SQL queries. Supports referential integrity, cascade deletes, indexes for query optimization, and versioned migrations. In Finly, it is used on mobile devices (Android/iOS) to persist users, accounts, categories, and transactions. Web runs the same SQLite schema through sql.js (a WebAssembly build of SQLite) persisted to IndexedDB, so both platforms share the same migrations and repositories (see "IndexedDB (web SQLite)" below).
**Example:**
```tsx
import { openDatabaseSync } from 'expo-sqlite';
const db = openDatabaseSync('Finly.db');
await db.runAsync('INSERT INTO accounts (name, icon, color) VALUES (?, ?, ?)', 'Cash', 'wallet', '#22D3EE');
const accounts = await db.getAllAsync('SELECT * FROM accounts');
```

## IndexedDB (web SQLite)
**Definition:** Browser database API for storing large structured data (objects, blobs) asynchronously and persistently per origin.
**Explanation:** IndexedDB keeps the whole exported SQLite database file as a single value under the `Finly.db` store. On web the app opens the same schema with sql.js (`initSqlJs({ locateFile })`), so every query is real SQL — filtering, joins and aggregates behave identically to native. The engine writes the database bytes back once per committed transaction (never while a transaction is open), so a page reload restores exactly the committed state. IndexedDB quota (~50 MB+ per origin) is far above the old `localStorage` ceiling (~5 MB), which was the previous web backend (`src/database/webStorage.ts`, now deleted) and one of the reasons photos stayed hidden on web.
**Example:**
```ts
import { createIndexedDbStorage } from './storage/indexedDb';
const storage = createIndexedDbStorage();   // reads/writes the 'sqlite' record
const bytes = await storage.get();          // Uint8Array | null
await storage.set(exportedBytes);
```

## Platform-resolved database engine (one SQLite on both platforms)
**Definition:** Pattern that opens the same `DatabaseHandle` on every platform, delegating only the *engine* selection to the platform.
**Explanation:** Finly has a single repository layer (`src/database/repositories/*.ts`) and a single set of migrations. A factory module `src/database/engine.ts` (native) and `src/database/engine.web.ts` (web) exports an `openEngine(name)` function that returns the engine: native opens `expo-sqlite` synchronously, web loads the sql.js WASM engine bound to IndexedDB storage. `src/database/database.ts` calls `openEngine` and runs the same `PRAGMA user_version` migrations on either handle. The rest of the app (AppContext, components) imports the repositories from `src/database/index.ts` without knowing which engine backs them.
**Example:**
```tsx
// src/database/engine.ts (native)
import { openDatabaseSync } from 'expo-sqlite';
export async function openEngine(name: string): Promise<DatabaseHandle> {
  return openDatabaseSync(name) as unknown as DatabaseHandle;
}

// src/database/engine.web.ts (web)
import { createIndexedDbStorage } from './storage/indexedDb';
import { createSqlJsDatabase } from './sqliteWeb';
export async function openEngine(_name: string): Promise<DatabaseHandle> {
  const storage = createIndexedDbStorage();
  const bytes = await storage.get();
  return createSqlJsDatabase(bytes, storage, () => sqlWasmUrl);
}

// AppContext.tsx — consumes the repository without knowing the engine
import { accountRepository } from '../database';
const accounts = await accountRepository.list(userId);
```

## Centralized platform checks
**Definition:** Centralized utility module that exports platform detection constants, avoiding repeated `Platform.OS` checks across the codebase.
**Explanation:** Instead of writing `Platform.OS === 'web'` or `Platform.OS !== 'web'` in every file, a single utility file (`src/utils/platform.ts`) exports named constants (`isWeb`, `isNative`, `isAndroid`) and a value-by-reference check (`isAndroidPlatform()`). All files import from this utility, making the code more readable and maintainable. If the platform detection logic ever changes, it only needs to be updated in one place. The call-time `isAndroidPlatform()` function is needed when a test switches `Platform.OS` at runtime: static constants are evaluated on import, so they cannot react to per-test overrides.
**Example:**
```tsx
// src/utils/platform.ts
import { Platform } from 'react-native';

export const isWeb = Platform.OS === 'web';
export const isNative = Platform.OS !== 'web';
export const isAndroid = Platform.OS === 'android';
export const isAndroidPlatform = (): boolean => Platform.OS === 'android';

// Usage in any screen
import { isAndroidPlatform } from '../utils/platform';

if (isAndroidPlatform()) {
  saveBackupToDownloads(json);
}
```

## Centralized language checks
**Definition:** Centralized utility module that exports language type and helper functions, avoiding repeated string comparisons across the codebase.
**Explanation:** Instead of writing `language === 'ca'` or `language === 'es'` in every file, a single constants module (`src/constants/languages.ts`) exports the `LANGUAGES` map and the `Language` type (`'es' | 'en' | 'ca' | 'gl' | 'eu' | 'fr' | 'de' | 'pt' | 'it'`). `src/utils/language.ts` re-exports them and provides the helper functions (`isCatalan()`, `isGalician()`, `isBasque()`). All files import from this utility, ensuring consistency and making language-related changes easier. The type definition is also reused by ConfigContext, i18n, and formatters.
**Example:**
```tsx
// src/constants/languages.ts
export const LANGUAGES = {
  es: 'es', en: 'en', ca: 'ca', gl: 'gl', eu: 'eu', fr: 'fr', de: 'de', pt: 'pt', it: 'it',
} as const;
export type Language = keyof typeof LANGUAGES;

// src/utils/language.ts
import { LANGUAGES, type Language } from '../constants/languages';
export { LANGUAGES };
export type { Language };
export const isCatalan = (lang: Language) => lang === LANGUAGES.ca;
export const isGalician = (lang: Language) => lang === LANGUAGES.gl;
export const isBasque = (lang: Language) => lang === LANGUAGES.eu;

// Usage in any screen
import { isCatalan } from '../utils/language';
if (isCatalan(language)) {
  return <SenyeraIcon size={size} />;
}
```

# UI Components

## FlatList
**Definition:** React Native component for efficiently rendering long lists.
**Explanation:** Only renders elements visible on screen (virtualization), which saves memory. Accepts `data`, `renderItem`, and `keyExtractor`. Used in CategoryList, AccountModal, and TransactionsScreen.
**Example:**
```tsx
<FlatList
  data={items}
  keyExtractor={(item) => item.id.toString()}
  renderItem={({ item }) => <Text>{item.name}</Text>}
/>
```

## ScrollView / overflow
**Definition:** React Native component that makes content larger than its container reachable by scrolling.
**Explanation:** `ScrollView` renders all its children and lets the user scroll through them (use `FlatList` for long, virtualized lists). What "scrolling" looks like differs by platform:
- **Native (iOS/Android):** you scroll with a finger drag. The scrollbar is not persistent — React Native only flashes the indicator while scrolling, and hides it entirely when `showsHorizontalScrollIndicator` / `showsVerticalScrollIndicator` is `false`.
- **Web (react-native-web):** the browser paints a real scrollbar; the app themes it globally (6px, primary-tinted) via a `::-webkit-scrollbar` rule injected in `ConfigContext`. Overflow is reached with the wheel, the trackpad, or by dragging the scrollbar.

Key nuance: on web a **vertical** overflow is still reachable with the wheel even when the scrollbar is hidden, but a **horizontal** overflow is not — the wheel scrolls vertically, so a horizontal row needs a visible scrollbar. That is why horizontal chip rows set `showsHorizontalScrollIndicator={isWeb}` (indicator on web, off on native). See `spec/constitution/7-platform-differences.md`.

## Modal
**Definition:** React Native component that displays content overlaid on the current screen.
**Explanation:** Useful for dialogs, selectors, or forms without changing screens. In Finly, it is used for the account selector (AccountModal) and the date selector (CalendarModal).
**Example:**
```tsx
<Modal visible={visible} transparent animationType="slide">
  <View style={overlay}><Text>Modal content</Text></View>
</Modal>
```

## TouchableOpacity
**Definition:** React Native component that reacts to touch with an opacity effect.
**Explanation:** Wraps any element to make it pressable. When pressed, it reduces its opacity. `hitSlop` expands the touch area to improve accessibility.
**Example:**
```tsx
<TouchableOpacity onPress={handlePress} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
  <Text>Press</Text>
</TouchableOpacity>
```

## SafeAreaView
**Definition:** React Native component that respects the safe areas of the screen (notch, status bar, etc.).
**Explanation:** Prevents content from being hidden behind operating system elements. Used in all Finly screens.
**Example:**
```tsx
<SafeAreaView style={{ flex: 1 }}>
  <Text>Safe content</Text>
</SafeAreaView>
```

## Conditional rows
**Definition:** UI pattern where a second row is only rendered if optional data exists, keeping the first row always with the same layout.
**Explanation:** When a list item has an optional field (like a note), instead of adding it as an extra column that shifts the layout, it is rendered as a second row below the main one. If the field is empty, the second row is not rendered and the first row takes up the full space. This keeps the layout consistent when there is no optional data.
**Example:**
```tsx
<View>
  {/* Main row: always visible, 3 columns */}
  <View style={styles.row}>
    <Ionicons name={icon} />
    <Text>{name}</Text>
    <Text>{balance}</Text>
  </View>
  {/* Second row: only if note exists */}
  {note ? (
    <Text style={styles.note}>{note}</Text>
  ) : null}
</View>
```

## Calendar date bounds (min/max)
**Definition:** Optional `minDate`/`maxDate` props on the calendar that restrict which days can be selected, instead of hardcoding "no future dates".
**Explanation:** Finly's day picker was originally past-only (future days dimmed and disabled). To reuse the same calendar for a recurring rule's **end date** — which must fall after the rule's start day (it may be in the past) — the bound is parameterized: `undefined` keeps the historical default (`maxDate` = end of today, so no future), `null` means unbounded on that side, and a `Date` is an inclusive clamp. Disabled days are dimmed and not pressable, and both the year and month arrows disable at the bounds. The day picker shows a year selector (`YearNav`) above the month selector (`MonthNav`) — the same two-arrow layout as the week picker — so far-future years (e.g. a recurring end date 10 years ahead) are quick to reach. The shared convention is `resolveDateBounds(minDate, maxDate)` in `utils/calendarBounds.ts` (used by both navs and the grid); the day predicate is the pure `isDateWithinBounds(date, minDate, maxDate)` in `utils/formatters.ts`, so both are unit-testable without the real clock.
**Example:**
```tsx
// Transaction date: today or past (default, no bounds passed)
<CalendarModal period="day" date={day} onSelectDate={setDay} ... />

// Recurring end date: strictly after the selected transaction day, unbounded
<CalendarModal
  period="day"
  date={repeatEnd ?? dayAfter(day)}
  minDate={dayAfter(day)}
  maxDate={null}
  onSelectDate={setRepeatEnd}
  ...
/>
```

# Design Principles

## Single Source of Truth (SSOT)
**Definition:** Design principle that states that each piece of information should have a single authoritative source in the system.
**Explanation:** Prevents inconsistencies caused by duplicated data in multiple locations. When a value changes, it is only modified in one place. In Finly, types like `Periodo` are defined once in `constants/types.ts` and imported from there in all files that need them, rather than being redefined in each component.
**Example:**
```tsx
// ✅ SSOT: a single file defines the type
// constants/types.ts
export type Period = 'day' | 'week' | 'month' | 'year' | 'period';

// components import from the single source
import { Period } from '../constants/types';

// ❌ Without SSOT: the same type defined in 3 different files
type Period = 'day' | 'week' | 'month' | 'year' | 'period'; // in AppContext
type Period = 'day' | 'week' | 'month' | 'year' | 'period'; // in PeriodTabs
type Period = 'day' | 'week' | 'month' | 'year' | 'period'; // in calendars/types
```

## Shared constants across screens
**Definition:** Lists of data (icons, colors, etc.) that are defined once in a `constants/` file and imported from multiple screens.
**Explanation:** When two screens use the same list of options (e.g., account icons in create and modify), the list must be defined in a single shared file. If it is duplicated, changing an icon requires modifying two files. In Finly, `constants/accountIcons.ts` contains the `ACCOUNT_ICONS` list used in both `CreateAccountScreen` and `ModifyAccountScreen`.
**Example:**
```tsx
// constants/accountIcons.ts — SSOT for account icons
export const ACCOUNT_ICONS = [
  'wallet-outline', 'cash-outline', 'card-outline',
  'business-outline', 'bank-outline', ...
] as const;

// CreateAccountScreen.tsx — imports from SSOT
import { ACCOUNT_ICONS } from '../constants/accountIcons';

// ModifyAccountScreen.tsx — same source
import { ACCOUNT_ICONS } from '../constants/accountIcons';
```

## Named Constants (Avoiding Magic Numbers)
**Definition:** Replacing hardcoded literal values with constants that have descriptive names.
**Explanation:** "Magic numbers" or "magic strings" are values that appear out of nowhere in the code, making comprehension and maintenance difficult. If the value changes, you have to search for it throughout the entire codebase. By extracting it to a named constant, its purpose becomes clear and it can be modified in a single place. In Finly, `new Date(2026, 0, 1)` was replaced with `new Date(MIN_YEAR, 0, 1)` where `MIN_YEAR` is a dynamically calculated constant.
**Example:**
```tsx
// ❌ Magic number: why 2026?
const minDate = new Date(2026, 0, 1);

// ✅ Named constant: the purpose is clear
const MIN_YEAR = new Date().getFullYear();
const minDate = new Date(MIN_YEAR, 0, 1);
```

## useMemo
**Definition:** React hook that memoizes the result of a calculation and only recalculates when its dependencies change.
**Explanation:** When a derived value depends on multiple states, without `useMemo` it recalculates on every render. `useMemo` stores the result and reuses it if the dependencies have not changed. It is useful for derived objects and arrays that are passed as props or used in comparisons.
**Example:**
```tsx
// ❌ Every render creates a new object → all dependent useEffects re-execute
const dates = activePeriod === 'period'
  ? customDate
  : calculateStartEnd(activePeriod, selectedDate);

// ✅ Only recalculates when activePeriod, customDate, or selectedDate change
const dates = useMemo(
  () => activePeriod === 'period'
    ? customDate
    : calculateStartEnd(activePeriod, selectedDate),
  [activePeriod, customDate, selectedDate],
);
```

## Spread Before .sort() (Avoiding Mutation)
**Definition:** Using the spread operator `[...array]` before `.sort()` to avoid mutating the original array.
**Explanation:** JavaScript's `.sort()` method **sorts the array in-place**, meaning it modifies it directly. If that array is React state, mutating its internal reference causes bugs (the component does not re-render or behaves unpredictably). By doing `[...lista].sort(...)`, a copy is created and that copy is sorted, leaving the original intact.
**Example:**
```tsx
// ❌ In-place mutation: modifies the state array directly
return list.sort((a, b) => b.date - a.date);

// ✅ Safe copy: does not touch the original array
return [...list].sort((a, b) => b.date - a.date);
```

## Avoiding Circular Dependencies in Types
**Definition:** When two files import each other (A imports from B, B imports from A), a circular dependency is produced that can cause runtime errors.
**Explanation:** In TypeScript, if `types.ts` imports a type from `mockData.ts` and `mockData.ts` imports another type from `types.ts`, a loop is created. The solution is to break the chain by defining the needed fields directly in the file that needs them, rather than importing them. This is especially common with derived types (`type A = B & { extra }`) where they can be rewritten inline.
**Example:**
```tsx
// ❌ types.ts imports from mockData.ts, and mockData.ts imports from types.ts → circular
import { Category } from '../data/mockData';
export type CategoryWithTotal = Category & { total: number; percentage: number };

// ✅ Defining the fields inline breaks the circular dependency
export type CategoryWithTotal = {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  total: number;
  percentage: number;
};
```

## Dead Code: Identical Branches
**Definition:** Code blocks whose alternative branches produce exactly the same result, making the condition redundant.
**Explanation:** When an `if/else` returns the same thing in both branches, the condition is useless and the entire code can be simplified by removing the `if/else` and keeping only the return. This improves readability and reduces complexity.
**Example:**
```tsx
// ❌ Both branches return the same thing → the if is useless
if (start.getMonth() === end.getMonth()) {
  return `${startDay} ${monthAbbr(start.getMonth())} - ${endDay} ${monthAbbr(end.getMonth())}`;
}
return `${startDay} ${monthAbbr(start.getMonth())} - ${endDay} ${monthAbbr(end.getMonth())}`;

// ✅ Simplified: a single line
return `${startDay} ${monthAbbr(start.getMonth())} - ${endDay} ${monthAbbr(end.getMonth())}`;
```

## ComponentProps (Type-Safe Library Props)
**Definition:** React utility type that extracts the props of a component, allowing dynamic values from external libraries to be typed without using `as any`.
**Explanation:** When a library like `@expo/vector-icons` defines a union type for a prop (e.g., icon names), using `as any` bypasses type checking and hides errors. `ComponentProps<typeof Component>['prop']` extracts the exact type of the prop from the component definition, maintaining type safety. This is the correct way to type values that come from external data (mock data, database) but are used as props of typed components.
**Example:**
```tsx
// ❌ as any: loses all type checking
<Ionicons name={item.icon as any} size={22} color={item.color} />

// ✅ ComponentProps: type-safe against the component definition
import { ComponentProps } from 'react';
<Ionicons name={item.icon as ComponentProps<typeof Ionicons>['name']} size={22} color={item.color} />
```

## Extracting Pure Functions Outside the Component
**Definition:** Moving functions that do not depend on hooks or state out of the component body and into the file scope, so they are not recreated on every render.
**Explanation:** When a function is defined inside a React component, a new reference is created on every render. If that function is passed as a prop or used in a `useMemo`, it causes unnecessary re-renders. Pure functions (that only depend on their parameters) can be defined outside the component and receive the needed values as arguments. This makes them singletons: a single reference for the entire lifetime of the component.
**Example:**
```tsx
// ❌ Recreated on every render
function WeekPicker({ date, onSelect }) {
  const firstDay = useConfig().config.firstDayOfWeek;
  function sameWeek(a, b) {
    return weekStart(a, firstDay).getTime() === weekStart(b, firstDay).getTime();
  }
}

// ✅ Defined outside, stable reference
function sameWeek(a: Date, b: Date, firstDay: 0 | 1): boolean {
  return weekStart(a, firstDay).getTime() === weekStart(b, firstDay).getTime();
}

function WeekPicker({ date, onSelect }) {
  const firstDay = useConfig().config.firstDayOfWeek;
  const isSelected = sameWeek(week.start, date, firstDay);
}
```

## Single-Pass Reduce (Avoiding Filter + Reduce)
**Definition:** Replacing multiple iterations (filter followed by reduce) with a single `reduce` that accumulates the desired result directly.
**Explanation:** The `.filter(...).reduce(...)` pattern iterates the array twice: once to filter and once to accumulate. With `.reduce()` both can be done in a single pass, reducing complexity from O(2n) to O(n). This is especially valuable when processing large arrays or when multiple metrics need to be calculated from the same array. Instead of N filters × M accounts, a single `reduce` accumulates a result map.
**Example:**
```tsx
// ❌ O(accounts × transactions): iterates transactions for each account
accounts.map(account => {
  const income = transactions
    .filter(t => t.accountId === account.id && t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions
    .filter(t => t.accountId === account.id && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  return { ...account, balance: income - expenses };
});

// ✅ O(transactions): a single reduce accumulates balances by accountId
const balances = transactions.reduce((acc, t) => {
  acc[t.accountId] = (acc[t.accountId] ?? 0) + (t.type === 'income' ? t.amount : -t.amount);
  return acc;
}, {});
accounts.map(account => ({ ...account, balance: balances[account.id] ?? 0 }));
```

# SQL and Database

## Date Formats and SQLite String Comparison
**Definition:** SQLite stores and compares dates as strings, so the string format directly affects the result of `>=` / `<=` comparisons.
**Explanation:** In Finly, dates are stored in the format `"YYYY-MM-DD HH:MM:SS"` (space as separator, local time). When dates are passed as SQL parameters, the format must match exactly. `Date.toISOString()` produces ISO 8601 format (`"2026-07-15T00:00:00.000Z"`) with `T` as the separator and UTC timezone. Since SQLite performs lexicographic string comparison, the `T` character (ASCII 84) is greater than the space (ASCII 32), making `"2026-07-15 10:30:00" >= "2026-07-15T00:00:00.000Z"` always `false`, incorrectly excluding all transactions. The solution is to use a consistent format (`YYYY-MM-DD HH:MM:SS`) for both storage and queries.
**Example:**
```tsx
// ❌ ISO format breaks string comparison in SQLite
const startDate = start.toISOString(); // "2026-07-15T00:00:00.000Z"
await db.getAllAsync('SELECT * FROM transactions WHERE date >= ?', startDate);
// "2026-07-15 10:30:00" >= "2026-07-15T00:00:00.000Z" → false (T > space)

// ✅ Local format consistent with storage
function formatDateForDB(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}
const startDate = formatDateForDB(start); // "2026-07-15 00:00:00"
await db.getAllAsync('SELECT * FROM transactions WHERE date >= ?', startDate);
// "2026-07-15 10:30:00" >= "2026-07-15 00:00:00" → true ✓
```

## PRAGMA user_version
**Definition:** Integer metadata that SQLite stores in the database header to control which migrations have been executed.
**Explanation:** Used as a schema version counter. Each migration checks if `user_version` is less than its number, runs the necessary SQL changes, and then increments the value with `PRAGMA user_version = N`. This way, the app knows at each startup which migrations are missing without needing additional control tables. In Finly, `src/database/database.ts` reads the version and applies each pending step inside one transaction; `SCHEMA_VERSION` is 5 (`001_initial` schema, `002_seed` data, `003_config` defaults, `004_recurring` recurring rules, `005_transaction_date_index` date index). New features append migrations instead of editing the first one, so already-installed databases are upgraded in place (feature 028 added `004_recurring` and raised the version to 4; the paged lists added `005_transaction_date_index` and raised it to 5).
**Example:**
```tsx
let { user_version: v } = await db.getFirstAsync('PRAGMA user_version');
if (v < 1) { await migrate001(db); v = 1; }
if (v < 2) { await seed002(db); v = 2; }
await db.execAsync(`PRAGMA user_version = ${v}`);
```

## INSERT OR IGNORE
**Definition:** INSERT variant that silently skips insertion if the row violates a duplicate key constraint (PRIMARY KEY or UNIQUE).
**Explanation:** Very useful in seeds and migrations so the app can run the same initialization script without failures if the data already exists. The problem is that it does not update existing records: if you changed a value between versions (e.g., an icon), INSERT OR IGNORE will not overwrite the old one. In that case, a separate UPDATE is needed.
**Example:**
```tsx
// Inserts the category only if id=10 does not exist yet
await db.runAsync(
  'INSERT OR IGNORE INTO categories (id, name, icon) VALUES (?, ?, ?)',
  10, 'Videogame', 'game-controller-outline'
);
// If id=10 already exists, it does nothing — the old icon stays
```

## Stale data in persistent storage
**Definition:** Situation where data saved in the database contains values from previous code versions that are no longer valid.
**Explanation:** When a value is corrected in the source code (e.g., renaming an icon from `gamepad-outline` to `game-controller-outline`), users who already have saved data do not receive the change automatically, because persistence retains the old values. This causes runtime errors like `"'gamepad-outline' is not a valid icon name"`. The solution is to add update logic that runs at each startup, correcting the known stale values.
**Example:**
```tsx
// database.ts — corrects stale values at each startup (single backend on all platforms)
await db.runAsync(`UPDATE categories SET icon = 'game-controller-outline' WHERE id = 10`);

// or a guarded step in the versioned migration runner (runs once per version)
if (v < 4) { await seed004(db); } // INSERT OR IGNORE — idempotent
```

## Data migration vs. Schema migration
**Definition:** Distinction between changes to table structure (schema) and changes to the content of existing records (data).
**Explanation:** Schema migration creates tables, adds columns or indexes, and runs once controlled by `PRAGMA user_version`. Data migration corrects or updates existing records and must run at every startup (or with its own version control), because stale data can be present in any schema version. In Finly, `seed004` is schema migration (INSERT OR IGNORE), while the UPDATE statements in `initDatabase()` are data migration that always run.
**Example:**
```tsx
// Schema migration — once (controlled by PRAGMA)
if (v < 4) { await seed004(db); }

// Data migration — every startup (correct stale values)
await db.runAsync(`UPDATE categories SET icon = ? WHERE id = ?`, newIcon, id);
```

## Versioned migrations across platforms (single runner)
**Definition:** Because both native and web run real SQLite, migrations are versioned once with `PRAGMA user_version` on every platform.
**Explanation:** SQLite preserves `PRAGMA user_version` in the database file, so each migration step runs exactly once per database. On web the exported database bytes (including the version) are stored in IndexedDB, so the same runner behaves identically to native: `database.ts` reads the version, applies each pending step inside a transaction, and writes the new version. Data migrations that correct stale values still run at every startup regardless of version.
**Example:**
```tsx
// src/database/database.ts — one runner, any engine (expo-sqlite or sql.js)
const row = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
if (row.user_version < 1) {
  await createSchema(database);
  await database.execAsync('PRAGMA user_version = 1');
}
```

## Additive schema migration (backward-safe)
**Definition:** A migration that only adds new structures (tables, nullable columns, indexes) so a database created by an older app version is upgraded without rewriting or deleting existing rows.
**Explanation:** Once an app is released, users already hold data, so a migration must never assume it can recreate the schema. Editing the very first migration (`001_initial`) only affects brand-new installs; existing databases never re-run it. The safe pattern is to append a new migration whose branch runs once for databases that are behind, and to keep the changes additive. In Finly, `004_recurring` (feature 028) adds two tables, two **nullable** `transactions` columns and an index; users on `user_version = 3` run only that new branch, so their rows are untouched. The lightest form is an index-only migration: `005_transaction_date_index` adds `idx_transactions_date` for the paged lists without touching any table or row.
**Example:**
```tsx
// migrations/004_recurring.ts — additive only
await db.execAsync(`
  CREATE TABLE IF NOT EXISTS recurring_rules (...);
  ALTER TABLE transactions ADD COLUMN recurring_rule_id INTEGER REFERENCES recurring_rules(id) ON DELETE SET NULL;
`);
// database.ts — runs once, for any DB below version 4
if (currentVersion < 4) {
  await createRecurringSchema(database);
  await database.execAsync('PRAGMA user_version = 4');
}
// migrations/005_transaction_date_index.ts — index only, no data change
await db.execAsync('CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date)');
if (currentVersion < 5) {
  await createTransactionDateIndex(database);
  await database.execAsync('PRAGMA user_version = 5');
}
```

## Backward-compatible snapshot format
**Definition:** Keep files written by older app versions importable by adding new optional fields instead of making them required or bumping the format version.
**Explanation:** Finly's backup is a versioned JSON snapshot validated by a Zod schema. If a new collection is added as a required field, a backup exported by an older app would fail validation and become impossible to import. Making the new collections optional with an empty default (`.optional().default([])`) preserves "old files still work". The forward direction is handled separately by the `schema > SCHEMA_VERSION` guard, which refuses backups from a newer app. In Finly, feature 028 adds the `recurring_rules`/`recurring_rule_tags` collections while keeping `BACKUP_FORMAT_VERSION = 1`.
**Example:**
```ts
// backup.ts — new collections optional so old backups still parse
data: z.object({
  // ...existing collections...
  recurring_rules: z.array(recurringRuleSchema).optional().default([]),
  recurring_rule_tags: z.array(recurringRuleTagSchema).optional().default([]),
}),
```

# Recurring transactions

## Recurrence rule
**Definition:** A stored definition of a repeating expense/income (schedule + template) from which individual transactions are generated later.
**Explanation:** Instead of pre-creating every future transaction, Finly stores one rule (`recurring_rules`) with the account, category, amount, comment, tags and a schedule, plus a `next_due` cursor. Transactions are generated only when they become due. This keeps the database small and lets the rule be edited/paused without touching history.
**Example:**
```text
recurring_rules: type=expense, amount=100, category=Housing,
                 frequency=monthly, interval=1, day_of_month=2,
                 start_date=2026-10-02, next_due=2026-11-02, active=1
```

## Reconciliation (catch-up)
**Definition:** On startup/foreground, walking a rule from its `next_due` up to today and creating every occurrence that should exist but does not.
**Explanation:** A local-only app cannot run while it is closed, so it "catches up" the next time it opens. Because the loop starts at `next_due` (not at "today"), opening the app after a long gap back-fills every missed occurrence, each dated on its real scheduled day, so totals and history stay correct.
**Example:**
```tsx
while (rule.next_due <= today && withinEnd(rule) && n++ < CAP) {
  await insertTransaction({ ...rule.template, date: rule.next_due });
  rule.next_due = advanceOccurrence(rule, rule.next_due);
}
```

## Idempotent materialization
**Definition:** Generating occurrences in a way that running the process twice produces the same result (no duplicates).
**Explanation:** Catch-up can run many times (every app open, every foreground). A partial unique index on `(recurring_rule_id, recurrence_date)` makes the database reject a second transaction for the same rule occurrence, so the whole reconciliation can be wrapped in a transaction and safely re-run.
**Example:**
```sql
CREATE UNIQUE INDEX ux_transactions_recurrence
  ON transactions(recurring_rule_id, recurrence_date)
  WHERE recurring_rule_id IS NOT NULL;
```

## Occurrence vs transaction
**Definition:** An *occurrence* is a scheduled **date** a rule fires on; a *transaction* is the database **record** generated for it.
**Explanation:** Keeping the two apart avoids confusion: the schedule is a set of dates (an occurrence can be skipped, missed or back-filled without any record existing), while a transaction is real history that is counted, kept and never re-dated. Reconciliation generates one transaction per due occurrence.
**Example:** A daily rule's occurrence on 2026-10-06 that a "Future only" edit skipped has no transaction; the same date under "Future + past" is back-filled into one.

## Recurrence cursor (`next_due`)
**Definition:** The stored pointer to the next occurrence a rule still has to materialize.
**Explanation:** The cursor makes catch-up incremental: reconciliation walks from `next_due` to today and advances it, so a later run never re-scans the past. After a normal run it is the first occurrence **after** today; a rule that has never run keeps it equal to `start_date`.
**Example:**
```text
recurring_rules: start_date=2026-10-01, frequency=daily, next_due=2026-10-14
-- generated through 2026-10-13; the next occurrence to create is 2026-10-14
```

## Future start date
**Definition:** A rule whose `start_date` is after today.
**Explanation:** Because the start date accepts any date, a rule can be scheduled ahead. Creation and reconciliation only materialize occurrences up to today, so a future start creates nothing yet and the cursor stays on the start date until it becomes due.
**Example:** A daily rule starting 2026-10-30 (today 2026-10-13) shows "Next: October 30, 2026" and "No transactions will be created now".

## Edit scope (Future only / Future + past)
**Definition:** The "Apply changes to" choice when editing a rule: whether the change also touches the past.
**Explanation:** *Future only* anchors the new schedule at the first occurrence on/after **today** (so a schedule change, e.g. monthly → daily, takes effect today) and leaves existing transactions alone. *Future + past* additionally back-fills the missed occurrences and rewrites the details (account/category/amount/comment/tags/type) of every transaction the rule already generated — dates are never changed and nothing is deleted.
**Example:** Changing a monthly rule to daily with "Future only" starts generating daily today; with "Future + past" it also fills the missed window.

## Fresh (unstarted) rule
**Definition:** A rule that has never generated or skipped an occurrence — its cursor still equals its start date.
**Explanation:** It has no history to protect, so editing its start date re-anchors the schedule from the new start: moving the start to today makes it due and generates from there. A rule that already generated transactions keeps its cursor position (moving the start earlier does not recreate the past), and the form shows a hint.
**Example:** A rule starting 2026-10-30 (never run), edited to start today, generates today's occurrence.

## Recoverable skip window
**Definition:** A past range a "Future only" edit skipped, remembered on the rule (`skipped_from`) so it can be filled later.
**Explanation:** "Future only" is reversible: the earliest skipped occurrence is recorded, and while it is within the end date the edit screen re-enables "Future + past" to back-fill it. Skips from pause/resume are intentional and not recorded.
**Example:** Skipping Oct 1–12 with "Future only" stores `skipped_from=2026-10-01`; choosing "Future + past" later creates those transactions and clears the field.

See the complete rule guide, scenario matrix and worked examples in
[`recurring-rules.md`](recurring-rules.md). The normative source remains
[`spec/features/028-recurring-transactions/1-spec.md`](../spec/features/028-recurring-transactions/1-spec.md).

# App Icons (Expo)

## App icon
**Definition:** PNG image that represents the app on the device's home screen, app menu, and system settings.
**Explanation:** Expo uses `icon.png` (1024×1024) as the main icon. During the build, Expo automatically resizes it to all the sizes each platform needs. In `app.json`, it is referenced in `expo.icon`.
**Example:**
```json
{
  "expo": {
    "icon": "./assets/icon.png"
  }
}
```

## Android adaptive icon
**Definition:** Android 8+ (API 26+) adaptive icon system that allows different shapes (circle, square, squircle) depending on the manufacturer.
**Explanation:** Composed of two 1024×1024 PNG layers: foreground (the logo image, with transparent background) and background (a solid color). Android crops them according to the device mask. There is also an optional monochrome layer (API 33+) for themed icons. In Expo, they are configured in `expo.android.adaptiveIcon`.
**Example:**
```json
{
  "expo": {
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundColor": "#E6F4FE",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      }
    }
  }
}
```

## Splash screen
**Definition:** Loading screen that briefly appears while the app starts.
**Explanation:** Expo shows a native splash screen while loading the JavaScript bundle. It is configured with a centered PNG image and a background color. In Expo SDK 57+, it is configured via the `expo-splash-screen` config plugin in the `plugins` array of `app.json` (the legacy `expo.splash` field is deprecated).
**Example:**
```json
{
  "expo": {
    "plugins": [
      [
        "expo-splash-screen",
        {
          "image": "./assets/splash-icon.png",
          "resizeMode": "contain",
          "backgroundColor": "#0F172A"
        }
      ]
    ]
  }
}
```

## Favicon
**Definition:** Icon that appears in the browser tab when opening the app on web.
**Explanation:** Expo uses `favicon.png` for web (the 1024×1024 source is downsized at export). It is referenced in `expo.web.favicon`. Only applies to the web platform.
**Example:**
```json
{
  "expo": {
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

# Development Tools

## ESLint
**Definition:** Static analysis tool that detects code errors and improves quality without running the app.
**Explanation:** ESLint reviews source code for problematic patterns, common errors, and style inconsistencies. In Finly, it is run with `npx eslint <file>` and configured via `eslint.config.js` (flat config). It does not replace TypeScript — they complement each other: TypeScript checks types, ESLint checks code patterns.
**Example:**
```bash
npx eslint src/screens/AccountsScreen.tsx
```

# Typography and Font Sizes

## Font scaling system (`fs()`)
**Definition:** `useFontSize()` hook that scales all app font sizes according to the user's preference (Small / Medium / Large).
**Explanation:** `fs()` takes a base size (in px at "Medium" scale) and returns the scaled value according to the configured factor: Small = ×0.85, Medium = ×1.0, Large = ×1.15. All font sizes in the app should use `fs()` instead of hardcoded values to respect accessibility. The function rounds to the nearest integer to avoid sub-pixels.
**Example:**
```tsx
const fs = useFontSize();
<Text style={{ fontSize: fs(14) }}>  // 12px / 14px / 16px depending on config
<Text style={{ fontSize: fs(22) }}>  // 19px / 22px / 25px depending on config
```

## Font size table by element
**Definition:** Reference guide for which `fs(N)` size to use for each type of UI element.
**Explanation:** Based on an audit of the complete codebase. The values are arguments to `fs()`, not final px. The actual size depends on the user's configuration.

| fs(N) | Usage | Examples |
|-------|-------|----------|
| `fs(11)` | Auxiliary text, chart labels, small grid categories | CategoryGrid names, BarChart labels, DayPicker year/month |
| `fs(12)` | Badges, metadata, secondary labels, income/expenses breakdown | AccountSelector balance, TransactionGroup date, HomeScreen breakdown |
| `fs(13)` | Period tabs, sort labels, tag chips | PeriodTabs, SortToggle, TagSection |
| `fs(14)` | **Standard size** — body text, account/category names, buttons | AccountSelector trigger, CategoryList names, modal titles, settings labels |
| `fs(15)` | Item names in lists, search input | AccountScreen names, SearchBar, TypeTabs, CommentInput |
| `fs(16)` | Screen titles, modal titles, section headers | Modal titles, TransactionsScreen header, CategoriesScreen |
| `fs(17)` | Stack navigator header titles | All `headerTitle` in AppNavigator.tsx |
| `fs(18)` | Large totals in modals, chart center text | DonutChart total, CalculatorModal display, PhotoSection |
| `fs(20)` | Calculator display (result) | CalculatorModal result |
| `fs(22)` | Screen totals (account balance, category total) | AccountsScreen total, TransactionsScreen categoryTotal, AllTransactionsScreen balance |
| `fs(24)` | Large screen titles | AddTransactionScreen title |
| `fs(28)` | Main HomeScreen total | HomeScreen total balance |

## Font weights (fontWeight)
**Definition:** Font weights used in the app, all as numeric strings.
**Explanation:** The app does not use a custom `fontFamily` — it relies on the system font. Weights are applied as strings (`'500'`, `'600'`, etc.), not as keywords (`'bold'`).

| fontWeight | Usage | Examples |
|------------|-------|----------|
| `'500'` | Normal body text, item names, labels | AccountSelector modal names, CategoryList, DaySelector |
| `'600'` | **Most used** — account/category names, buttons, trigger text, light headers | AccountSelector trigger, AccountScreen names, SortToggle, TypeTabs, AppNavigator headerTitle |
| `'700'` | Monetary totals, modal titles, active labels, selected items, main HomeScreen total | AccountSelector modal balance, TransactionsScreen categoryTotal, HomeScreen totalText, modal titles, DayPicker selected |

## Text style conventions

### Account names
- **HomeScreen header:** `fs(14)`, `fontWeight: '600'`, color `textSecondary`, no `textTransform: 'uppercase'`
- **AccountSelector trigger:** `fs(14)`, `fontWeight: '600'`, color `text`
- **AccountScreen list:** `fs(15)`, `fontWeight: '600'`, color `text`

### Monetary totals
- **Main total (HomeScreen):** `fs(28)`, `fontWeight: '700'`, dynamic color (green/red), with `+`/`-` prefix
- **Screen total (Accounts, Transactions):** `fs(22)`, `fontWeight: '700'`, dynamic color, with `+`/`-` prefix
- **Balance in modal:** `fs(12)`, `fontWeight: '700'`, color `textSecondary`
- **Transaction amount:** `fs(14)`, `fontWeight: '600'`, color green (income) / red (expense)

### Screen headers
- **Stack navigator headerTitle:** `fs(17)`, `fontWeight: '600'`, with icon + text
- **Sections within screen:** `fs(16)`, `fontWeight: '700'`

### Buttons
- **FAB (floating button):** `fs(28)` for the "+" symbol, `fontWeight: '600'`
- **Modal buttons:** `fs(14)`, `fontWeight: '600'`
- **Active tab:** `fs(13)` or `fs(14)`, `fontWeight: '600'`, color `primary`

# CI/CD

## Continuous Integration (CI)
**Definition:** The practice of merging small code changes frequently and automatically verifying every proposed change the moment it is made.
**Explanation:** CI moves the project's verification commands (tests, type-checking, linting) onto a server that runs them every time a change is pushed or a pull request is opened. It answers the question "does this change still pass everything?" without relying on each developer remembering to run the checks locally. In Finly, the CI server runs the same "done" gate used locally: `npm run test:all`. A failed pipeline marks the PR as red, so broken code cannot be merged.
**Example:**
```bash
# Local gate, now also enforced on the CI server
npm run test:all   # typecheck + lint + unit/contract tests
```

## Continuous Delivery / Deployment (CD)
**Definition:** The practice of automatically building and preparing the application for release after CI passes.
**Explanation:** CD builds on CI. Continuous Delivery means every change that passes CI can be released at any time (a build artifact such as an APK is produced automatically). Continuous Deployment goes further and automatically ships that build to users. They are a spectrum: CI → Continuous Delivery → Continuous Deployment. Finly currently implements CI only; a CD stage (producing an APK artifact) could be added later.
**Example:**
```text
CI (tests pass) → CD Delivery (build APK/IPA) → CD Deployment (ship to stores)
```

## Pipeline
**Definition:** The automated recipe that describes what a CI/CD system does, defined as a file (usually YAML) with jobs and steps.
**Explanation:** A pipeline is a sequence of jobs; each job is a batch of steps that run on the same machine, and each step is one command (e.g. checkout, install dependencies, run tests). If any step fails, the job fails and the change is flagged. In GitHub this file lives in `.github/workflows/`.
**Example:**
```yaml
jobs:
  test:
    steps:
      - checkout the code
      - install dependencies
      - run the tests
```

## GitHub Actions
**Definition:** GitHub's built-in CI/CD service that executes pipelines (workflows) in repositories hosted on GitHub.
**Explanation:** A workflow is a YAML file under `.github/workflows/`. Key vocabulary:
- **Trigger (`on:`)** — when the workflow runs: on push, on pull request, on a schedule, or on specific branches.
- **Job** — a group of steps that run together on one machine.
- **Runner** — the machine that executes a job (GitHub's hosted Ubuntu/macOS/Windows runners, or self-hosted).
- **Step** — a single command or action within a job.
- **Cache** — reused files (e.g. `node_modules`) between runs so dependency installs are fast.
- **Artifact** — a file produced by a run and saved for download (e.g. a test report or an APK).
- **Concurrency** — a setting that cancels superseded runs when a new commit is pushed to the same branch, saving runner minutes.
- **Status check** — the green/red result attached to a commit or PR.

**Example:**
```yaml
on:
  pull_request:
    branches: [develop, main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm ci
      - run: npm run test:all
```

## Status checks and branch protection
**Definition:** A GitHub feature that blocks merging until the required checks pass.
**Explanation:** A "required status check" makes a specific CI check a condition for merging a pull request. Two practical rules: the check must be enabled only after the workflow has run at least once (GitHub cannot require a check it has never seen), and enabling it is a manual step in the repository settings (Branches → "Require status checks to pass"), not part of the workflow file itself. Once enabled, a red pipeline physically prevents the merge.
**Example:**
```text
PR opened → CI check runs → green ✓ (mergeable) or red ✗ (blocked)
```

# Release and Distribution

## AAB (Android App Bundle)
**Definition:** Android publishing format that contains the app's code and resources, from which the store generates device-specific APKs.
**Explanation:** An AAB is what you upload to Google Play. Play then builds and signs an optimized APK per device configuration, so users download smaller files. An AAB cannot be installed directly on a phone — only APKs can be sideloaded. Finly produces an AAB with the `production` EAS profile (`android.buildType: "app-bundle"`).
**Example:**
```bash
eas build --platform android --profile production   # → output .aab (store submission)
```

## APK (Android Package)
**Definition:** The installable file format for Android apps.
**Explanation:** An APK is what taps open on a phone ("Install from unknown sources"). It is the right artifact for a GitHub Release because testers can download and install it directly. Finly produces an APK with the `preview` EAS profile (internal distribution).
**Example:**
```bash
eas build --platform android --profile preview   # → output .apk (installable, sideload)
```

## Distribution channel
**Definition:** The route through which users receive the built app (GitHub, app store, etc.).
**Explanation:** Each channel serves a different audience and expects a different artifact. A GitHub Release carries a sideloadable APK; the Google Play Store expects an AAB and handles per-device APKs itself; iOS stores use IPA files. Finly uses GitHub as its distribution channel for 2.1.
**Example:**
```text
GitHub Release → APK (sideloadable)   ·   Google Play → AAB → per-device APKs
```

## EAS Build
**Definition:** Expo's cloud build service that compiles the React Native project into native binaries (APK, AAB, IPA).
**Explanation:** EAS Build runs `expo prebuild` + Gradle/Xcode on Expo's servers and returns a signed, installable binary — no local Android Studio or signing keystore required. The `--profile` flag selects which artifact type and signing to use from `eas.json`.
**Example:**
```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview   # cloud build, download the result
```

## EAS build profiles
**Definition:** Named build configurations in `eas.json` that define the artifact type and distribution for a build.
**Explanation:** Each profile maps a build to a purpose. Finly defines three: `development` (dev-client, internal), `preview` (internal APK), and `production` (store AAB). Choosing `--profile` on the command line picks the schema and, for Android, the `android.buildType` (`apk` vs `app-bundle`).
**Example:**
```json
{
  "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview":      { "distribution": "internal" },
    "production":   { "distribution": "store", "android": { "buildType": "app-bundle" } }
  }
}
```

## Git tag
**Definition:** An immutable named pointer to a specific commit, used to mark release points.
**Explanation:** A tag (e.g. `v2.3.0`) permanently labels the exact commit that was released, so the code can be reproduced later. In Finly's git flow the tag is created on the `main` merge commit AFTER `develop` is merged, so the released code matches what ships.
**Example:**
```bash
git tag -a v2.3.0 -m "Finly 2.3.0 release"
git push origin v2.3.0
```

## GitHub Release
**Definition:** A publication tied to a tag that groups release notes and downloadable assets (APK, source) in one page.
**Explanation:** Releases are how open-source/project apps hand installable builds to users. You point a Release at a tag, write the notes, and attach binaries. GitHub also archives the source at that tag so the release is fully reproducible.
**Example:**
```text
Tag v2.3.0 → GitHub Release "Finly 2.3.0" → notes + attached Finly-preview-2.3.0.apk
```

## Release notes
**Definition:** Human-readable text attached to a Release that explains what changed in that version.
**Explanation:** Release notes summarize new features, fixes, and assets for users comparing against the previous release. They are the description field on the GitHub Release page (not a file in the repo), and are written from the roadmap/changelog highlights.
**Example:**
```markdown
## Finly 2.3.0
- Version 2.3.0 — android.versionCode 5 (updates 2.2.1 in place)
- All transactions: paged list (50 rows per page), accent-insensitive and debounced search
- Amount labels keep one fixed size per screen and never squeeze the row text
- Attached: Finly-preview-2.3.0.apk (sideload)
```

## Semantic versioning (semver)
**Definition:** Versioning scheme `MAJOR.MINOR.PATCH` where each bump has a meaning.
**Explanation:** MAJOR changes break compatibility (2.0 → new major), MINOR adds features backwards-compatibly, PATCH fixes bugs. The version also maps to Android identifiers (`versionName "2.3.0"`, `versionCode 5`) — `versionCode` is the unique integer Play uses to detect upgrades, while `versionName` is what users see.
**Example:**
```json
// app.json / android/app/build.gradle
"version": "2.3.0"      →   versionName "2.3.0", versionCode 5
```

# Databases / ORM

## Drizzle ORM
**Definition:** Lightweight, TypeScript-first SQL query builder and ORM.
**Explanation:** Drizzle lets you write typed, composable database queries in TypeScript instead of raw SQL strings. You declare tables once in a schema module and then use `db.select().from(table)`, `db.insert(table).values(...)`, `db.update(table).set(...)` and `db.delete(table)`. Finly uses it as a query builder only: migrations stay on `PRAGMA user_version`, runtime validation stays on Zod, and there is no `drizzle-kit`/codegen. Drizzle runs on both native and web because Finly plugs in its own driver adapter (see 'sqlite-proxy adapter').
**Example:**
```ts
const rows = await db
  .select()
  .from(accounts)
  .where(eq(accounts.user_id, userId))
  .orderBy(sql`is_total DESC, name COLLATE NOCASE`)
  .all();
```

## sqlite-proxy adapter
**Definition:** A Drizzle driver that executes every query through a custom callback instead of a specific database client.
**Explanation:** The callback receives `(sql, params, method)` where `method` is `'run' | 'get' | 'all' | 'values'` and must return `{ rows }`. Drizzle expects **positional arrays** (it maps result columns by index, `row[columnIndex]`), not keyed objects. Finly's adapter (`src/database/drizzle/proxy.ts`) forwards the SQL to its shared `DatabaseHandle` (expo-sqlite on native, sql.js on web) and converts each result to positional rows. A `'get'` with no row must return `{ rows: null }`. Writes must go through `'run'`: on web, `'all'`/`'get'`/`'values'` read via `getAllAsync` and never persist, while `'run'` routes to `runAsync`, which triggers the IndexedDB write at commit.
**Example:**
```ts
if (method === 'run') {
  const result = await db.runAsync(sql, ...params);
  return { rows: [{ lastInsertRowId: result.lastInsertRowId, changes: result.changes }] };
}
```

## ARIA state parity (aria-* + accessibilityState)
**Definition:** Sending a control's selected/checked/disabled state to both React Native (via `accessibilityState`) and the web DOM (via the matching `aria-*` aliases).
**Explanation:** `react-native-web`'s DOM props mapper forwards explicit `aria-*` props but **ignores `accessibilityState`**, so a `<TouchableOpacity accessibilityState={{ selected }}>` announced "selected" on VoiceOver/TalkBack yet reached the browser with no `aria-selected` — screen readers on web could not tell the active tab, checked switch or pressed filter. React Native 0.71+ supports the `aria-*` props on native too (it maps them back onto the accessibility state), so Finly passes both: the `accessibilityState` for RNTL role queries and older native behaviour, and the alias for the DOM. `src/utils/accessibility.ts` centralizes the mapping: `ariaStateFrom()` for `aria-selected`/`aria-checked`/`aria-disabled`/`aria-busy`/`aria-expanded`, and `ariaPressed()` for selectable `role="button"` controls (where `aria-selected` is not valid and RN does not type `aria-pressed`, so it is emitted on web only).
**Example:**
```tsx
<TouchableOpacity
  accessibilityRole="tab"
  accessibilityState={{ selected }}
  {...ariaStateFrom({ selected })}
/>
<TouchableOpacity
  accessibilityRole="button"
  accessibilityState={{ selected: pressed }}
  {...ariaPressed(pressed)}
/>
```

## Accessible role (`accessibilityRole`)
**Definition:** The semantic kind of a control (button, tab, header, image) exposed to assistive technology, separate from its accessible name.
**Explanation:** A label only *names* a control; without a role a screen reader announces plain text and the browser gets no `role`. `react-native-web` renders a `TouchableOpacity` as a generic element and emits `role="button"` only when `accessibilityRole` is set, so a tappable row that looks like a button is unreachable as one on web (and RNTL's `getByRole` queries cannot find it either). Finly sets the role explicitly on every interactive control; when the control also has a state, the matching `aria-*` alias is passed too (see *ARIA state parity*). Parenthetical icon glyphs are not part of the name: icon-only or icon+label controls get an explicit `accessibilityLabel` so the Ionicons text (`trash-outline`, `create-outline`) never leaks into the announcement.
**Example:**
```tsx
<TouchableOpacity accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
  <Ionicons name="trash-outline" size={18} />
  <Text>{label}</Text>
</TouchableOpacity>
```

## Debounced value
**Definition:** A value that lags behind its source until the source stops changing for a given delay.
**Explanation:** Debouncing avoids doing expensive work on every keystroke. Finly's `useDebouncedValue(value, delay, isImmediate?)` starts at the initial value (an initial search term is not delayed), applies later values after `delay`, and lets an `isImmediate` predicate bypass the wait — the transaction search uses it to clear synchronously. Both transaction lists debounce their search term by `DEBOUNCE_MS` (300 ms): `useTransactionPage` avoids re-querying the filtered set plus the tag lookup per character, and `useTransactionFilters` avoids re-filtering and re-sorting the period-bounded drill-down on every keystroke. `useDebouncedCallback` remains the tool for side effects such as duplicate-name checks.
**Example:**
```tsx
const term = useDebouncedValue(rawTerm, DEBOUNCE_MS, value => value === '');
```

## Unicode normalization for search
**Definition:** Converting both the query and the text being searched to a canonical, accent-free form before comparing them.
**Explanation:** Case folding alone is not enough in a nine-language app: `alimentacion` would miss `Alimentación`, `cafe` would miss `Café` and `strasse` would miss `Straße`. `normalizeSearchText` lowercases the text, applies `String.prototype.normalize('NFD')` and strips the combining marks in `U+0300–U+036F`, so every accented Latin letter folds to its base; ligatures that do not decompose are mapped explicitly (`ß → ss`, `œ → oe`, `æ → ae`, `ø → o`). `searchTerms` normalizes each term and `matchesAllTerms` normalizes every haystack, so all client-side search boxes share the same behaviour without touching their call sites. The only caveat is the SQL comment autocomplete (`searchComments`, `LIKE`), which remains accent-sensitive until a normalized column is added.
**Example:**
```ts
normalizeSearchText('Straße Cœur Café'); // 'strasse coeur cafe'
matchesAllTerms('alimentacion', 'Alimentación'); // true
```

## Date-only vs timestamp text comparison
**Definition:** Comparing dates stored as text, where a date without a time (`YYYY-MM-DD`) sorts *before* the same day with a time (`YYYY-MM-DD HH:MM:SS`).
**Explanation:** SQLite compares TEXT values lexicographically. Finly stores `transactions.date` as `YYYY-MM-DD HH:MM:SS`, but legacy v2.1.0 rows (and pre-normalisation backups) can be date-only; `'2026-10-05' >= '2026-10-05 00:00:00'` is false, so the row disappeared from a period starting that day. `src/utils/dbDates.ts` normalizes the comparison boundaries instead of rewriting data: `dbDayStart()` keeps the date part for the start, and `dbDayEnd()` turns a date-only end into `23:59:59` (a full timestamp is untouched). The same helpers are used by the SQL conditions and the client-side filter, and the range remains sargable for `idx_transactions_date`.
**Example:**
```ts
if (filters.start_date) conditions.push(gte(transactions.date, dbDayStart(filters.start_date)));
if (filters.end_date) conditions.push(lte(transactions.date, dbDayEnd(filters.end_date)));
```

## Language subscription (`useLanguage`)
**Definition:** Reading the configured UI language from React state so a component re-renders when the user changes it.
**Explanation:** `t()` returns the module-level language object and does not subscribe to anything. A component that calls it once — or a navigation header option captured at mount — keeps the old strings until something else re-renders it (that is why the drawer hamburger stayed in the previous language after a switch). `useLanguage()` returns `config.language` from `ConfigContext`, and `tFor(language)` resolves that language without touching the active module language; together they follow a live switch and the first render after a restart. Screens that call `t()` directly usually re-render because they also consume the config; leaf header components must subscribe explicitly.
**Example:**
```tsx
const language = useLanguage();
return <DrawerMenuButton accessibilityLabel={tFor(language).home_open_menu} />;
```

## SQL aggregation instead of loading rows
**Definition:** Computing totals or per-group sums in the database (`GROUP BY`) and sending only the grouped result to the client, instead of fetching every row and reducing it in JavaScript.
**Explanation:** Home used to load every transaction of the selected period (plus its tag links) just to sum categories for the chart, so the cost grew with the period length. `transactionRepo.categoryTotals` now applies the account/date/tag conditions in SQL and groups `SUM(amount)` by type and category; `useAppFilters` only merges the grouped totals with the category metadata. The aggregate returns both types in one query, so switching Expense/Income does not query again. The tag filter uses subqueries (`IN`/`NOT EXISTS`) rather than joins, so a transaction with several tags is counted once.
**Example:**
```ts
const totals = await transactionRepo.categoryTotals(accountId, start, end, tagIds);
const expenses = totals.get(TRANSACTION_TYPES.expense) ?? new Map<number, number>();
```

## `hitSlop` is not a web touch target
**Definition:** `hitSlop` extends a React Native touch area beyond the view's bounds on native; on web it does nothing, because react-native-web removed it and leaves hit testing to the browser.
**Explanation:** A small icon button that reached the 44 dp target only through `hitSlop` was a 30–38 px target in the web build, which a mouse cannot aim at comfortably and which breaks the app's own `MIN_TOUCH_TARGET` rule. The calendar arrows now use a real 44 px box and negative horizontal margins (`marginHorizontal: -(44 - visualWidth) / 2`), so the element itself is the target on every platform while the visual layout (slot widths, centred date/title) stays byte-for-byte the same. Prefer this over growing the layout when a fixed slot or a narrow modal cannot absorb the extra width; keep `hitSlop` only as extra native comfort on boxes that already meet the minimum.
**Example:**
```ts
// 38 px of visual layout, 44 px of real touch box.
arrowBox: { width: 44, marginHorizontal: -3, minHeight: 44 },
```

## Icon registry (`ICONS`)
**Definition:** A typed map from semantic UI roles (`add`, `search`, `chevronForward`, `calendar`…) to the actual icon-font glyph names, so components never spell a glyph.
**Explanation:** `IconName` already restricts a glyph string to the Ionicons set, so the registry is not typo protection; it is the single place where a role's glyph is decided and changed. `ICONS` is an `as const satisfies Record<string, IconName>` map, so each token keeps its literal type. Glyph sizes follow the same split: `ICON_SIZES` (also in `src/constants/icons.ts`) maps a role to its pixel size (`meta`…`hero`), every value preserving the previous literal, and the guard rejects numeric `size`/`iconSize` inside icon components. User-selectable catalogs (`ACCOUNT_ICONS`, `CATEGORY_ICONS`) and the database seed keep literal values because those icons are persisted data, not UI roles. `tests/tooling/iconLiterals.test.ts` scans `src/` for glyphs in icon contexts (Ionicons blocks, `*Icon=` props, `icon:` fields, `emptyStateProps`) and fails outside the registry and the allowlisted catalog/seed files; `tests/tooling/iconSizes.test.ts` does the same for sizes. Both also require every token to be used.
**Example:**
```tsx
<Ionicons name={ICONS.search} size={ICON_SIZES.header} color={c.text} />
```

## Deprecated API guard
**Definition:** Linting with type information so a call to an API marked `@deprecated` in its TypeScript declaration fails the build, not just the editor.
**Explanation:** `@typescript-eslint/no-deprecated` reads the JSDoc on the resolved declaration, so it catches aliases such as Vitest's `toThrowError` ("Use `toThrow` instead") and React Navigation's deprecated object-form `navigate({ name, params })`. Finly enables it for `src/**` and `tests/**` with `parserOptions.projectService`; the Node scripts stay non-type-aware. The `pointerEvents` style property replaces the deprecated JSX prop, which a `no-restricted-syntax` selector bans so it cannot creep back. A third-party type collision (react-native-svg merging the deprecated transform `x`/`y` into `Rect`) is the one scoped suppression, with a reason.
**Example:**
```js
// eslint.config.mjs
'@typescript-eslint/no-deprecated': 'error',
```

## Version counter as a refresh signal
**Definition:** A state number bumped after a write so effects with independent queries re-run even when their own inputs did not change.
**Explanation:** Home's chart aggregate refreshes on `transactionsVersion`, but the per-category tag breakdown is a separate query whose inputs (account, period, category/tag lists) do not change after a transaction write — so its chips went stale. `AppContext` exposes `transactionsVersion` (bumped by `refresh()`, which every write path calls) and the breakdown effect depends on it. A derived list such as `activeCategories` would also change identity on unrelated refreshes; the explicit counter only moves on real data changes.
**Example:**
```ts
useEffect(() => { loadBreakdowns(); }, [period, account, transactionsVersion]);
```


