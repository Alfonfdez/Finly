import { useEffect, useState } from 'react';
import { transactionRepository } from '../database';
import type { Tag } from '../database/types';

/** Transactions per tag, refreshed when tags or transaction data change. */
export function useTagUsage(tags: Tag[], transactionsVersion: number): Map<number, number> {
  const [usage, setUsage] = useState<Map<number, number>>(new Map());

  useEffect(() => {
    let active = true;
    const ids = tags.map(tag => tag.id);
    if (ids.length === 0) {
      setUsage(new Map());
      return;
    }
    transactionRepository.countByTagIdsMap(ids)
      .then(map => {
        if (!active) return;
        setUsage(new Map(Object.entries(map).map(([id, count]) => [Number(id), count])));
      })
      .catch(() => { if (active) setUsage(new Map()); });
    return () => { active = false; };
  }, [tags, transactionsVersion]);

  return usage;
}
