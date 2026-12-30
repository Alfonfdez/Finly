import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DISABLED_OPACITY } from './calendarStyles';
import { t } from '../../i18n';
import { ariaStateFrom } from '../../utils/accessibility';
import { MIN_TOUCH_TARGET } from '../componentStyles';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  title: string;
  titleSize: number;
  color: string;
  onPrev: () => void;
  onNext: () => void;
  onJumpToCurrent?: () => void;
  showJump?: boolean;
  nextDisabled?: boolean;
  prevDisabled?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  jumpLabel?: string;
}

const LEFT_SLOT = 66;
const RIGHT_SLOT = 66;
/** Visual layout widths; the touch boxes below grow to the 44dp target. */
const BUTTON_WIDTH = 30;
const JUMP_BUTTON_WIDTH = 28;
/**
 * react-native-web ignores `hitSlop`, so the element box is the hit area. The
 * negative margins widen the box to 44dp while keeping the visual layout width,
 * so the centred title and the fixed side slots are unchanged.
 */
const BUTTON_TOUCH_INSET = (MIN_TOUCH_TARGET - BUTTON_WIDTH) / 2;
const JUMP_TOUCH_INSET = (MIN_TOUCH_TARGET - JUMP_BUTTON_WIDTH) / 2;

export default function CalendarNavRow({
  title,
  titleSize,
  color,
  onPrev,
  onNext,
  onJumpToCurrent,
  showJump = false,
  nextDisabled = false,
  prevDisabled = false,
  prevLabel,
  nextLabel,
  jumpLabel,
}: Props) {
  const labels = t();
  return (
    <View style={styles.row}>
      <View style={styles.side}>
        <TouchableOpacity
          onPress={onPrev}
          style={[styles.button, { opacity: prevDisabled ? DISABLED_OPACITY : 1 }]}
          disabled={prevDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: prevDisabled }}
          {...ariaStateFrom({ disabled: prevDisabled })}
          accessibilityLabel={prevLabel ?? labels.a11y_previous_month}
        >
          <Ionicons name={ICONS.chevronBack} size={ICON_SIZES.header} color={color} />
        </TouchableOpacity>
      </View>

      <Text
        style={[styles.title, { color, fontSize: titleSize }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
      >
        {title}
      </Text>

      <View style={[styles.side, styles.sideRight]}>
        {showJump && onJumpToCurrent && (
          <TouchableOpacity
            onPress={onJumpToCurrent}
            style={[styles.button, styles.jumpButton]}
            accessibilityRole="button"
            accessibilityLabel={jumpLabel ?? labels.a11y_go_to_current_period}
          >
            <View style={styles.jumpIcons}>
              <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.header} color={color} />
              <Ionicons
                name={ICONS.chevronForwardOutline}
                size={ICON_SIZES.header}
                color={color}
                style={styles.jumpOverlap}
              />
            </View>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onNext}
          style={[styles.button, { opacity: nextDisabled ? DISABLED_OPACITY : 1 }]}
          disabled={nextDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: nextDisabled }}
          {...ariaStateFrom({ disabled: nextDisabled })}
          accessibilityLabel={nextLabel ?? labels.a11y_next_month}
        >
          <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.header} color={color} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET,
    marginBottom: SPACING.md,
  },
  side: {
    width: LEFT_SLOT,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideRight: {
    width: RIGHT_SLOT,
    justifyContent: 'flex-end',
    gap: SPACING.sm,
  },
  button: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    marginHorizontal: -BUTTON_TOUCH_INSET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    marginHorizontal: -JUMP_TOUCH_INSET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.bold,
  },
  jumpIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jumpOverlap: {
    marginLeft: -SPACING.md,
  },
});
