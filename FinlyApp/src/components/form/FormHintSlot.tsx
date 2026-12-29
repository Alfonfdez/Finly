import { View, Text, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { TEST_IDS } from '../../constants/testIds';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

/** Line height factor of the 12px hint text; used to size the reserved band. */
const LINE_HEIGHT = 1.4;

/** Lines of room kept by every band, so the buttons around them never move. */
export const HINT_SLOT_LINES = 2;

/** `error` (red) is the "why you can't save" hint above Save; `muted` is the
 *  explanation that sits above a disabled Delete. */
export const HINT_TONES = {
  error: 'error',
  muted: 'muted',
} as const;

export type HintTone = keyof typeof HINT_TONES;

interface Props {
  /** The message, or an empty string / null for a blank (still reserved) band. */
  message?: string | null;
  /** Both tones are reserved so nothing shifts when a message appears or disappears. */
  tone?: HintTone;
  style?: StyleProp<ViewStyle>;
}

export default function FormHintSlot({ message, tone = HINT_TONES.error, style }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const muted = tone === HINT_TONES.muted;
  const text = message ?? '';

  return (
    <View
      testID={muted ? TEST_IDS.formMutedSlot : TEST_IDS.formHintSlot}
      style={[styles.slot, { minHeight: Math.round(fs(FONT_SIZES.small) * LINE_HEIGHT * HINT_SLOT_LINES) }, style]}
    >
      {text !== '' && (
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          style={[styles.text, { color: muted ? c.textSecondary : c.red, fontSize: fs(FONT_SIZES.small) }]}
        >
          {text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  text: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.medium,
  },
});
