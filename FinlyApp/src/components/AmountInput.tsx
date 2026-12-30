import type { ReactNode } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useAmountInput } from '../hooks/useAmountInput';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TRANSPARENT } from '../constants/themes';
import { getCurrencySymbol } from '../constants/currencies';
import { t } from '../i18n';
import AmountSignButton from './form/AmountSignButton';
import { CARD_BORDER_RADIUS, BORDER_WIDTH } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  raw: string;
  onChangeRaw: (raw: string) => void;
  onOpenCalculator?: () => void;
  label?: string;
  accessibilityLabel?: string;
  /** The value is unacceptable for this form (e.g. an amount of 0): red border.
   *  The digits keep their normal color — only the text turns red when the input
   *  is not a number at all. Callers must not pass this for a field where 0 is
   *  valid (e.g. an account's initial balance). */
  error?: boolean;
  /** Account initial balances may be negative; transaction amounts may not. */
  allowNegative?: boolean;
  header?: ReactNode;
}

export default function AmountInput({ raw, onChangeRaw, onOpenCalculator, label, accessibilityLabel, error, allowNegative = false, header }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const {
    focused, displayAmount, isNegative, canToggleSign, showError,
    toggleSign, handleChangeText, handleFocus, handleBlur,
  } = useAmountInput({ raw, onChangeRaw, allowNegative });

  const invalid = showError || !!error;

  return (
    <>
      {header}
      {label && (
        <Text style={[styles.label, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
          {label}
        </Text>
      )}
      <View style={[styles.amountRow, header ? styles.amountRowAfterHeader : null]}>
        <TextInput
          style={[
            styles.amountInput,
            {
              backgroundColor: c.surface,
              color: showError ? c.red : raw ? c.text : c.textSecondary,
              fontSize: fs(FONT_SIZES.amount),
              borderColor: invalid ? c.red : focused ? c.primary : TRANSPARENT,
            },
          ]}
          placeholder="0"
          placeholderTextColor={c.textSecondary}
          value={displayAmount}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          keyboardType="decimal-pad"
          accessibilityLabel={accessibilityLabel ?? labels.a11y_amount}
        />
        <Text accessible={false} style={[styles.currencySymbol, { color: c.textSecondary, fontSize: fs(FONT_SIZES.heading) }]}>
          {getCurrencySymbol(config.currency)}
        </Text>
        {allowNegative && (
          <AmountSignButton
            isNegative={isNegative}
            disabled={!canToggleSign}
            label={labels.a11y_toggle_sign}
            onPress={toggleSign}
          />
        )}
        {onOpenCalculator && (
          <TouchableOpacity
            style={styles.calculatorButton}
            onPress={onOpenCalculator}
            accessibilityRole="button"
            accessibilityLabel={labels.a11y_calculator}
          >
            <Ionicons name={ICONS.calculator} size={ICON_SIZES.large} color={c.primary} accessible={false} />
          </TouchableOpacity>
        )}
      </View>
      {showError && (
        <Text style={[styles.errorText, { color: c.red, fontSize: fs(FONT_SIZES.small) }]}>
          {labels.add_amount_error}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xs,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  amountRowAfterHeader: {
    marginTop: 0,
    marginBottom: 0,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  amountInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
    fontWeight: FONT_WEIGHTS.bold,
  },
  currencySymbol: {
    marginRight: SPACING.sm,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  calculatorButton: {
    padding: SPACING.sm,
  },
  errorText: {
    marginBottom: SPACING.sm,
  },
});
