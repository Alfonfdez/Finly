import { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ICON_SIZES } from '../../constants/icons';
import DateIcon from '../DateIcon';
import { formatTransactionDateHeader } from './formatTransactionDateHeader';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

export const TransactionDateHeader = memo(function TransactionDateHeader({ date }: { date: string }) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.dateHeaderRow}>
      <DateIcon kind="calendar" size={ICON_SIZES.small} />
      <Text style={[styles.dateHeader, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
        {formatTransactionDateHeader(date)}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  dateHeader: {
    fontWeight: FONT_WEIGHTS.semibold,
    flexShrink: 1,
  },
});
