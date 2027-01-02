import { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useBalanceVisibility } from './useBalanceVisibility';
import { usePeriodNavigation } from './usePeriodNavigation';
import { useHomeTagBreakdowns } from './useHomeTagBreakdowns';
import { useTagOrder } from './useTagOrder';
import { formatDateForDB } from '../utils/dbDates';
import { resolvePeriodRange } from '../utils/dateMath';
import { ROUTES, type NavigationProp, TRANSACTION_TYPES, CHART_TYPES } from '../constants/types';

/** State, derived totals and handlers for HomeScreen. */
export function useHomeScreen(navigation: NavigationProp<'Home'>) {
  const {
    activeAccount, activeType, activePeriod, selectedDate, customDate, accountsWithBalance, activeCategories, categories,
    totalIncome, totalExpenses, totalIncomeAll, totalExpensesAll, transactionsVersion, selectAccount, changeType,
    setSelectedDate, loading, loadError, retryInitialLoad, tags, activeTagIds, toggleTagId, clearTagFilter,
  } = useApp();
  const { config, activeColors: c, updateConfig } = useConfig();
  const chartType = config.homeChartType;
  const { sortedTags } = useTagOrder(tags);

  const [modalVisible, setModalVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<number>>(new Set());
  const tagBreakdowns = useHomeTagBreakdowns({
    activeAccount,
    activeType,
    activePeriod,
    selectedDate,
    customDate,
    firstDayOfWeek: config.firstDayOfWeek,
    activeTagIds,
    tags,
    tagOrder: sortedTags,
    categories,
    transactionsVersion,
  });
  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);

  const activeBalance = activeAccount
    ? accountsWithBalance.find(a => a.id === activeAccount.id)?.balance ?? 0
    : 0;
  const total = activeBalance;
  const activeTotal = activeType === TRANSACTION_TYPES.expense ? totalExpenses : totalIncome;
  const totalColor = total >= 0 ? c.green : c.red;

  const openAccountModal = useCallback(() => setModalVisible(true), []);
  const closeAccountModal = useCallback(() => setModalVisible(false), []);
  const openCalendar = useCallback(() => setCalendarVisible(true), []);
  const closeCalendar = useCallback(() => setCalendarVisible(false), []);

  const handleCategoryPress = useCallback((category: { id: number }) => {
    const { start, end } = resolvePeriodRange(activePeriod, selectedDate, customDate, config.firstDayOfWeek);
    navigation.navigate(ROUTES.transactions, {
      categoryId: category.id,
      type: activeType,
      period: activePeriod,
      startDate: formatDateForDB(start),
      endDate: formatDateForDB(end),
      tagIds: activeTagIds.length > 0 ? activeTagIds : undefined,
    });
  }, [navigation, activeType, activePeriod, customDate, selectedDate, activeTagIds, config.firstDayOfWeek]);

  const handleToggleChart = useCallback(() => {
    updateConfig({
      homeChartType: chartType === CHART_TYPES.donut ? CHART_TYPES.bar : CHART_TYPES.donut,
    });
  }, [chartType, updateConfig]);

  const handleToggleExpand = useCallback((categoryId: number) => {
    setExpandedCategoryIds(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  }, []);

  const { handlePeriodChange, handleRangeChange } = usePeriodNavigation(openCalendar);

  const handleDateChange = useCallback((date: Date) => {
    setSelectedDate(date);
    setCalendarVisible(false);
  }, [setSelectedDate]);

  const handleAccountSelect = useCallback((id: number) => {
    const account = accountsWithBalance.find(a => a.id === id);
    if (account) selectAccount(account);
    setModalVisible(false);
  }, [selectAccount, accountsWithBalance]);

  return {
    activeAccount,
    activeType,
    activePeriod,
    selectedDate,
    customDate,
    accountsWithBalance,
    activeCategories,
    totalIncomeAll,
    totalExpensesAll,
    loading,
    loadError,
    retryInitialLoad,
    tags: sortedTags,
    activeTagIds,
    toggleTagId,
    clearTagFilter,
    chartType,
    total,
    activeTotal,
    totalColor,
    isBalanceHidden,
    toggleReveal,
    tagBreakdowns,
    expandedCategoryIds,
    modalVisible,
    calendarVisible,
    changeType,
    openAccountModal,
    closeAccountModal,
    openCalendar,
    closeCalendar,
    handleCategoryPress,
    handleToggleChart,
    handleToggleExpand,
    handlePeriodChange,
    handleDateChange,
    handleRangeChange,
    handleAccountSelect,
  };
}
