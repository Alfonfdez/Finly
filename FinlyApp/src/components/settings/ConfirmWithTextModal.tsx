import { TextInput, StyleSheet, type TextStyle } from 'react-native';
import ConfirmationModal from '../ConfirmationModal';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { DELETE_ALL_CONFIRMATION, type IconName } from '../../constants/types';
import { ICONS } from '../../constants/icons';
import { isWeb } from '../../utils/platform';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';

export interface ConfirmWithTextModalProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: IconName;
  confirmLabel: string;
  cancelLabel: string;
  text: string;
  onTextChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}

export default function ConfirmWithTextModal({
  visible,
  title,
  message,
  icon = ICONS.warning,
  confirmLabel,
  cancelLabel,
  text,
  onTextChange,
  onConfirm,
  onCancel,
  busy = false,
}: ConfirmWithTextModalProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  return (
    <ConfirmationModal
      visible={visible}
      title={title}
      icon={icon}
      message={message}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      onConfirm={onConfirm}
      onCancel={onCancel}
      confirmDisabled={text.toUpperCase() !== DELETE_ALL_CONFIRMATION}
      busy={busy}
    >
      <TextInput
        style={[styles.input, { backgroundColor: c.background, color: c.text, borderColor: c.border, fontSize: fs(FONT_SIZES.body) }, webInputFocusReset]}
        placeholder={labels.settings_delete_data_confirm_placeholder}
        placeholderTextColor={c.textSecondary}
        value={text}
        onChangeText={onTextChange}
        editable={!busy}
        accessibilityLabel={labels.settings_delete_data_confirm_placeholder}
        autoCapitalize="characters"
        autoCorrect={false}
      />
    </ConfirmationModal>
  );
}

const webInputFocusReset = isWeb ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

const styles = StyleSheet.create({
  input: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
});
