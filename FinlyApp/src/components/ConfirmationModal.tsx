import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import type { ReactNode } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ACTION_BUTTON_HEIGHT, MODAL_SIZING, modalBoxHeight } from './componentStyles';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import { FOOTER_LAYOUTS, type IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { LINE_HEIGHTS } from '../constants/typography';

/** Line-height ratio of the title when the header budget is measured. */
const HEADER_LINE_RATIO = 1.6;
const HEADER_LINES = 3;
/** Title offset (12) plus breathing room (8) above and below the header block. */
const HEADER_CHROME = 20;
/** Room left under the scroll area so the last row does not touch the footer. */
const SCROLL_SLACK = 4;

export interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message?: string;
  subject?: ReactNode;
  icon?: IconName;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmDisabled?: boolean;
  /** An action started from this modal is running: spinner, no cancel, no second press. */
  busy?: boolean;
  destructive?: boolean;
  children?: ReactNode;
  moveLabel?: string;
  onMove?: () => void;
}

export default function ConfirmationModal({
  visible, title, message, subject, icon = ICONS.alert, confirmLabel, cancelLabel,
  onConfirm, onCancel, confirmDisabled = false, busy = false, destructive = true, children,
  moveLabel, onMove,
}: ConfirmationModalProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { height: windowHeight } = useWindowDimensions();
  const hasMove = !!moveLabel && !!onMove;

  const headerBudget = Math.round(fs(FONT_SIZES.heading) * HEADER_LINE_RATIO) * HEADER_LINES + HEADER_CHROME;
  const footerHeight = hasMove
    ? ACTION_BUTTON_HEIGHT + 12 + ACTION_BUTTON_HEIGHT
    : ACTION_BUTTON_HEIGHT;
  const footerClearance = footerHeight + MODAL_SIZING.footerGap;
  const scrollMaxHeight = Math.max(
    0,
    modalBoxHeight(windowHeight) - MODAL_SIZING.boxPadding - headerBudget - SCROLL_SLACK,
  );

  return (
    <ModalShell visible={visible} onClose={onCancel}>
      <ModalHeader title={title} icon={icon} />
      <ScrollView
        style={[styles.scroll, { maxHeight: scrollMaxHeight }]}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: footerClearance }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {subject ? <View style={styles.subject}>{subject}</View> : null}
        {message ? (
          <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>{message}</Text>
        ) : null}
        {children}
      </ScrollView>
      <View style={styles.buttonsFooter}>
        <ModalFooter
          layout={
            hasMove
              ? FOOTER_LAYOUTS.stacked
              : cancelLabel
                ? FOOTER_LAYOUTS.row
                : FOOTER_LAYOUTS.single
          }
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          onCancel={onCancel}
          onConfirm={onConfirm}
          confirmDisabled={confirmDisabled || busy}
          confirmLoading={busy}
          cancelDisabled={busy}
          destructive={destructive}
          moveLabel={moveLabel}
          onMove={onMove}
        />
      </View>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  subject: {
    marginBottom: SPACING.sm,
  },
  message: {
    marginBottom: SPACING.xl,
    textAlign: 'center',
    lineHeight: LINE_HEIGHTS.body,
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingTop: 0,
  },
  buttonsFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: SPACING.xxl,
    paddingBottom: SPACING.xxl,
  },
});
