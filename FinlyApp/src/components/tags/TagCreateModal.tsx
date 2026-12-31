import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS } from '../../constants/icons';
import { FOOTER_LAYOUTS, MAX_TAG_NAME_LENGTH } from '../../constants/types';
import ModalShell from '../ModalShell';
import ModalHeader from '../ModalHeader';
import ModalFooter from '../ModalFooter';
import { CONTROL_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import CharCounter from '../form/CharCounter';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  visible: boolean;
  newTag: string;
  error: string;
  isDisabled: boolean;
  onNameChange: (text: string) => void;
  onCreate: () => void;
  onCancel: () => void;
}

export default function TagCreateModal({
  visible,
  newTag,
  error,
  isDisabled,
  onNameChange,
  onCreate,
  onCancel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <ModalShell
      visible={visible}
      onClose={onCancel}
      maxWidth={380}
      padding={16}
      overlayPadding={24}
      backgroundColor={c.background}
    >
      <ModalHeader
        title={labels.add_tag_modal_title}
        icon={ICONS.tag}
        right={<CharCounter value={newTag.length} maxLength={MAX_TAG_NAME_LENGTH} />}
      />
      <TextInput
        style={[styles.modalInput, { backgroundColor: c.surface, color: c.text, fontSize: fs(FONT_SIZES.body), borderColor: error ? c.red : c.border }]}
        placeholder={labels.add_tag_name_placeholder}
        placeholderTextColor={c.textSecondary}
        value={newTag}
        onChangeText={onNameChange}
        maxLength={MAX_TAG_NAME_LENGTH}
        accessibilityLabel={labels.add_tag_name_placeholder}
      />
      <View style={[styles.modalErrorSlot, { minHeight: fs(FONT_SIZES.hero) }]}>
        {error ? (
          <Text
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={[styles.modalErrorText, { color: c.red, fontSize: fs(FONT_SIZES.compact) }]}
          >
            {error}
          </Text>
        ) : null}
      </View>
      <ModalFooter
        layout={FOOTER_LAYOUTS.compact}
        cancelLabel={labels.cancel}
        confirmLabel={labels.add_submit}
        onCancel={onCancel}
        onConfirm={onCreate}
        confirmDisabled={isDisabled}
        disabledBg={c.surface}
        disabledTextColor={c.textSecondary}
        verticalPadding={SPACING.md}
        textSize={FONT_SIZES.body}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  modalInput: {
    borderWidth: BORDER_WIDTH.hairline,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
    borderRadius: CONTROL_BORDER_RADIUS,
  },
  modalErrorSlot: {
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  modalErrorText: {
    fontWeight: FONT_WEIGHTS.medium,
    textAlign: 'center',
  },
});
