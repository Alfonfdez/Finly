import { useState, useMemo } from 'react';
import { t } from '../i18n';
import { categoryRepository, recurringRepository, transactionRepository } from '../database';
import { type NavigationProp } from '../constants/types';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { useBusyGuard } from './useBusyGuard';
import type { Category } from '../database/types';

interface Params {
  category: Category | undefined;
  categoryId: number;
  categories: Category[];
  navigation: NavigationProp<'ModifyCategory'>;
  run: ReturnType<typeof useBusyGuard>['run'];
  deferredRefreshCategories: () => void;
  deferredRefresh: () => void;
}

export function useCategoryDeleteFlow({
  category,
  categoryId,
  categories,
  navigation,
  run,
  deferredRefreshCategories,
  deferredRefresh,
}: Params) {
  const labels = t();

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectModalVisible, setSelectModalVisible] = useState(false);
  const [targetCategoryId, setTargetCategoryId] = useState<number | null>(null);
  const [deleteCounts, setDeleteCounts] = useState<{ tx: number; rules: number } | null>(null);
  const [deleteCountsUnknown, setDeleteCountsUnknown] = useState(false);

  const sameTypeCategories = useMemo(() => {
    if (!category) return [];
    return categories.filter(cat => cat.type === category.type && cat.id !== category.id);
  }, [categories, category]);

  /** The last category of its type can't be deleted (an income/expense needs one). */
  const isLastOfType = sameTypeCategories.length === 0;
  const deleteHasTransactions = deleteCountsUnknown || (deleteCounts?.tx ?? 0) > 0;
  const deleteHasRules = deleteCountsUnknown || (deleteCounts?.rules ?? 0) > 0;
  const deleteRemovesData = deleteHasTransactions || deleteHasRules;
  const deleteSubjectSubtitle = deleteCounts
    ? labels.categories_bulk_move_data(deleteCounts.tx, deleteCounts.rules) || undefined
    : undefined;

  const handleDeletePress = async () => {
    if (!category || isLastOfType) return;
    try {
      const [linkedTransactions, ruleCounts] = await Promise.all([
        transactionRepository.list({ category_id: category.id }),
        recurringRepository.countByCategoryIds([category.id]),
      ]);
      setDeleteCounts({
        tx: linkedTransactions.length,
        rules: ruleCounts[category.id] ?? 0,
      });
      setDeleteCountsUnknown(false);
    } catch {
      setDeleteCounts(null);
      setDeleteCountsUnknown(true);
    }
    setDeleteModalVisible(true);
  };

  const handleMoveTransactions = () => {
    setDeleteModalVisible(false);
    setTargetCategoryId(null);
    setSelectModalVisible(true);
  };

  const handlePermanentDelete = async () => {
    if (!category) return;
    setDeleteModalVisible(false);
    await run(async () => {
      await runWithErrorAlert(async () => {
        await categoryRepository.delete(category.id);
        navigation.goBack();
        deferredRefreshCategories();
        deferredRefresh();
      }, ERROR_PREFIXES.categoryDelete);
    });
  };

  const handleSelectTarget = async () => {
    if (targetCategoryId === null || !category) return;
    await run(async () => {
      await runWithErrorAlert(async () => {
        await categoryRepository.reassignAndDelete(categoryId, targetCategoryId);
        setSelectModalVisible(false);
        navigation.goBack();
        deferredRefreshCategories();
        deferredRefresh();
      }, ERROR_PREFIXES.categoryDelete);
    });
  };

  return {
    sameTypeCategories,
    isLastOfType,
    deleteModalVisible,
    selectModalVisible,
    targetCategoryId,
    setTargetCategoryId,
    deleteHasTransactions,
    deleteHasRules,
    deleteRemovesData,
    deleteSubjectSubtitle,
    handleDeletePress,
    handleMoveTransactions,
    handlePermanentDelete,
    handleSelectTarget,
    closeDeleteModal: () => setDeleteModalVisible(false),
    closeSelectModal: () => setSelectModalVisible(false),
  };
}
