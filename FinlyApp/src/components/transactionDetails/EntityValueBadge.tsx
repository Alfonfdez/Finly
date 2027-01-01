import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { badgeShapeFor } from '../../utils/badgeShape';
import IconBadge from '../IconBadge';
import { BADGE_SIZES, SMALL_BORDER_RADIUS } from '../componentStyles';
import { ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  icon: string;
  color: string;
  shape: ReturnType<typeof badgeShapeFor>;
  name: string;
}

export default function EntityValueBadge({ icon, color, shape, name }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.iconRow}>
      <IconBadge icon={icon} color={color} shape={shape} size={BADGE_SIZES.inline} iconSize={ICON_SIZES.action} roundedRadius={SMALL_BORDER_RADIUS} />
      <Text style={[styles.nameValue, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  nameValue: { fontWeight: FONT_WEIGHTS.semibold, flexShrink: 1, textAlign: 'right' },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 2, justifyContent: 'flex-end' },
});
