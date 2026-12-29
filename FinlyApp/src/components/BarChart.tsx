import { memo, useState } from 'react';
import { View, Text, StyleSheet, type LayoutChangeEvent } from 'react-native';
import type { CategoryWithTotal } from '../constants/types';
import { formatAmount, formatPercentage, HIDDEN_BALANCE } from '../utils/currencyFormat';
import { fitFontSize } from '../utils/textScale';
import { getDisplayCategoryName } from '../i18n';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { CARD_BORDER_RADIUS, PILL_RADIUS, LEGEND_DOT_SIZE } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  data: CategoryWithTotal[];
  total?: number;
  /** "Hide balances and totals" is on: show the mask instead of the total. */
  hidden?: boolean;
}

const H_PADDING = 16;

function BarChartInner({ data, total = 0, hidden = false }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const [width, setWidth] = useState(0);

  const formatted = hidden ? HIDDEN_BALANCE : formatAmount(total, config);
  // Same style as the donut centre: fit the total to the available width.
  const totalFontSize = width > 0 ? fitFontSize(formatted, fs(FONT_SIZES.heading), width - H_PADDING * 2) : fs(FONT_SIZES.heading);

  const handleLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const accessibleLabel = hidden
    ? formatted
    : `${formatted}: ${data.map(item => `${getDisplayCategoryName(item)} ${formatPercentage(item.percentage, config.decimalSeparator)}%`).join(', ')}`;

  return (
    <View style={styles.container} onLayout={handleLayout} accessible accessibilityRole="image" accessibilityLabel={accessibleLabel}>
      <Text style={[styles.total, { color: hidden ? c.textSecondary : c.text, fontSize: totalFontSize }]} numberOfLines={1} ellipsizeMode="middle">
        {formatted}
      </Text>

      <View style={[styles.barBackground, { backgroundColor: c.surface }]}>
        {data.map((item) => (
          <View
            key={item.id}
            style={[
              styles.segment,
              { width: `${Math.max(item.percentage, 0.5)}%`, backgroundColor: item.color },
            ]}
          />
        ))}
      </View>

      <View style={styles.legend}>
        {data.map((item) => (
          <View key={item.id} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: item.color }]} />
            <Text style={{ color: c.text, fontSize: fs(FONT_SIZES.small) }}>{getDisplayCategoryName(item)}</Text>
            <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }}>{formatPercentage(item.percentage, config.decimalSeparator)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const BAR_BACKGROUND_HEIGHT = 24;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: H_PADDING,
    paddingVertical: SPACING.md,
  },
  total: {
    fontWeight: FONT_WEIGHTS.bold,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  barBackground: {
    height: BAR_BACKGROUND_HEIGHT,
    borderRadius: CARD_BORDER_RADIUS,
    overflow: 'hidden',
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  segment: { height: '100%' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  legendColor: { width: LEGEND_DOT_SIZE, height: LEGEND_DOT_SIZE, borderRadius: PILL_RADIUS },
});

export default memo(BarChartInner);
