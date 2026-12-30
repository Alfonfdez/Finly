import { useMemo, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { CONTROLS_GROUP_TOP_GAP, BORDER_WIDTH, PILL_RADIUS } from '../components/componentStyles';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useBalanceVisibility } from '../hooks/useBalanceVisibility';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useRecurringRuleNames } from '../hooks/useRecurringRuleNames';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { useTransactionListScreen } from '../hooks/useTransactionListScreen';
import { ROUTES, PERIODS, TRANSACTION_SORT_SCOPES, type RootStackParamList, type NavigationProp, type IconName } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { Transaction } from '../database/types';
import { transactionRepository } from '../database';
import { formatSignedCurrency, HIDDEN_BALANCE } from '../utils/currencyFormat';
import { formatDateLong, getMonthName } from '../utils/dateFormat';
import { parseDbDate } from '../utils/dbDates';
import { netTransactionTotal } from '../utils/calculator';
import { withAlpha } from '../utils/color';
import { showErrorAlert } from '../utils/errors';
import { isWeb } from '../utils/platform';
import { getDisplayCategoryName, t } from '../i18n';
import AccountTrigger from '../components/AccountTrigger';
import AmountText from '../components/AmountText';
import EyeToggle from '../components/EyeToggle';
import SortToggle, { transactionSortFields } from '../components/SortToggle';
import SortRow from '../components/SortRow';
import RecurringViewChip from '../components/RecurringViewChip';
import Fab from '../components/Fab';
import SelectSearchHeader from '../components/SelectSearchHeader';
import TransactionListBody from '../components/TransactionListBody';
import LoadErrorState from '../components/LoadErrorState';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_BADGE } from '../constants/alpha';

type TransactionsRouteProp = RouteProp<RootStackParamList, 'Transactions'>;

export default function TransactionsScreen() {
  const navigation = useNavigation<NavigationProp<'Transactions'>>();
  const route = useRoute<TransactionsRouteProp>();
  const { categories, categoriesById, accounts, activeAccount, accountsWithBalance, tags, loading: appLoading, refresh } = useApp();
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);
  const labels = t();
  const recurringNames = useRecurringRuleNames();

  const categoryId = route.params?.categoryId;
  const startDate = route.params?.startDate;
  const endDate = route.params?.endDate;
  const tagIds = route.params?.tagIds;

  const loadTransactions = useCallback(async () => {
    const query: { category_id?: number; start_date?: string; end_date?: string } = {};
    if (categoryId) query.category_id = categoryId;
    if (startDate) query.start_date = startDate;
    if (endDate) query.end_date = endDate;
    return await transactionRepository.list(query);
  }, [categoryId, startDate, endDate]);

  const {
    data: allTransactions, setData, loading, error, retry,
  } = useFocusLoad(loadTransactions, [] as Transaction[]);

  const select = useSelectAndSearch<number>();

  const {
    searchText,
    selectMode, selectedIds,
    toggleItem, exitSelectMode,
  } = select;

  const list = useTransactionListScreen({
    navigation,
    selectMode,
    toggleItem,
    selectedIds,
    exitSelectMode,
    searchText,
    loadTransactions,
    setTransactions: setData,
    filters: {
      transactions: allTransactions,
      accounts,
      activeAccount,
      categoriesById,
      recurringNames,
      tags,
      tagsLoaded: !appLoading,
      searchLanguage: config.language,
      initialTagIds: tagIds ?? [],
      onError: () => showErrorAlert(),
      sortScope: TRANSACTION_SORT_SCOPES.transactions,
    },
    deleteFn: (ids) => transactionRepository.deleteMany(ids),
    onAfterDelete: refresh,
  });
  const { filters, visibleIds } = list;

  useSelectableList({
    navigation, select, visibleIds,
    showHeader: !loading && filters.sections.length > 0,
    ready: !loading && !appLoading,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  const category = categories.find(ct => ct.id === categoryId);

  const categoryTotal = useMemo(() => {
    return netTransactionTotal(filters.filtered);
  }, [filters.filtered]);

  const periodLabel = useMemo(() => {
    const period = route.params?.period ?? PERIODS.day;
    const lang = config.language;
    const start = startDate ? parseDbDate(startDate) : null;
    const end = endDate ? parseDbDate(endDate) : null;
    if (!start) return null;
    const typeLabel = period === PERIODS.custom ? labels.period_period : labels[`period_${period}`];

    if (period === PERIODS.year) {
      return `${typeLabel} · ${start.getFullYear()}`;
    }
    if (period === PERIODS.month) {
      return `${typeLabel} · ${getMonthName(start.getMonth() + 1)} ${start.getFullYear()}`;
    }
    if (period === PERIODS.custom && end) {
      return `${typeLabel} · ${formatDateLong(start, lang)} – ${formatDateLong(end, lang)}`;
    }
    if (period === PERIODS.week && end) {
      return `${typeLabel} · ${formatDateLong(start, lang)} – ${formatDateLong(end, lang)}`;
    }
    return `${typeLabel} · ${formatDateLong(start, lang)}`;
  }, [route.params?.period, startDate, endDate, config.language, labels]);

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <TransactionListBody
        list={list}
        select={select}
        categoriesById={categoriesById}
        recurringNames={recurringNames}
        loading={loading}
        tags={tags}
        accountsWithBalance={accountsWithBalance}
        onSelectAccount={filters.selectAccount}
        emptyIcon={ICONS.document}
        emptyMessage={labels.transactions_empty}
        header={category ? (
          <View style={[styles.categoryInfo, { borderBottomColor: c.border }]}>
            <View style={styles.categoryRow}>
              <View style={[styles.categoryIcon, { backgroundColor: withAlpha(category.color, ALPHA_BADGE) }]}>
                <Ionicons name={category.icon as IconName} size={ICON_SIZES.header} color={category.color} />
              </View>
              <Text style={[styles.categoryName, { color: c.text, fontSize: fs(FONT_SIZES.title) }]} numberOfLines={2}>
                {getDisplayCategoryName(category)}
              </Text>
            </View>
            <View style={styles.categoryTotalRow}>
              <AmountText
                text={isBalanceHidden ? HIDDEN_BALANCE : formatSignedCurrency(categoryTotal, config.currency, config.decimalSeparator)}
                size={fs(FONT_SIZES.balance)}
                color={isBalanceHidden ? c.textSecondary : categoryTotal >= 0 ? c.green : c.red}
                style={styles.categoryTotal}
              />
              <EyeToggle isHidden={isBalanceHidden} onToggle={toggleReveal} color={c.textSecondary} />
            </View>
            {periodLabel ? (
              <Text style={[styles.categoryPeriod, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
                {periodLabel}
              </Text>
            ) : null}
          </View>
        ) : undefined}
        controls={
          <>
            <AccountTrigger
              accountId={filters.selectedAccountId}
              accounts={accountsWithBalance}
              onPress={filters.openAccountModal}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={isWeb}
              style={[styles.controlsRow, CONTROLS_GROUP_TOP_GAP]}
              contentContainerStyle={[styles.controlsRowContent, isWeb && styles.controlsRowWebContent]}
            >
              <RecurringViewChip value={filters.recurringView} onChange={filters.setRecurringView} />
            </ScrollView>
            <SortRow>
              <SortToggle
                fields={transactionSortFields(labels)}
                sortBy={filters.sortBy}
                direction={filters.sortDirection}
                onToggleSort={filters.handleToggleSort}
                onToggleDirection={filters.handleToggleDirection}
              />
            </SortRow>
          </>
        }
        fab={
          <Fab
            onPress={() => navigation.navigate(ROUTES.addTransaction, { type: route.params?.type })}
            accessibilityLabel={labels.home_add}
          />
        }
      />
    </ScreenShell>
  );
}

const CATEGORY_AVATAR_SIZE = 28;

const styles = StyleSheet.create({
  categoryInfo: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  categoryIcon: {
    width: CATEGORY_AVATAR_SIZE,
    height: CATEGORY_AVATAR_SIZE,
    borderRadius: PILL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  categoryName: { fontWeight: FONT_WEIGHTS.semibold },
  categoryTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryTotal: { fontWeight: FONT_WEIGHTS.bold },
  categoryPeriod: { marginTop: SPACING.xxs, textAlign: 'center' },
  controlsRow: {
    alignSelf: 'stretch',
  },
  controlsRowContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  controlsRowWebContent: {
    paddingBottom: SPACING.sm,
  },
});
