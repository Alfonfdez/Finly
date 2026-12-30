import { useMemo } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t, getDisplayAccountName } from '../../i18n';
import TabBar, { typeTabs } from '../TabBar';
import AmountInput from '../AmountInput';
import CategoryGrid from '../CategoryGrid';
import DaySelector from '../DaySelector';
import FormSectionHeader from '../form/FormSectionHeader';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import type { TransactionType } from '../../constants/types';
import type { Account, Category } from '../../database/types';

interface Props {
  type: TransactionType;
  setType: (type: TransactionType) => void;
  amountRaw: string;
  setAmountRaw: (raw: string) => void;
  numericAmount: number | null;
  onOpenCalculator: () => void;
  selectedAccount: Account | undefined;
  onOpenAccount: () => void;
  visibleCategories: Category[];
  categoryId: number | null;
  setCategoryId: (id: number) => void;
  hasMore: boolean;
  onAddMore: () => void;
  day: Date;
  setDay: (day: Date) => void;
  onOpenCalendar: () => void;
  ruleMode?: boolean;
}

export default function TransactionCoreFields({
  type,
  setType,
  amountRaw,
  setAmountRaw,
  numericAmount,
  onOpenCalculator,
  selectedAccount,
  onOpenAccount,
  visibleCategories,
  categoryId,
  setCategoryId,
  hasMore,
  onAddMore,
  day,
  setDay,
  onOpenCalendar,
  ruleMode,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const tabs = useMemo(() => typeTabs(labels), [labels]);

  return (
    <>
      <TabBar
        tabs={tabs}
        active={type}
        onChange={setType}
      />

      <AmountInput
        raw={amountRaw}
        onChangeRaw={setAmountRaw}
        onOpenCalculator={onOpenCalculator}
        error={amountRaw.length > 0 && (numericAmount === null || numericAmount <= 0)}
        header={<FormSectionHeader title={labels.add_amount} icon={ICONS.cash} style={styles.amountHeader} />}
      />

      <FormSectionHeader title={labels.add_account} icon={ICONS.wallet} />
      <TouchableOpacity
        style={[styles.accountContainer, { backgroundColor: c.surface }]}
        onPress={onOpenAccount}
        accessibilityRole="button"
        accessibilityLabel={selectedAccount
          ? `${labels.add_account}: ${getDisplayAccountName(selectedAccount)}`
          : labels.add_account}
      >
        <View style={styles.accountRow}>
          <Text style={[styles.accountName, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
            {selectedAccount ? getDisplayAccountName(selectedAccount) : ''}
          </Text>
          <Ionicons
            name={ICONS.chevronDown}
            size={ICON_SIZES.body}
            color={c.textSecondary}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        </View>
      </TouchableOpacity>

      <CategoryGrid
        categories={visibleCategories}
        selectedCategory={categoryId}
        onSelect={setCategoryId}
        onAddMore={onAddMore}
        showAddMore
        addMoreLabel={hasMore ? labels.add_more : labels.add_cat_create}
      />

      <DaySelector
        selectedDate={day}
        onSelect={setDay}
        onOpenCalendar={onOpenCalendar}
        title={ruleMode ? labels.repeat_start_date : labels.add_date}
      />
    </>
  );
}

const styles = StyleSheet.create({
  amountHeader: { marginTop: SPACING.sm },
  accountContainer: {
    borderRadius: CARD_BORDER_RADIUS,
    padding: SPACING.lg,
    marginTop: 0,
    marginBottom: 0,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  accountName: {
    flex: 1,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
