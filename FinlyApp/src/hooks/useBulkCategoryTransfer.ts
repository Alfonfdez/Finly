import { useState, useMemo } from 'react';
import { getDisplayCategoryName, t } from '../i18n';
import type { Category } from '../database/types';
import { CATEGORY_TRANSFER_TARGETS, type TransferTargetId } from '../constants/types';
import type { BulkCategoryItem } from './useCategoryBulkDelete';

interface Options {
  categories: BulkCategoryItem[];
  targets: Category[];
  decisions: Record<number, TransferTargetId | null>;
  onDecide: (categoryId: number, decision: TransferTargetId | null) => void;
}

export function useBulkCategoryTransfer({ categories, targets, decisions, onDecide }: Options) {
  const [pickerFor, setPickerFor] = useState<number | null>(null);
  const labels = t();

  const targetById = useMemo(() => {
    const map = new Map<number, Category>();
    for (const target of targets) map.set(target.id, target);
    return map;
  }, [targets]);

  const decisionLabel = (categoryId: number): string => {
    const decision = decisions[categoryId];
    if (decision === CATEGORY_TRANSFER_TARGETS.delete) return labels.categories_bulk_move_delete_option;
    if (decision === null || decision === undefined) return labels.categories_bulk_move_choose;
    const target = targetById.get(decision);
    return target ? getDisplayCategoryName(target) : labels.categories_bulk_move_choose;
  };

  const pickerCategory = pickerFor !== null ? categories.find((item) => item.category.id === pickerFor) : undefined;
  const allResolved =
    categories.length > 0 && categories.every(({ category }) => decisions[category.id] != null);
  const pickerDecision = pickerFor !== null ? (decisions[pickerFor] ?? null) : null;

  const openPicker = (categoryId: number) => setPickerFor(categoryId);
  const closePicker = () => setPickerFor(null);
  const selectTarget = (id: TransferTargetId) => {
    if (pickerFor !== null) onDecide(pickerFor, id);
  };

  return {
    pickerFor,
    openPicker,
    closePicker,
    decisionLabel,
    pickerCategory,
    pickerDecision,
    allResolved,
    selectTarget,
  };
}
