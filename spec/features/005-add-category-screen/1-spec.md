# 005 — Add Category Page

- **Objective**
Screen accessible from the "More" button in the categories section of `AddTransactionScreen` that allows the user to view the categories of the active type (expense or income) and select one to add it to the transaction. All texts are multilingual (en/es/ca/gl/eu/fr/de/pt/it).

---

## Functional Requirements

### 1. Access and Navigation

- The screen is accessed from the "More" button in the categories section of `AddTransactionScreen`.
- The screen has a back button (left arrow) in the header to return to `AddTransactionScreen`.
- The header title is "Add category" (multilingual).

### 2. Category Types to Display

- The screen receives the active type from the previous screen (`AddTransactionScreen`): "expense" or "income".
- Only categories matching the active type are displayed.
- If the user switches tabs in `AddTransactionScreen` and reopens "Add category", the categories for the new type are displayed.

### 3. Search

- A search icon is shown in the header right when the type has more than one category.
- Pressing the search icon reveals the input below the title and focuses it; pressing the icon again closes the search.
- The input has placeholder "Search category" (multilingual).
- To the right of the input, an "x" button clears the search, closes the input and restores the full grid without selecting a category.

**Search Logic:**
- Search is by characters contained in the category name.
- Case- and accent-insensitive.
- Example: typing "d" shows all categories containing the letter "d" in their name.
- Example: typing "du" shows only categories containing both letters "d" and "u" (in any order).
- If there are no matches, a "search not found" icon is shown with the text "Nothing found" (multilingual).

### 4. Category Grid

- Below the title bar (and the search bar when open), the active type categories are displayed in a 4-column × N-row grid.
- Each category is displayed as: icon with category color background + name below.
- The grid is vertically scrollable if there are many categories.
- When pressing a category, navigation returns to `AddTransactionScreen` with the selected category as the first category in the categories grid.
- The selected category is always pinned to the first grid position, even when it ranks outside the 7 most-used categories for the current account (the grid ranks by 90-day per-account usage, so a category picked here can be one the grid would otherwise hide behind "More").

### 5. Counter, Sort and Usage

- A counter below the search bar shows the active type total out of the maximum, e.g. "21 of 30 categories" (`categories_counter`).
- A `SortToggle` sits below the counter with **Name** and **Usage** fields. Name is alphabetical; Usage is lifetime transaction count. Others/Other stay last in both modes; ties break by display name.
- The Add category default is **Usage descending**. The chosen field and direction are persisted independently from the Categories screen (`addCategorySortBy` / `addCategorySortDirection`).
- Each tile shows its lifetime transaction count as the same small badge used on the Categories screen; a zero count hides the badge and the accessibility label appends the count.
- Search filters the sorted active-type list; the counter continues to show the total type count.

### 6. "Create" Button

- In the last position of the grid, a "Create" button (multilingual) with a "+" icon is displayed.
- When pressing the "Create" button, navigation goes to the "Create category" screen (006) with the active type and `fromTransaction: true`, so the type stays locked to the transaction.
- When the type already has 30 categories (`MAX_CATEGORIES_PER_TYPE`), the "Create" button is hidden and the message "Maximum of 30 categories per type reached" (reuse `create_cat_error_limit`) is shown below the grid, so the user understands why the button is missing.
- The "Create category" screen (006) keeps its own guard (Add button disabled + message) as a safety net for other entry points.

---

## Non-Functional Requirements

- **Multilingual**: all visible texts (titles, placeholders, buttons, error messages) must use `t()` from the existing i18n system. No hardcoded strings are allowed.
- **Configuration**: the screen must use `useConfig().coloresActivos` for colors (not hardcoded).
- **Text**: the screen must use `useFontSize()` for text scaling.
- **Navigation**: the screen is added to the `HomeStack` in `AppNavigator.tsx`.
- **Persistence**: categories are loaded from the existing repository (native SQLite, sql.js + IndexedDB on web).

---

## Acceptance Criteria

- [x] The "More" button in `AddTransactionScreen` navigates to the add category screen.
- [x] The header shows a back arrow and title "Add category" in the active language.
- [x] Only categories of the active type (expense or income) are displayed.
- [x] The header shows a search icon when there is more than one category and hides it otherwise.
- [x] Pressing the search icon reveals and focuses the input below the title; pressing it again closes the search.
- [x] Search filters categories by characters contained in the name (case- and accent-insensitive).
- [x] If there are no matches, a "search not found" icon + "Nothing found" is displayed.
- [x] The "x" button clears and closes the search without selecting a category.
- [x] A counter shows the active type total out of the maximum.
- [x] Name/Usage sorting works, Usage is the default descending order, Others/Other stay last, and the choice persists independently from Categories.
- [x] Each tile shows its lifetime usage count when greater than zero.
- [x] Categories are displayed in a 4×N grid with icon and name.
- [x] The "Create" button is in the last position of the grid.
- [x] When the type has 30 categories, the "Create" button is hidden and "Maximum of 30 categories per type reached" is shown below the grid.
- [x] When pressing a category, navigation returns to `AddTransactionScreen` with that category selected.
- [x] The selected category always appears selected in the first grid position, including categories outside the 7 most-used ones.
- [x] All texts change when switching language in settings.
- [x] The screen respects the active theme (dark/light).
- [x] The screen respects the configured text size.
