import type { ReactNode } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { MIN_TOUCH_TARGET, TOUCH_TARGET_STYLE, HIT_SLOP } from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import type { t } from '../../i18n';

/** Both side slots share this width, so the date stays centred and the arrows never shift it. */
const ARROW_SLOT = 76;
/** The jump and next arrows split the right slot, so both stay inside it. */
const ARROW_BOX = ARROW_SLOT / 2;
/**
 * Web ignores `hitSlop` (react-native-web dropped it), so each arrow's own box
 * must reach the 44dp target. The negative margin keeps the 38dp layout width:
 * only the touch area grows, so the slot and the centred date stay put.
 */
const ARROW_TOUCH = MIN_TOUCH_TARGET;
const ARROW_TOUCH_INSET = (ARROW_TOUCH - ARROW_BOX) / 2;

interface Props {
  showNavigation: boolean;
  showJump: boolean;
  showNext: boolean;
  labels: ReturnType<typeof t>;
  goBack: () => void;
  goForward: () => void;
  goToCurrent: () => void;
  children: ReactNode;
}

export default function CalendarPickerArrows({
  showNavigation,
  showJump,
  showNext,
  labels,
  goBack,
  goForward,
  goToCurrent,
  children,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View style={styles.row}>
      {showNavigation && (
        <View style={styles.slot}>
          <TouchableOpacity
            onPress={goBack}
            hitSlop={HIT_SLOP}
            style={TOUCH_TARGET_STYLE}
            accessibilityRole="button"
            accessibilityLabel={labels.a11y_previous_period}
          >
            <Ionicons name={ICONS.chevronBack} size={ICON_SIZES.header} color={c.primary} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.center}>
        {children}
      </View>

      {showNavigation && (
        <View style={[styles.slot, styles.slotRight]}>
          {showJump && (
            <TouchableOpacity
              onPress={goToCurrent}
              style={[styles.jumpButton, styles.arrowBox]}
              accessibilityRole="button"
              accessibilityLabel={labels.a11y_go_to_current_period}
            >
              <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.header} color={c.primary} />
              <Ionicons
                name={ICONS.chevronForwardOutline}
                size={ICON_SIZES.header}
                color={c.primary}
                style={styles.jumpOverlap}
              />
            </TouchableOpacity>
          )}
          {showNext && (
            <TouchableOpacity
              onPress={goForward}
              style={styles.arrowBox}
              accessibilityRole="button"
              accessibilityLabel={labels.a11y_next_period}
            >
              <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.header} color={c.primary} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginVertical: SPACING.xs,
  },
  slot: {
    width: ARROW_SLOT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  slotRight: {
    justifyContent: 'flex-end',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpButton: { flexDirection: 'row', alignItems: 'center' },
  arrowBox: {
    width: ARROW_TOUCH,
    minHeight: MIN_TOUCH_TARGET,
    marginHorizontal: -ARROW_TOUCH_INSET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpOverlap: { marginLeft: -SPACING.md },
});
