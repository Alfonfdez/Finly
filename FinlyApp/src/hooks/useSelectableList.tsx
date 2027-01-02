import { useEffect, type ReactNode } from 'react';
import { useSelectableScreen } from './useSelectableScreen';
import type { SelectAndSearchController } from './useSelectAndSearch';

interface UseSelectableListOptions<T extends number | string> {
  /** Anything with `setOptions` (the screens pass their typed navigation). */
  navigation: { setOptions: (opts: Record<string, unknown>) => void };
  /** Controller from `useSelectAndSearch`, created by the screen. */
  select: SelectAndSearchController<T>;
  /** IDs currently visible under the active filters. Hidden selections are pruned. */
  visibleIds: readonly T[];
  showHeader: boolean;
  /** Skip reconciling while the list is still loading (default true). */
  ready?: boolean;
  /** Header buttons rendered by the screen (e.g. `SelectSearchHeader`). */
  headerRight: () => ReactNode;
}

/**
 * Wires the selection behaviour shared by the list screens: the header actions
 * and the reconciliation that drops selected IDs hidden by a filter.
 *
 * It does not create the controller: each screen filters its list by
 * `select.searchText` before `visibleIds` exists, so the screen owns
 * `useSelectAndSearch` and passes the controller in. The header node also comes
 * from the screen, because a hook may not depend on the component layer.
 */
export function useSelectableList<T extends number | string>({
  navigation,
  select,
  visibleIds,
  showHeader,
  ready = true,
  headerRight,
}: UseSelectableListOptions<T>) {
  const { selectMode, searchActive, reconcileSelection } = select;

  useSelectableScreen({
    navigation,
    showHeader,
    selectMode,
    searchActive,
    headerRight,
  });

  useEffect(() => {
    if (!ready) return;
    reconcileSelection(visibleIds);
  }, [ready, visibleIds, reconcileSelection]);
}
