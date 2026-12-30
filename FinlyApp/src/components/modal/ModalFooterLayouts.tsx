import { View, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type { ColorPalette } from '../../constants/themes';
import {
  BUTTON_BORDER_RADIUS,
  ACTION_BUTTON_HEIGHT,
  COMPACT_FOOTER_BUTTON_WIDTH,
  COMPACT_FOOTER_BUTTON_MAX_WIDTH,
  BORDER_WIDTH,
} from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import FooterButton from './FooterButton';

export interface FooterModel {
  c: ColorPalette;
  confirmLabel: string;
  cancelLabel?: string;
  moveLabel?: string;
  onCancel?: () => void;
  onConfirm: () => void;
  onMove?: () => void;
  confirmInactive: boolean;
  confirmLoading: boolean;
  cancelDisabled: boolean;
  confirmBg: string;
  confirmFg: string;
  fontSize: number;
  verticalPadding: number;
  minHeight?: number;
  horizontalInset: number;
  containerPaddingBottom: number;
  borderTop: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export function SingleFooter({ confirmLabel, onConfirm, confirmInactive, confirmLoading, confirmBg, confirmFg, fontSize, verticalPadding, minHeight, horizontalInset, containerPaddingBottom }: FooterModel) {
  return (
    <View style={[styles.column, { paddingHorizontal: horizontalInset, paddingBottom: containerPaddingBottom }]}>
      <FooterButton
        label={confirmLabel}
        onPress={onConfirm}
        disabled={confirmInactive}
        loading={confirmLoading}
        backgroundColor={confirmBg}
        textColor={confirmFg}
        fontSize={fontSize}
        style={[
          styles.button,
          styles.stretchButton,
          { paddingVertical: verticalPadding, minHeight },
        ]}
      />
    </View>
  );
}

export function StackedFooter({ c, confirmLabel, cancelLabel, moveLabel, onCancel, onConfirm, onMove, confirmInactive, confirmLoading, cancelDisabled, confirmBg, confirmFg, fontSize, horizontalInset, containerPaddingBottom }: FooterModel) {
  return (
    <View style={[styles.column, { paddingHorizontal: horizontalInset, paddingBottom: containerPaddingBottom }]}>
      <View style={styles.actionRow}>
        <FooterButton
          label={moveLabel ?? ''}
          onPress={onMove}
          backgroundColor={c.primary}
          textColor={c.background}
          fontSize={fontSize}
          style={styles.stackedButton}
          numberOfLines={2}
        />
        <FooterButton
          label={confirmLabel}
          onPress={onConfirm}
          disabled={confirmInactive}
          loading={confirmLoading}
          backgroundColor={confirmBg}
          textColor={confirmFg}
          fontSize={fontSize}
          style={styles.stackedButton}
          numberOfLines={2}
        />
      </View>
      {cancelLabel && onCancel ? (
        <FooterButton
          label={cancelLabel}
          onPress={onCancel}
          disabled={cancelDisabled}
          backgroundColor={c.background}
          textColor={c.text}
          fontSize={fontSize}
          style={[styles.stackedButton, styles.stackedCancel]}
          borderColor={c.border}
          numberOfLines={2}
        />
      ) : null}
    </View>
  );
}

export function CompactFooter({ c, confirmLabel, cancelLabel, onCancel, onConfirm, confirmInactive, confirmLoading, cancelDisabled, confirmBg, confirmFg, fontSize, verticalPadding, minHeight, horizontalInset, containerPaddingBottom, borderTop, containerStyle }: FooterModel) {
  return (
    <View
      style={[
        styles.compactRow,
        borderTop && styles.borderTop,
        borderTop && { borderTopColor: c.border },
        { paddingHorizontal: horizontalInset, paddingBottom: containerPaddingBottom },
        containerStyle,
      ]}
    >
      {cancelLabel && onCancel ? (
        <FooterButton
          label={cancelLabel}
          onPress={onCancel}
          disabled={cancelDisabled}
          backgroundColor={c.background}
          textColor={c.text}
          fontSize={fontSize}
          style={[
            styles.button,
            styles.compactButton,
            { paddingVertical: verticalPadding, minHeight },
          ]}
          borderColor={c.border}
          numberOfLines={1}
        />
      ) : null}
      <FooterButton
        label={confirmLabel}
        onPress={onConfirm}
        disabled={confirmInactive}
        loading={confirmLoading}
        backgroundColor={confirmBg}
        textColor={confirmFg}
        fontSize={fontSize}
        style={[
          styles.button,
          styles.compactButton,
          { paddingVertical: verticalPadding, minHeight },
        ]}
        numberOfLines={1}
      />
    </View>
  );
}

export function RowFooter({ c, confirmLabel, cancelLabel, onCancel, onConfirm, confirmInactive, confirmLoading, cancelDisabled, confirmBg, confirmFg, fontSize, verticalPadding, minHeight, horizontalInset, containerPaddingBottom, borderTop }: FooterModel) {
  return (
    <View
      style={[
        styles.row,
        borderTop && styles.borderTop,
        borderTop && { borderTopColor: c.border },
        { paddingHorizontal: horizontalInset, paddingBottom: containerPaddingBottom },
      ]}
    >
      {cancelLabel && onCancel ? (
        <FooterButton
          label={cancelLabel}
          onPress={onCancel}
          disabled={cancelDisabled}
          backgroundColor={c.background}
          textColor={c.text}
          fontSize={fontSize}
          style={[
            styles.button,
            styles.stretchButton,
            { paddingVertical: verticalPadding, minHeight },
          ]}
          borderColor={c.border}
        />
      ) : null}
      <FooterButton
        label={confirmLabel}
        onPress={onConfirm}
        disabled={confirmInactive}
        loading={confirmLoading}
        backgroundColor={confirmBg}
        textColor={confirmFg}
        fontSize={fontSize}
        style={[
          styles.button,
          styles.stretchButton,
          { paddingVertical: verticalPadding, minHeight },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  compactRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
  },
  column: {
    gap: SPACING.md,
  },
  borderTop: {
    borderTopWidth: BORDER_WIDTH.hairline,
    paddingTop: SPACING.lg,
    marginTop: 0,
  },
  button: {
    paddingVertical: SPACING.md,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH.hairline,
    borderColor: 'transparent',
  },
  stretchButton: {
    flex: 1,
  },
  compactButton: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: COMPACT_FOOTER_BUTTON_WIDTH,
    maxWidth: COMPACT_FOOTER_BUTTON_MAX_WIDTH,
    paddingHorizontal: 0,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    height: ACTION_BUTTON_HEIGHT,
  },
  stackedButton: {
    flex: 1,
    height: ACTION_BUTTON_HEIGHT,
    minHeight: ACTION_BUTTON_HEIGHT,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH.hairline,
    borderColor: 'transparent',
  },
  stackedCancel: {
    alignSelf: 'stretch',
  },
});
