import { useEffect, useMemo, useState } from 'react';
import { formatDateForDB } from '../utils/dbDates';
import { resolvePeriodRange } from '../utils/dateMath';
import { transactionRepository as transactionRepo } from '../database';
import { isTotalAccount } from '../database/helpers';
import { categoriesOfType } from '../utils/categoryUtils';
import { isUntaggedTag } from '../utils/tagFilter';
import { sortTagRowsByRank, tagRankById } from '../utils/tagSort';
import { ERROR_PREFIXES, logError } from '../utils/errors';
import type { Account, Category, Tag } from '../database/types';
import type { FirstDay, Period, TransactionType } from '../constants/types';

export type TagBreakdown = {
  tag_id: number;
  name: string;
  total: number;
};

interface Params {
  activeAccount: Account | null;
  activeType: TransactionType;
  activePeriod: Period;
  selectedDate: Date;
  customDate: { start: Date; end: Date };
  firstDayOfWeek: FirstDay;
  activeTagIds: number[];
  tags: Tag[];
  tagOrder: Tag[];
  categories: Category[];
  transactionsVersion: number;
}

export function useHomeTagBreakdowns({
  activeAccount,
  activeType,
  activePeriod,
  selectedDate,
  customDate,
  firstDayOfWeek,
  activeTagIds,
  tags,
  tagOrder,
  categories,
  transactionsVersion,
}: Params) {
  const [tagBreakdowns, setTagBreakdowns] = useState<Map<number, TagBreakdown[]>>(new Map());

  useEffect(() => {
    if (!activeAccount || categories.length === 0) {
      setTagBreakdowns(new Map());
      return;
    }
    const currentAccount = activeAccount;
    const categoryIds = categoriesOfType(categories, activeType).map(cat => cat.id);
    let active = true;

    async function loadTagBreakdowns() {
      const dates = resolvePeriodRange(activePeriod, selectedDate, customDate, firstDayOfWeek);

      try {
        const data = await transactionRepo.breakdownByCategoriesAndTags(
          isTotalAccount(currentAccount) ? null : currentAccount.id,
          categoryIds,
          activeType,
          formatDateForDB(dates.start),
          formatDateForDB(dates.end),
          activeTagIds.length > 0 ? activeTagIds : undefined,
        );

        if (!active) return;
        const breakdowns = new Map<number, TagBreakdown[]>();
        for (const [catId, rows] of data) {
          const filtered = tags.length > 0 ? rows : rows.filter(d => !isUntaggedTag(d.tag_id));
          if (filtered.length > 0) breakdowns.set(catId, filtered);
        }
        setTagBreakdowns(breakdowns);
      } catch (error) {
        logError(ERROR_PREFIXES.tagBreakdownsLoad, error);
        if (active) setTagBreakdowns(new Map());
      }
    }

    loadTagBreakdowns();
    return () => { active = false; };
    // The breakdown is a separate query: the chart aggregate refreshes on
    // `transactionsVersion`, while the reference category/tag lists do not change.
  }, [activeAccount, categories, activeType, activePeriod, selectedDate, customDate, activeTagIds, tags, firstDayOfWeek, transactionsVersion]);

  return useMemo(() => {
    if (tagOrder.length === 0) return tagBreakdowns;
    const rankById = tagRankById(tagOrder);
    const ordered = new Map<number, TagBreakdown[]>();
    for (const [categoryId, rows] of tagBreakdowns) {
      ordered.set(categoryId, sortTagRowsByRank(rows, rankById));
    }
    return ordered;
  }, [tagBreakdowns, tagOrder]);
}
