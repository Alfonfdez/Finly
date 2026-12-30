import { View, Text, Switch, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import AmountText from '../AmountText';
import { DISABLED_CONTROL_OPACITY, switchColors } from '../componentStyles';
import { ariaStateFrom } from '../../utils/accessibility';
import { formatAmount } from '../../utils/currencyFormat';
import type { RecurringRule } from '../../database/types';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  rule: RecurringRule;
  isIncome: boolean;
  isActive: boolean;
  isEnded: boolean;
  busy: boolean;
  selectMode?: boolean;
  onToggleActive: (value: boolean) => void;
}

export default function RecurringRowSide({
  rule, isIncome, isActive, isEnded, busy, selectMode, onToggleActive,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const stateLabel = isEnded ? labels.recurring_ended : isActive ? labels.recurring_active : labels.recurring_paused;
  const switchValue = isEnded ? false : isActive;
  const switchDisabled = isEnded || busy;

  return (
    <View style={styles.right}>
      <AmountText
        text={`${isIncome ? '+' : '-'}${formatAmount(rule.amount, config)}`}
        size={fs(FONT_SIZES.label)}
        color={isIncome ? c.green : c.red}
        style={styles.amount}
      />
      <View style={styles.activeRow}>
        <Text style={[styles.activeLabel, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
          {stateLabel}
        </Text>
        {!selectMode && (
          <Switch
            value={switchValue}
            onValueChange={onToggleActive}
            disabled={switchDisabled}
            accessibilityLabel={stateLabel}
            accessibilityState={{ checked: switchValue, disabled: switchDisabled }}
            {...ariaStateFrom({ checked: switchValue, disabled: switchDisabled })}
            style={switchDisabled ? styles.switchDisabled : undefined}
            {...switchColors(c)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  right: {
    alignItems: 'flex-end',
    gap: SPACING.xs,
    marginLeft: SPACING.sm,
    flexShrink: 0,
    maxWidth: '48%',
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
  },
  activeLabel: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  switchDisabled: {
    opacity: DISABLED_CONTROL_OPACITY,
  },
  amount: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
