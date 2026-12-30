import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PERIODS, type Period } from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ariaStateFrom } from '../utils/accessibility';
import { t } from '../i18n';
import { CONTROL_BORDER_RADIUS } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { SPACING } from '../constants/spacing';

interface Props {
  active: Period;
  onChange: (period: Period) => void;
}

export default function PeriodTabs({ active, onChange }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const periods = useMemo<{ key: Period; label: string }[]>(() => [
    { key: PERIODS.day, label: labels.period_day },
    { key: PERIODS.week, label: labels.period_week },
    { key: PERIODS.month, label: labels.period_month },
    { key: PERIODS.year, label: labels.period_year },
    { key: PERIODS.custom, label: labels.period_period },
  ], [labels]);

  return (
    <View style={styles.container}>
      {periods.map((p) => (
        <TouchableOpacity
          key={p.key}
          style={[styles.tab, { backgroundColor: active === p.key ? c.primary : c.surface }]}
          onPress={() => onChange(p.key)}
          accessibilityRole="tab"
          accessibilityState={{ selected: active === p.key }}
          {...ariaStateFrom({ selected: active === p.key })}
          accessibilityLabel={`${labels.a11y_period} ${p.label}`}
        >
          <Text style={{ color: active === p.key ? c.background : c.textSecondary, fontWeight: active === p.key ? FONT_WEIGHTS.bold : FONT_WEIGHTS.semibold, fontSize: fs(FONT_SIZES.compact) }}>{p.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.xsMid,
    gap: SPACING.xsMid,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: CONTROL_BORDER_RADIUS,
  },
});
