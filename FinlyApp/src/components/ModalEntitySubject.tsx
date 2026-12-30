import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { TEST_IDS } from '../constants/testIds';
import type { BadgeShape, IconName } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import IconBadge from './IconBadge';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { BADGE_SIZES, CONTROL_BORDER_RADIUS, SMALL_CONTROL_SIZE } from './componentStyles';
import { ALPHA_HIGHLIGHT } from '../constants/alpha';

interface Props {
  name: string;
  icon: IconName;
  color?: string;
  shape?: BadgeShape;
  subtitle?: string;
}

export default function ModalEntitySubject({ name, icon, color, shape, subtitle }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.row} testID={TEST_IDS.modalEntitySubject}>
      {color && shape ? (
        <IconBadge
          icon={icon}
          color={color}
          shape={shape}
          size={BADGE_SIZES.row}
          iconSize={ICON_SIZES.control}
          roundedRadius={CONTROL_BORDER_RADIUS}
          backgroundAlpha={ALPHA_HIGHLIGHT}
        />
      ) : (
        <View style={[styles.plainBadge, { backgroundColor: c.surface }]}>
          <Ionicons name={icon} size={ICON_SIZES.control} color={c.primary} accessible={false} />
        </View>
      )}
      <View style={styles.info}>
        <Text style={[styles.name, { color: c.text, fontSize: fs(FONT_SIZES.label) }]} numberOfLines={2}>
          {name}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  plainBadge: {
    width: SMALL_CONTROL_SIZE,
    height: SMALL_CONTROL_SIZE,
    borderRadius: CONTROL_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flexShrink: 1,
    alignItems: 'flex-start',
  },
  name: {
    fontWeight: FONT_WEIGHTS.semibold,
    textAlign: 'left',
  },
  subtitle: {
    marginTop: SPACING.xxs,
    textAlign: 'left',
  },
});
