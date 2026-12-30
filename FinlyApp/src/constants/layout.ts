import type { ViewStyle } from 'react-native';
import { SPACING } from './spacing';

export const HEADER_ACTION_WIDTH = 44;
export const HEADER_SPACER_WIDTH = 56;
export const HEADER_SPACER_STYLE: ViewStyle = {
  width: HEADER_SPACER_WIDTH,
  height: HEADER_ACTION_WIDTH,
  pointerEvents: 'none',
};
export const LIST_BOTTOM_FAB_PADDING: ViewStyle = { paddingBottom: 80 };

/** Gap between a list's header (or its select-all row) and the first item. The
 *  lists whose rows carry their own padding don't need it. */
export const LIST_TOP_GAP: ViewStyle = { paddingTop: SPACING.lg };
export const HAIRLINE_THICKNESS = 1;
export const Z_INDEX_RAISED = 1;
export const FAB_SIZE = 56;
export const FAB_BOTTOM_OFFSET = 56;
export const DRAWER_WIDTH = 260;
export const SPLASH_LOGO_SIZE = 80;
export const LIST_MODAL_MAX_HEIGHT = 300;
export const CHIP_TEXT_MAX_WIDTH = 160;
export const CHIP_TEXT_COMPACT_MAX_WIDTH = 120;

/** Metrics for the Photos library screen (tiles, cells, bars, sections). */
export const PHOTO_LIBRARY_METRICS = {
  tileSize: 56,
  cellWidth: 64,
  rowGap: SPACING.sm,
  rowGapBefore: SPACING.smMid,
  cellGap: SPACING.xs,
  selectionChipSize: 28,
  badgeOffset: 3,
  badgeSize: 16,
  badgePadding: SPACING.xs,
  sharedCaptionLines: 3,
  sectionBadgeSize: 32,
  progressHeight: 8,
  progressFillHeight: 6,
  progressRadius: 4,
  progressFillRadius: 3,
  emptyMinHeight: 260,
} as const;

/** Metrics for the missing-photo card and the photo owners sheet. */
export const PHOTO_CARD_METRICS = {
  missing: {
    padding: SPACING.mdMid,
    marginBottom: SPACING.lg,
    gap: SPACING.smMid,
    headerGap: SPACING.smMid,
    textGap: SPACING.xxs,
    actionsGap: SPACING.sm,
    buttonBasis: 140,
    buttonPaddingHorizontal: SPACING.sm,
    buttonPaddingVertical: SPACING.sm,
  },
  owners: {
    listMarginTop: SPACING.md,
    rowGap: SPACING.sm,
    rowInnerGap: SPACING.smMid,
    textGap: SPACING.xxs,
    closeMarginTop: SPACING.mdMid,
    closePaddingVertical: SPACING.smMid,
  },
} as const;
