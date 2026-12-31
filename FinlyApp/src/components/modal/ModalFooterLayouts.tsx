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

interface FooterButtonPresentation {
  style?: StyleProp<ViewStyle>;
  numberOfLines?: number;
}

function ConfirmFooterButton({ model, style, numberOfLines }: { model: FooterModel } & FooterButtonPresentation) {
  return (
    <FooterButton
      label={model.confirmLabel}
      onPress={model.onConfirm}
      disabled={model.confirmInactive}
      loading={model.confirmLoading}
      backgroundColor={model.confirmBg}
      textColor={model.confirmFg}
      fontSize={model.fontSize}
      style={style}
      numberOfLines={numberOfLines}
    />
  );
}

function CancelFooterButton({ model, style, numberOfLines }: { model: FooterModel } & FooterButtonPresentation) {
  if (!model.cancelLabel || !model.onCancel) return null;
  return (
    <FooterButton
      label={model.cancelLabel}
      onPress={model.onCancel}
      disabled={model.cancelDisabled}
      backgroundColor={model.c.background}
      textColor={model.c.text}
      fontSize={model.fontSize}
      style={style}
      borderColor={model.c.border}
      numberOfLines={numberOfLines}
    />
  );
}

function footerContainerStyle(model: FooterModel, layoutStyle: StyleProp<ViewStyle>) {
  return [
    layoutStyle,
    model.borderTop && styles.borderTop,
    model.borderTop && { borderTopColor: model.c.border },
    { paddingHorizontal: model.horizontalInset, paddingBottom: model.containerPaddingBottom },
    model.containerStyle,
  ];
}

export function SingleFooter(model: FooterModel) {
  return (
    <View style={footerContainerStyle(model, styles.column)}>
      <ConfirmFooterButton
        model={model}
        style={[
          styles.button,
          styles.stretchButton,
          { paddingVertical: model.verticalPadding, minHeight: model.minHeight },
        ]}
      />
    </View>
  );
}

export function StackedFooter(model: FooterModel) {
  return (
    <View style={footerContainerStyle(model, styles.column)}>
      <View style={styles.actionRow}>
        <FooterButton
          label={model.moveLabel ?? ''}
          onPress={model.onMove}
          backgroundColor={model.c.primary}
          textColor={model.c.background}
          fontSize={model.fontSize}
          style={styles.stackedButton}
          numberOfLines={2}
        />
        <ConfirmFooterButton model={model} style={styles.stackedButton} numberOfLines={2} />
      </View>
      <CancelFooterButton model={model} style={[styles.stackedButton, styles.stackedCancel]} numberOfLines={2} />
    </View>
  );
}

export function CompactFooter(model: FooterModel) {
  const compactButtonStyle = [
    styles.button,
    styles.compactButton,
    { paddingVertical: model.verticalPadding, minHeight: model.minHeight },
  ];
  return (
    <View style={footerContainerStyle(model, styles.compactRow)}>
      <CancelFooterButton model={model} style={compactButtonStyle} numberOfLines={1} />
      <ConfirmFooterButton model={model} style={compactButtonStyle} numberOfLines={1} />
    </View>
  );
}

export function RowFooter(model: FooterModel) {
  const buttonStyle = [
    styles.button,
    styles.stretchButton,
    { paddingVertical: model.verticalPadding, minHeight: model.minHeight },
  ];
  return (
    <View style={footerContainerStyle(model, styles.row)}>
      <CancelFooterButton model={model} style={buttonStyle} />
      <ConfirmFooterButton model={model} style={buttonStyle} />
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
