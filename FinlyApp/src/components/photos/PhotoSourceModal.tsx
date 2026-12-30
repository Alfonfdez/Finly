import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { isNative } from '../../utils/platform';
import ModalShell from '../ModalShell';
import ModalHeader from '../ModalHeader';
import { CONTROL_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelectOption: (action: () => void) => void;
  onTakePhoto: () => void;
  onPickFromGallery: () => void;
}

export default function PhotoSourceModal({
  visible, onClose, onSelectOption, onTakePhoto, onPickFromGallery,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      backgroundColor={c.background}
    >
      <ModalHeader title={labels.add_photo_title} icon={ICONS.image} />
      {isNative && (
        <TouchableOpacity
          style={[styles.modalOption, { backgroundColor: c.surface }]}
          onPress={() => onSelectOption(onTakePhoto)}
          accessibilityRole="button"
        >
          <Ionicons name={ICONS.camera} size={ICON_SIZES.large} color={c.primary} accessible={false} />
          <Text style={[styles.modalOptionText, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.add_photo_camera}
          </Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={[styles.modalOption, { backgroundColor: c.surface }]}
        onPress={() => onSelectOption(onPickFromGallery)}
        accessibilityRole="button"
      >
        <Ionicons name={ICONS.gallery} size={ICON_SIZES.large} color={c.primary} accessible={false} />
        <Text style={[styles.modalOptionText, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
          {labels.add_photo_gallery}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.modalCancelButton, { backgroundColor: c.background, borderColor: c.border, borderWidth: BORDER_WIDTH.hairline }]}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={labels.cancel}
      >
        <Text style={[styles.modalCancelText, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.cancel}
        </Text>
      </TouchableOpacity>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: CONTROL_BORDER_RADIUS,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  modalOptionText: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  modalCancelButton: {
    padding: SPACING.md,
    borderRadius: CONTROL_BORDER_RADIUS,
    alignItems: 'center',
    marginTop: SPACING.sm,
    width: '100%',
  },
  modalCancelText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
