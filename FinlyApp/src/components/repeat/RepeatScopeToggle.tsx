import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { RECURRENCE_SCOPES, type RecurrenceScope } from '../../constants/types';
import { ariaPressed, ariaStateFrom } from '../../utils/accessibility';
import { BUTTON_BORDER_RADIUS, CONTROL_BORDER_RADIUS, DISABLED_CONTROL_OPACITY } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  scope: RecurrenceScope;
  onChangeScope?: (scope: RecurrenceScope) => void;
  scopeDisabled?: boolean;
}

const SCOPE_TRACK_PADDING = 3;

export default function RepeatScopeToggle({ scope, onChangeScope, scopeDisabled = false }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={styles.scopeBlock}>
      <Text style={[styles.label, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
        {labels.recurring_scope_title}
      </Text>
      <View style={[styles.segmented, { backgroundColor: c.background }]}>
        {([
          [RECURRENCE_SCOPES.future, labels.recurring_scope_future],
          [RECURRENCE_SCOPES.futureAndPast, labels.recurring_scope_future_past],
        ] as [RecurrenceScope, string][]).map(([value, label]) => {
          const disabled = value === RECURRENCE_SCOPES.futureAndPast && scopeDisabled;
          const active = scope === value && !disabled;
          return (
            <TouchableOpacity
              key={value}
              style={[styles.segment, active && { backgroundColor: c.primary }, disabled && styles.segmentDisabled]}
              onPress={() => !disabled && onChangeScope?.(value)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected: active }}
              {...ariaPressed(active)}
              {...ariaStateFrom({ disabled })}
            >
              <Text style={[styles.segmentText, { color: active ? c.background : c.textSecondary, fontSize: fs(FONT_SIZES.compact), fontWeight: active ? FONT_WEIGHTS.bold : FONT_WEIGHTS.semibold }]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={[styles.scopeHint, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
        {labels.recurring_scope_past_hint}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scopeBlock: {
    marginTop: SPACING.md,
  },
  label: {
    fontWeight: FONT_WEIGHTS.medium,
    marginTop: SPACING.md,
  },
  segmented: {
    flexDirection: 'row',
    gap: SPACING.xs,
    borderRadius: BUTTON_BORDER_RADIUS,
    padding: SCOPE_TRACK_PADDING,
    marginTop: SPACING.sm,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: CONTROL_BORDER_RADIUS,
  },
  segmentDisabled: {
    opacity: DISABLED_CONTROL_OPACITY,
  },
  segmentText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  scopeHint: {
    marginTop: SPACING.sm,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
