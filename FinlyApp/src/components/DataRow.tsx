import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import type { IconName } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { BORDER_WIDTH } from './componentStyles';

export default function DataRow({
  label, icon, children, noBorder, onPress, accessibilityLabel,
}: {
  label: string;
  icon?: IconName;
  children: React.ReactNode;
  noBorder?: boolean;
  /** When set, the whole row becomes a button (e.g. to open a related screen). */
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const content = (
    <>
      <View style={styles.labelWrap}>
        {icon && (
          <Ionicons
            name={icon}
            size={ICON_SIZES.detail}
            color={c.primary}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        )}
        <Text style={[styles.dataLabel, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>{label}</Text>
      </View>
      {children}
    </>
  );
  const rowStyle = [styles.dataRow, noBorder ? null : { borderBottomWidth: BORDER_WIDTH.hairline, borderBottomColor: c.border }];

  if (!onPress) {
    return <View style={rowStyle}>{content}</View>;
  }

  return (
    <TouchableOpacity
      style={rowStyle}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  dataRow: {
    flexDirection: 'row',
    // Top-aligned: a wrapping value (comment, tags) keeps its label on the first
    // line instead of centring it in the middle of the block. Single-line rows are
    // visually unchanged.
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: SPACING.mdMid,
    paddingHorizontal: SPACING.lg,
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  dataLabel: { fontWeight: FONT_WEIGHTS.medium, flexShrink: 1 },
});
