import { useCallback } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConfig } from '../context/ConfigContext';
import { ICONS } from '../constants/icons';
import { t } from '../i18n';
import { isWeb } from '../utils/platform';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import FullScreenModalHeader from './FullScreenModalHeader';
import { useCalculator } from '../hooks/useCalculator';
import CalculatorDisplay from './calculator/CalculatorDisplay';
import CalculatorKeypad from './calculator/CalculatorKeypad';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface Props {
  visible: boolean;
  onAccept: (result: string) => void;
  onCancel: () => void;
}

export default function CalculatorModal({ visible, onAccept, onCancel }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();
  const { expression, hasError, resultDisplay, handleButton } = useCalculator(visible);

  const handleAccept = useCallback(() => {
    if (resultDisplay !== null && resultDisplay > 0 && !hasError) {
      onAccept(String(resultDisplay));
    }
  }, [resultDisplay, hasError, onAccept]);

  const content = (
    <>
      <FullScreenModalHeader title={labels.calc_title} icon={ICONS.calculator} />

      <CalculatorDisplay expression={expression} hasError={hasError} resultDisplay={resultDisplay} />

      <CalculatorKeypad expression={expression} hasError={hasError} onPress={handleButton} />

      <ModalFooter
        cancelLabel={labels.calc_cancel}
        confirmLabel={labels.calc_accept}
        onCancel={onCancel}
        onConfirm={handleAccept}
        confirmDisabled={resultDisplay === null || resultDisplay <= 0 || hasError}
        borderTop
        horizontalInset={SPACING.lg}
        containerPaddingBottom={SPACING.md}
        verticalPadding={SPACING.mdMid}
        textSize={FONT_SIZES.title}
        disabledBg={c.border}
      />
    </>
  );

  if (isWeb) {
    return (
      <ModalShell visible={visible} onClose={onCancel} padding={0} overlayPadding={0} backgroundColor={c.background} maxHeight={undefined}>
        {content}
      </ModalShell>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[mobileStyles.container, { backgroundColor: c.background }]}>
        {content}
      </SafeAreaView>
    </Modal>
  );
}

const mobileStyles = StyleSheet.create({
  container: { flex: 1 },
});
