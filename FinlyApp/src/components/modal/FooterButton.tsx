import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { ariaStateFrom } from '../../utils/accessibility';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

export interface FooterButtonProps {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  backgroundColor: string;
  textColor: string;
  fontSize: number;
  style?: StyleProp<ViewStyle>;
  borderColor?: string;
  numberOfLines?: number;
}

export default function FooterButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  backgroundColor,
  textColor,
  fontSize,
  style,
  borderColor,
  numberOfLines,
}: FooterButtonProps) {
  return (
    <TouchableOpacity
      style={[style, { backgroundColor }, borderColor != null && { borderColor }]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: loading }}
      {...ariaStateFrom({ disabled, busy: loading })}
    >
      <View style={styles.confirmContent}>
        {loading ? <ActivityIndicator size="small" color={textColor} /> : null}
        <Text numberOfLines={numberOfLines} style={[styles.buttonText, { color: textColor, fontSize }]}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonText: {
    fontWeight: FONT_WEIGHTS.semibold,
    textAlign: 'center',
  },
  confirmContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
});
