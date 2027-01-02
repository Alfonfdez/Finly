import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { type ScrollView, type TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useTagOrder } from './useTagOrder';
import {
  type TransactionType,
  CATEGORY_USAGE_WINDOW_DAYS,
  USER_ID,
  MAX_VISIBLE_CATEGORIES,
} from '../constants/types';
import { formatDateForDB } from '../utils/dbDates';
import { getDisplayCategoryName } from '../i18n';
import { categoriesOfType } from '../utils/categoryUtils';
import { parseAmountValue } from '../utils/amountInput';
import { transactionRepository, tagRepository } from '../database';
import { isTotalAccount } from '../database/helpers';
import { consumePendingCategory } from '../utils/pendingCategory';

export interface UseTransactionFieldsProps {
  initialType: TransactionType;
  initialAccountId: number | undefined;
  initialCategoryId: number | null;
  initialReorderedCategory: number | null;
  initialDay: Date;
  initialComment: string;
  initialAmount?: string;
  initialTagIds?: number[];
  resetTagsOnFirstFocus?: boolean;
  onError?: () => void;
}

/** Let the newly created category card mount before scrolling the grid to the top. */
const CATEGORY_SCROLL_DELAY_MS = 100;

export function useTransactionFields({
  initialType,
  initialAccountId,
  initialCategoryId,
  initialReorderedCategory,
  initialDay,
  initialComment,
  initialAmount,
  initialTagIds,
  resetTagsOnFirstFocus = false,
  onError,
}: UseTransactionFieldsProps) {
  const { config } = useConfig();
  const { accounts, categories, accountsWithBalance, tags: allTags, refreshTags } = useApp();
  const { sortedTags: tags } = useTagOrder(allTags);

  const selectableAccounts = useMemo(
    () => accountsWithBalance.filter(a => !isTotalAccount(a)),
    [accountsWithBalance],
  );

  const [type, setType] = useState<TransactionType>(initialType);
  const [amountRaw, setAmountRaw] = useState<string>(initialAmount ?? '');
  const [accountId, setAccountId] = useState<number | undefined>(initialAccountId);
  const [categoryId, setCategoryId] = useState<number | null>(initialCategoryId);
  const [reorderedCategory, setReorderedCategory] = useState<number | null>(initialReorderedCategory);
  const [day, setDay] = useState<Date>(initialDay);
  const [categoryUsage, setCategoryUsage] = useState<Map<number, number>>(new Map());
  const [selectedTags, setSelectedTags] = useState<number[]>(initialTagIds ?? []);
  const [comment, setComment] = useState(initialComment);

  const inputRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);
  const prevType = useRef(type);
  /** Type applied by a pending (newly created) category: the switch must not clear it. */
  const pendingTypeRef = useRef<TransactionType | null>(null);
  const isFirstFocus = useRef(true);

  useFocusEffect(useCallback(() => {
    let active = true;
    if (resetTagsOnFirstFocus && isFirstFocus.current) {
      setSelectedTags([]);
      isFirstFocus.current = false;
    }
    const pending = consumePendingCategory();
    if (pending) {
      if (pending.type !== type) {
        // The type change comes from the newly created category: the effect below must
        // not clear the category it is about to select.
        pendingTypeRef.current = pending.type;
        setType(pending.type);
      }
      setCategoryId(pending.categoryId);
      // Spec 005 §4: the category picked in "Add category" always goes to the first
      // grid position. It cannot be derived from the alphabetical AppContext order:
      // the grid ranks by 90-day per-account usage, so a category can be ranked out
      // of the visible 7 while still sitting early in the alphabetical list.
      setReorderedCategory(pending.categoryId);
      setTimeout(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
      }, CATEGORY_SCROLL_DELAY_MS);
    }
    const loadUsage = async () => {
      if (accountId === undefined) return;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - CATEGORY_USAGE_WINDOW_DAYS);
      const counts = await transactionRepository.getCategoryUsageCounts(USER_ID, type, formatDateForDB(startDate), accountId);
      if (active) setCategoryUsage(new Map(counts.map(c => [c.id, c.count])));
    };
    loadUsage().catch(onError ?? (() => {}));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onError is optional and stable; re-running would repeat the usage query
  }, [type, accountId, resetTagsOnFirstFocus]));

  useEffect(() => {
    if (prevType.current !== type) {
      prevType.current = type;
      if (pendingTypeRef.current === type) {
        // The switch came from a freshly created category of the other type: keep it.
        pendingTypeRef.current = null;
        return;
      }
      setCategoryId(null);
      setReorderedCategory(null);
    }
  }, [type]);

  const numericAmount = useMemo(() => parseAmountValue(amountRaw), [amountRaw]);

  const handleToggleTag = useCallback((id: number) => {
    setSelectedTags(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id],
    );
  }, []);

  const handleCreateTag = useCallback(async (name: string) => {
    const existing = tags.some(t => t.name.toLowerCase() === name.toLowerCase());
    if (existing) return false;
    try {
      const created = await tagRepository.create({ user_id: USER_ID, name });
      await refreshTags();
      setSelectedTags(prev => prev.includes(created.id) ? prev : [...prev, created.id]);
      return true;
    } catch {
      return false;
    }
  }, [tags, refreshTags]);

  const selectAccount = useCallback((id: number) => {
    setAccountId(id);
  }, []);

  const selectDate = useCallback((date: Date) => {
    setDay(date);
  }, []);

  const categoriesByType = useMemo(() => {
    const byType = categoriesOfType(categories, type);
    return [...byType].sort((a, b) => {
      const countA = categoryUsage.get(a.id) ?? 0;
      const countB = categoryUsage.get(b.id) ?? 0;
      if (countB !== countA) return countB - countA;
      return getDisplayCategoryName(a).localeCompare(getDisplayCategoryName(b));
    });
  }, [categories, type, categoryUsage]);
  const hasMore = categoriesByType.length > MAX_VISIBLE_CATEGORIES;

  const visibleCategories = useMemo(() => {
    if (reorderedCategory) {
      const selected = categoriesByType.find(c => c.id === reorderedCategory);
      if (selected) {
        return [selected, ...categoriesByType.filter(c => c.id !== reorderedCategory)].slice(0, MAX_VISIBLE_CATEGORIES);
      }
    }
    return categoriesByType.slice(0, MAX_VISIBLE_CATEGORIES);
  }, [categoriesByType, reorderedCategory]);

  const selectedAccount = useMemo(() => accounts.find(a => a.id === accountId), [accounts, accountId]);

  return {
    type, setType,
    amountRaw, setAmountRaw,
    accountId,
    categoryId, setCategoryId,
    day, setDay,
    selectedTags,
    comment, setComment,
    numericAmount,
    selectableAccounts,
    selectedAccount,
    visibleCategories,
    hasMore,
    handleToggleTag,
    handleCreateTag,
    selectAccount,
    selectDate,
    inputRef,
    scrollRef,
    config,
    tags,
  };
}
