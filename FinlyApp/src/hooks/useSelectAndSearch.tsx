import { useState, useCallback } from 'react';

export type SelectAndSearchController<T extends number | string = number> = ReturnType<typeof useSelectAndSearch<T>>;

export function useSelectAndSearch<T extends number | string = number>() {
  const [searchActive, setSearchActive] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<T>>(new Set());

  const toggleItem = useCallback((id: T) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const allSelected = useCallback(
    (ids: T[]) => ids.length > 0 && ids.every((id) => selectedIds.has(id)),
    [selectedIds],
  );

  const toggleSelectAll = useCallback((ids: T[]) => {
    setSelectedIds((prev) =>
      ids.length > 0 && ids.every((id) => prev.has(id)) ? new Set() : new Set(ids),
    );
  }, []);

  const reconcileSelection = useCallback((visibleIds: readonly T[]) => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const visible = new Set(visibleIds);
      const next = new Set<T>();
      for (const id of prev) {
        if (visible.has(id)) next.add(id);
      }
      return next.size === prev.size ? prev : next;
    });
  }, []);

  const exitSelectMode = useCallback(() => {
    setSelectedIds(new Set());
    setSelectMode(false);
  }, []);

  const toggleSelectMode = useCallback(() => {
    const next = !selectMode;
    setSelectMode(next);
    if (!next) setSelectedIds(new Set());
  }, [selectMode]);

  const toggleSearch = useCallback(() => {
    setSearchActive((prev) => !prev);
    setSearchText('');
  }, []);

  const closeSearch = useCallback(() => {
    setSearchActive(false);
    setSearchText('');
  }, []);

  return {
    searchActive,
    searchText,
    setSearchText,
    selectMode,
    setSelectMode,
    selectedIds,
    toggleItem,
    allSelected,
    toggleSelectAll,
    reconcileSelection,
    exitSelectMode,
    toggleSelectMode,
    toggleSearch,
    closeSearch,
  };
}
