import type { StyleProp, ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { WHITE } from '../constants/themes';
import { FOOTER_LAYOUTS, type FooterLayout } from '../constants/types';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { CompactFooter, RowFooter, SingleFooter, StackedFooter, type FooterModel } from './modal/ModalFooterLayouts';

interface Props {
  cancelLabel?: string;
  confirmLabel: string;
  onCancel?: () => void;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  /** The action is running: show a spinner and block a second press. */
  confirmLoading?: boolean;
  /** Block cancelling while the action is in flight. */
  cancelDisabled?: boolean;
  destructive?: boolean;
  layout?: FooterLayout;
  borderTop?: boolean;
  verticalPadding?: number;
  minHeight?: number;
  textSize?: number;
  disabledBg?: string;
  disabledTextColor?: string;
  horizontalInset?: number;
  containerPaddingBottom?: number;
  containerStyle?: StyleProp<ViewStyle>;
  moveLabel?: string;
  onMove?: () => void;
}

export default function ModalFooter({
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled = false,
  confirmLoading = false,
  cancelDisabled = false,
  destructive = false,
  layout = FOOTER_LAYOUTS.row,
  borderTop = false,
  verticalPadding = SPACING.md,
  minHeight,
  textSize = FONT_SIZES.body,
  disabledBg,
  disabledTextColor,
  horizontalInset = 0,
  containerPaddingBottom = 0,
  containerStyle,
  moveLabel,
  onMove,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const confirmInactive = confirmDisabled || confirmLoading;
  const confirmBg = confirmInactive
    ? (disabledBg ?? c.surface)
    : destructive
      ? c.red
      : c.primary;
  const confirmFg = confirmInactive
    ? (disabledTextColor ?? c.textSecondary)
    : destructive
      ? WHITE
      : c.background;

  const model: FooterModel = {
    c,
    confirmLabel,
    cancelLabel,
    moveLabel,
    onCancel,
    onConfirm,
    onMove,
    confirmInactive,
    confirmLoading,
    cancelDisabled,
    confirmBg,
    confirmFg,
    fontSize: fs(textSize),
    verticalPadding,
    minHeight,
    horizontalInset,
    containerPaddingBottom,
    borderTop,
    containerStyle,
  };

  if (layout === FOOTER_LAYOUTS.single) return <SingleFooter {...model} />;
  if (layout === FOOTER_LAYOUTS.stacked) return <StackedFooter {...model} />;
  if (layout === FOOTER_LAYOUTS.compact) return <CompactFooter {...model} />;
  return <RowFooter {...model} />;
}
