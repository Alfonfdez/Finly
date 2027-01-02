import { useCallback, useMemo } from 'react';
import { View, SectionList, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { LIST_BOTTOM_FAB_PADDING } from '../../constants/layout';
import { TEST_IDS } from '../../constants/testIds';
import { SORT_BY, type IconName } from '../../constants/types';
import type { Category, Tag, Transaction } from '../../database/types';
import type { useTransactionListScreen } from '../../hooks/useTransactionListScreen';
import type { useSelectAndSearch } from '../../hooks/useSelectAndSearch';
import { sortTagRowsByRank, tagRankById } from '../../utils/tagSort';
import EmptyState, { emptyStateProps } from '../EmptyState';
import ListOrEmpty from '../ListOrEmpty';
import { TransactionRow, TransactionDateHeader } from '../TransactionGroup';
import { SPACING } from '../../constants/spacing';

type ListController = ReturnType<typeof useTransactionListScreen>;
type SelectController = ReturnType<typeof useSelectAndSearch<number>>;

export interface ListPagination {
  hasMore: boolean;
  loadingMore: boolean;
  onEndReached: () => void;
}

interface Props {
  list: ListController;
  select: SelectController;
  categoriesById: Map<number, Category>;
  recurringNames: Map<number, string>;
  tagOrder: Tag[];
  loading: boolean;
  emptyIcon: IconName;
  emptyMessage: string;
  pagination?: ListPagination;
}

export default function TransactionListContent({
  list,
  select,
  categoriesById,
  recurringNames,
  tagOrder,
  loading,
  emptyIcon,
  emptyMessage,
  pagination,
}: Props) {
  const { activeColors: c } = useConfig();

  const {
    filters, keyExtractor, handleTransactionPress,
  } = list;
  const { searchActive, searchText, selectMode, selectedIds } = select;
  const isSearching = searchActive && !!searchText.trim();
  const tagRank = useMemo(() => tagRankById(tagOrder), [tagOrder]);

  const renderItem = useCallback(({ item }: { item: Transaction }) => {
    const tags = filters.tagsByTransaction.get(item.id);
    return (
      <TransactionRow
        tx={item}
        category={categoriesById.get(item.category_id)}
        tags={tags ? sortTagRowsByRank(tags, tagRank) : undefined}
        recurringName={item.recurring_rule_id != null ? recurringNames.get(item.recurring_rule_id) : undefined}
        onPress={handleTransactionPress}
        selectMode={selectMode}
        selected={selectedIds.has(item.id)}
        showDate={filters.sortBy === SORT_BY.amount}
      />
    );
  }, [categoriesById, filters.tagsByTransaction, filters.sortBy, recurringNames, handleTransactionPress, selectMode, selectedIds, tagRank]);

  const renderSectionHeader = useCallback(({ section }: { section: { date: string } }) => (
    <TransactionDateHeader date={section.date} />
  ), []);

  const listFooter = pagination?.loadingMore ? (
    <View style={styles.loadingMore}>
      <ActivityIndicator testID={TEST_IDS.listLoadingMore} color={c.primary} />
    </View>
  ) : null;

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator testID={TEST_IDS.listLoading} color={c.primary} />
      </View>
    );
  }

  return (
    <ListOrEmpty
      empty={filters.sections.length === 0}
      emptyState={<EmptyState {...emptyStateProps(isSearching, emptyIcon, emptyMessage)} />}
    >
      {filters.sortBy === SORT_BY.amount ? (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={filters.filtered}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          initialNumToRender={12}
          windowSize={7}
          onEndReached={pagination?.onEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={listFooter}
        />
      ) : (
        <SectionList
          contentContainerStyle={styles.listContent}
          sections={filters.sections}
          keyExtractor={keyExtractor}
          renderSectionHeader={renderSectionHeader}
          renderItem={renderItem}
          stickySectionHeadersEnabled={false}
          initialNumToRender={12}
          windowSize={7}
          onEndReached={pagination?.onEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={listFooter}
        />
      )}
    </ListOrEmpty>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: { ...LIST_BOTTOM_FAB_PADDING },
  loadingMore: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
});
