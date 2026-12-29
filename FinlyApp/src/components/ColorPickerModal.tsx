import { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import ColorPicker, { Panel1, HueSlider, OpacitySlider, Preview } from 'reanimated-color-picker';
import { useConfig } from '../context/ConfigContext';
import { useResetOnOpen } from '../hooks/useResetOnOpen';
import { ICONS } from '../constants/icons';
import { t } from '../i18n';
import { CARD_BORDER_RADIUS, PILL_RADIUS } from './componentStyles';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import { SPACING } from '../constants/spacing';

interface Props {
  visible: boolean;
  selectedColor: string | null;
  onSelect: (color: string) => void;
  onClose: () => void;
}

export default function ColorPickerModal({ visible, selectedColor, onSelect, onClose }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();
  const [tempColor, setTempColor] = useState(selectedColor ?? c.primary);

  const resetOnOpen = useCallback(() => {
    setTempColor(selectedColor ?? c.primary);
  }, [selectedColor, c.primary]);
  useResetOnOpen(visible, resetOnOpen);

  const handleConfirm = () => {
    onSelect(tempColor);
    onClose();
  };

  const handleChange = ({ hex }: { hex: string }) => {
    setTempColor(hex);
  };

  return (
    <ModalShell visible={visible} onClose={onClose} padding={20} overlayPadding={0}>
      <ModalHeader
        title={labels.create_cat_color_picker_title}
        icon={ICONS.appearance}
      />

      <View style={styles.pickerContainer}>
        <ColorPicker
          value={tempColor}
          onChangeJS={handleChange}
          style={styles.picker}
          boundedThumb
        >
          <Panel1 style={styles.panel} />
          <HueSlider style={styles.slider} />
          <OpacitySlider style={styles.slider} />
          <Preview hideInitialColor />
        </ColorPicker>
      </View>

      <ModalFooter
        cancelLabel={labels.cancel}
        confirmLabel={labels.create_cat_color_picker_ok}
        onCancel={onClose}
        onConfirm={handleConfirm}
        borderTop
      />
    </ModalShell>
  );
}

const PANEL_HEIGHT = 200;
const SLIDER_HEIGHT = 30;

const styles = StyleSheet.create({
  pickerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  picker: {
    width: '100%',
    padding: 0,
  },
  panel: {
    width: '100%',
    height: PANEL_HEIGHT,
    borderRadius: CARD_BORDER_RADIUS,
    marginBottom: SPACING.md,
  },
  slider: {
    width: '100%',
    height: SLIDER_HEIGHT,
    borderRadius: PILL_RADIUS,
    marginBottom: SPACING.md,
  },
});
