import { TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useHomeScreen } from '../hooks/useHomeScreen';
import { ROUTES, type NavigationProp, CHART_TYPES } from '../constants/types';
import { t } from '../i18n';
import AccountModal from '../components/AccountModal';
import TabBar, { typeTabs } from '../components/TabBar';
import PeriodTabs from '../components/PeriodTabs';
import CalendarPicker from '../components/CalendarPicker';
import DonutChart from '../components/DonutChart';
import BarChart from '../components/BarChart';
import CategoryList from '../components/CategoryList';
import TagFilterBar from '../components/TagFilterBar';
import Fab from '../components/Fab';
import HomeHeader from '../components/HomeHeader';
import ScreenShell from '../components/ScreenShell';
import ScreenLoading from '../components/ScreenLoading';
import LoadErrorState from '../components/LoadErrorState';
import { PRESSED_OPACITY } from '../components/componentStyles';
import { SPACING } from '../constants/spacing';

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp<'Home'>>();
  const labels = t();
  const {
    activeAccount, activeType, activePeriod, selectedDate, customDate, accountsWithBalance, activeCategories,
    totalIncomeAll, totalExpensesAll, loading, loadError, retryInitialLoad, tags, activeTagIds, toggleTagId,
    clearTagFilter, chartType, total, activeTotal, totalColor, isBalanceHidden, toggleReveal, tagBreakdowns,
    expandedCategoryIds, modalVisible, calendarVisible, changeType, openAccountModal, closeAccountModal,
    openCalendar, closeCalendar, handleCategoryPress, handleToggleChart, handleToggleExpand, handlePeriodChange,
    handleDateChange, handleRangeChange, handleAccountSelect,
  } = useHomeScreen(navigation);

  if (loadError) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retryInitialLoad} />
      </ScreenShell>
    );
  }

  if (loading || !activeAccount) {
    return (
      <ScreenShell>
        <ScreenLoading />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <HomeHeader
        activeAccount={activeAccount}
        isBalanceHidden={isBalanceHidden}
        onToggleReveal={toggleReveal}
        total={total}
        totalColor={totalColor}
        totalIncomeAll={totalIncomeAll}
        totalExpensesAll={totalExpensesAll}
        onOpenAccountModal={openAccountModal}
      />

      <TabBar
        tabs={typeTabs(labels)}
        active={activeType}
        onChange={changeType}
      />
      <PeriodTabs active={activePeriod} onChange={handlePeriodChange} />
      <CalendarPicker
        period={activePeriod}
        date={selectedDate}
        onDateChange={handleDateChange}
        onRangeChange={handleRangeChange}
        rangeStart={customDate.start}
        rangeEnd={customDate.end}
        visible={calendarVisible}
        onOpen={openCalendar}
        onClose={closeCalendar}
      />

      <TouchableOpacity
        style={styles.chartContainer}
        onPress={handleToggleChart}
        accessibilityRole="button"
        accessibilityLabel={labels.a11y_chart_toggle}
        activeOpacity={PRESSED_OPACITY}
      >
        {chartType === CHART_TYPES.donut ? (
          <DonutChart data={activeCategories} total={activeTotal} hidden={isBalanceHidden} />
        ) : (
          <BarChart data={activeCategories} total={activeTotal} hidden={isBalanceHidden} />
        )}
      </TouchableOpacity>

      <TagFilterBar
        tags={tags}
        activeTagIds={activeTagIds}
        onToggle={toggleTagId}
        onClear={clearTagFilter}
      />

      <CategoryList
        categories={activeCategories}
        onPress={handleCategoryPress}
        tagBreakdowns={tagBreakdowns}
        expandedCategoryIds={expandedCategoryIds}
        onToggleExpand={handleToggleExpand}
        hidden={isBalanceHidden}
      />

      <Fab
        onPress={() => navigation.navigate(ROUTES.addTransaction)}
        accessibilityLabel={labels.home_add}
      />

      <AccountModal
        visible={modalVisible}
        accounts={accountsWithBalance}
        selectedId={activeAccount.id}
        onSelect={handleAccountSelect}
        onClose={closeAccountModal}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  chartContainer: { alignItems: 'center', marginVertical: SPACING.sm },
});
