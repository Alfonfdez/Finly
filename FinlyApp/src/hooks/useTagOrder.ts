import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { sortTags, tagRankById } from '../utils/tagSort';
import type { Tag } from '../database/types';

/** Tags in the user's Tags-screen order, shared by every tag list surface. */
export function useTagOrder(tags: Tag[]) {
  const { config } = useConfig();
  const { tagUsage } = useApp();
  const sortedTags = useMemo(
    () => sortTags(tags, config.tagsSortBy, config.tagsSortDirection, tagUsage),
    [tags, config.tagsSortBy, config.tagsSortDirection, tagUsage],
  );
  const rankById = useMemo(() => tagRankById(sortedTags), [sortedTags]);
  return { sortedTags, rankById };
}
