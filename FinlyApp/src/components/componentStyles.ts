import type { ViewStyle } from 'react-native';
import { isWeb } from '../utils/platform';
import { withAlpha } from '../utils/color';
import type { ColorPalette } from '../constants/themes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_BORDER, ALPHA_SUBTLE } from '../constants/alpha';

export const PRESSED_OPACITY = 0.7;
/** Opacity for a disabled control (button, switch, selectable segment). */
export const DISABLED_CONTROL_OPACITY = 0.5;
/** Opacity for a control that is unavailable in the current state (sign/calculator buttons). */
export const MUTED_OPACITY = 0.4;
/** Smallest comfortable hit area for an icon-only control (44 dp/pt). */
export const MIN_TOUCH_TARGET = 44;
/** Extra press area for small controls (already-sized touch targets). */
export const HIT_SLOP = 8;
export const HIT_SLOP_MEDIUM = 10;
export const HIT_SLOP_LARGE = 12;
/** Visual size is unchanged; the box around the icon grows to the minimum target. */
export const TOUCH_TARGET_STYLE = {
  minWidth: MIN_TOUCH_TARGET,
  minHeight: MIN_TOUCH_TARGET,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};
export const OVERLAY_BG = 'rgba(0,0,0,0.6)';
export const VIEWER_BG = 'rgba(0,0,0,0.95)';
export const MODAL_BORDER_RADIUS = 16;
export const MODAL_SHADOW_COLOR = 'rgba(0,0,0,0.5)';
export const MODAL_WEB_SHADOW = `0 8px 32px ${MODAL_SHADOW_COLOR}`;
export const MODAL_ELEVATION = 10;
export const FAB_SHADOW_COLOR = 'rgba(0,0,0,0.3)';
export const FAB_WEB_SHADOW = `0 3px 6px ${FAB_SHADOW_COLOR}`;
export const FAB_ELEVATION = 6;
export const FAB_SHADOW_OFFSET = { width: 0, height: 3 } as const;
export const FAB_SHADOW_OPACITY = 0.3;
export const FAB_SHADOW_RADIUS = 4;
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

export const LARGE_BORDER_RADIUS = 20;
export const THIN_BORDER_RADIUS = 2;
export const SMALL_BORDER_RADIUS = 4;
export const BUTTON_BORDER_RADIUS = 10;
export const CONTROL_BORDER_RADIUS = 8;
/** Rounded chip / tag / filter pill corner (filter chips, recurring chips, tags). */
export const CHIP_BORDER_RADIUS = 16;
/** Square control/swatch/icon-button size (sign button, stepper, color swatch, logos). */
export const SMALL_CONTROL_SIZE = 36;
/** Badge dimensions used by `IconBadge` and row consumers (header, inline, row, tile). */
export const BADGE_SIZES = {
  compact: 24,
  inline: 28,
  row: 36,
  tile: 40,
} as const;
/** Diameter of a radio control. */
export const RADIO_BUTTON_SIZE = 20;
export const SELECTION_CHIP_SIZE = 28;
export const SELECTION_CHIP_RADIUS = 6;
export const SELECTION_CHIP_BORDER_WIDTH = 1;
export const TILE_CORNER_INSET = SPACING.xs;
export const COUNT_BADGE_MIN_SIZE = 16;
export const LEGEND_DOT_SIZE = 10;
export const PHOTO_REMOVE_BADGE_SIZE = 22;
export const DETAIL_PHOTO_SIZE = 48;
export const PHOTO_TILE_SIZE = 80;
/** Border widths (1px hairlines, selection rings, dashed 1.5px, 2px/3px emphasis). */
export const BORDER_WIDTH = {
  none: 0,
  hairline: 1,
  thin: 1.5,
  thick: 2,
  heavy: 3,
} as const;
/** Full-width column used when large text or narrow width stacks controls. */
export const STACKED_COLUMN = {
  flexDirection: 'column' as const,
  alignItems: 'stretch' as const,
};

/** A fixed-basis control that fills the row once stacked. */
export const STACKED_CONTROL = {
  flex: 0,
  alignSelf: 'stretch' as const,
};

export const ACTION_BUTTON_HEIGHT = 56;
export const COMPACT_FOOTER_BUTTON_WIDTH = 128;
export const COMPACT_FOOTER_BUTTON_MAX_WIDTH = '47%' as const;
export const CARD_BORDER_RADIUS = 12;
export const PILL_RADIUS = 999;
export const LIMIT_TEXT_STYLE = {
  fontWeight: FONT_WEIGHTS.medium,
  textAlign: 'center' as const,
  marginTop: SPACING.lg,
  paddingHorizontal: SPACING.lg,
};
export const COUNTER_STYLE = {
  fontWeight: FONT_WEIGHTS.medium,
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
    backgroundColor: withAlpha(c.primary, ALPHA_SUBTLE),
    borderColor: withAlpha(c.primary, ALPHA_BORDER),
  };
}

/** Same card, in the error palette: an over-limit rule is not saveable. */
export function recurringCardErrorColors(c: ColorPalette) {
  return {
    backgroundColor: withAlpha(c.red, ALPHA_SUBTLE),
    borderColor: withAlpha(c.red, ALPHA_BORDER),
  };
}
