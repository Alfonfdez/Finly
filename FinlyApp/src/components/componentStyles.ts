import type { ViewStyle } from 'react-native';
import { isWeb } from '../utils/platform';
import { withAlpha } from '../utils/color';
import type { ColorPalette } from '../constants/themes';
import { SPACING } from '../constants/spacing';

export const PRESSED_OPACITY = 0.7;
/** Opacity for a disabled control (button, switch, selectable segment). */
export const DISABLED_CONTROL_OPACITY = 0.5;
/** Smallest comfortable hit area for an icon-only control (44 dp/pt). */
export const MIN_TOUCH_TARGET = 44;
/** Visual size is unchanged; the box around the icon grows to the minimum target. */
export const TOUCH_TARGET_STYLE = {
  minWidth: MIN_TOUCH_TARGET,
  minHeight: MIN_TOUCH_TARGET,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};
export const OVERLAY_BG = 'rgba(0,0,0,0.6)';
export const MODAL_BORDER_RADIUS = 16;
/** Shared modal box geometry (ModalShell + ConfirmationModal). */
export const MODAL_SIZING = {
  maxWidth: 360,
  boxPadding: 24,
  overlayPadding: 32,
  maxHeightPercent: 70,
  footerGap: 12,
} as const;

/** Rounded max height of a modal box at `percent` of the window height. */
export function modalBoxHeight(windowHeight: number, percent: number = MODAL_SIZING.maxHeightPercent): number {
  return Math.round(windowHeight * (percent / 100));
}

export const BUTTON_BORDER_RADIUS = 10;
export const CONTROL_BORDER_RADIUS = 8;
/** Rounded chip / tag / filter pill corner (filter chips, recurring chips, tags). */
export const CHIP_BORDER_RADIUS = 16;
export const ACTION_BUTTON_HEIGHT = 56;
export const COMPACT_FOOTER_BUTTON_WIDTH = 128;
export const COMPACT_FOOTER_BUTTON_MAX_WIDTH = '47%' as const;
export const CARD_BORDER_RADIUS = 12;
export const PILL_RADIUS = 999;
export const CLEAR_ICON_SIZE = 20;
export const MODAL_CLOSE_ICON_SIZE = 24;
export const LIMIT_TEXT_STYLE = {
  fontWeight: '500' as const,
  textAlign: 'center' as const,
  marginTop: SPACING.lg,
  paddingHorizontal: SPACING.lg,
};
export const COUNTER_STYLE = {
  fontWeight: '500' as const,
  textAlign: 'center' as const,
  paddingTop: SPACING.md,
};
export const HEADER_BUTTONS = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: SPACING.sm,
  paddingRight: isWeb ? 16 : 0,
};
export const SECTION_GAP = SPACING.lg;
export const SECTION_GAP_SM = SPACING.sm;
/** Extra top margin that, on top of the 8px controls stack gap, separates a new
 *  control group (filters vs account/balance header) by the standard 16px. */
export const CONTROLS_GROUP_TOP_GAP: ViewStyle = { marginTop: SECTION_GAP_SM };

/** Standard colors for every RN `Switch` (dark + light), from theme tokens.
 *  `activeTrackColor`/`activeThumbColor` are react-native-web's ON-state props
 *  (harmless on native, where `thumbColor` already covers both states). */
export function switchColors(c: ColorPalette) {
  return {
    trackColor: { false: c.switchTrackOff, true: c.primary },
    thumbColor: c.switchThumb,
    ios_backgroundColor: c.switchTrackOff,
    activeTrackColor: c.primary,
    activeThumbColor: c.switchThumb,
  };
}

/** Primary-tinted card colors (background + border) shared by the recurring
 *  repeat-options, scope and notice cards so they stay visually in sync. */
export function recurringCardColors(c: ColorPalette) {
  return {
    backgroundColor: withAlpha(c.primary, 10),
    borderColor: withAlpha(c.primary, 30),
  };
}

/** Same card, in the error palette: an over-limit rule is not saveable. */
export function recurringCardErrorColors(c: ColorPalette) {
  return {
    backgroundColor: withAlpha(c.red, 10),
    borderColor: withAlpha(c.red, 30),
  };
}
