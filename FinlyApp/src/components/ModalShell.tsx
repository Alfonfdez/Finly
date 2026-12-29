import { type ReactNode, useEffect } from 'react';
import { Keyboard, Modal, View, StyleSheet, useWindowDimensions, type DimensionValue } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useKeyboardLift } from '../hooks/useKeyboardInset';
import { isWeb } from '../utils/platform';
import { OVERLAY_BG, MODAL_BORDER_RADIUS, MODAL_ELEVATION, MODAL_SIZING, MODAL_WEB_SHADOW, modalBoxHeight } from './componentStyles';

interface Props {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
  padding?: number;
  overlayPadding?: number;
  maxHeight?: DimensionValue;
  backgroundColor?: string;
  shadow?: boolean;
}

export default function ModalShell({
  visible,
  onClose,
  children,
  maxWidth = MODAL_SIZING.maxWidth,
  padding = MODAL_SIZING.boxPadding,
  overlayPadding = MODAL_SIZING.overlayPadding,
  maxHeight = `${MODAL_SIZING.maxHeightPercent}%` as DimensionValue,
  backgroundColor,
  shadow = false,
}: Props) {
  const { activeColors: c } = useConfig();
  const { height: windowHeight } = useWindowDimensions();
  // A native Modal window does not always resize with the keyboard, so lift the (centred)
  // box above the keyboard ourselves. The lift is held briefly after the keyboard hides so a
  // button tap can finish before the box moves; it then drops back to the centred size (see
  // `useKeyboardLift`).
  const liftedInset = useKeyboardLift(visible);
  // Opening a modal is a context switch: blur the form input first, otherwise its
  // reveal hook can scroll the form behind the modal when the modal's input opens.
  useEffect(() => {
    if (visible) Keyboard.dismiss();
  }, [visible]);
  const boundedMaxHeight =
    typeof maxHeight === 'number'
      ? maxHeight
      : modalBoxHeight(windowHeight, parseFloat(String(maxHeight)));
  const availableHeight = Math.max(0, windowHeight - liftedInset - overlayPadding * 2);
  const effectiveMaxHeight = liftedInset > 0
    ? Math.min(boundedMaxHeight, availableHeight)
    : boundedMaxHeight;
  const shadowStyle = isWeb
    ? { boxShadow: MODAL_WEB_SHADOW }
    : { elevation: MODAL_ELEVATION };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { padding: overlayPadding, paddingBottom: overlayPadding + liftedInset }]}>
        <View
          accessibilityViewIsModal
          style={[
            styles.modal,
            { backgroundColor: backgroundColor ?? c.surface, maxWidth, padding, maxHeight: effectiveMaxHeight },
            shadow && shadowStyle,
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: OVERLAY_BG,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    width: '100%',
    borderRadius: MODAL_BORDER_RADIUS,
  },
});
