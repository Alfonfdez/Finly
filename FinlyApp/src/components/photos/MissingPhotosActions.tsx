import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ALPHA_SUBTLE } from '../../constants/alpha';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { withAlpha } from '../../utils/color';
import { BORDER_WIDTH, BUTTON_BORDER_RADIUS } from '../componentStyles';

interface Props {
  missingOnly: boolean;
  onToggleFilter: () => void;
  onRemove: () => void;
}

/** Filter/remove buttons of the missing-photos warning card. */
export default function MissingPhotosActions({ missingOnly, onToggleFilter, onRemove }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={styles.actions}>
      <TouchableOpacity
        onPress={onToggleFilter}
        style={[
          styles.button,
          {
            borderColor: missingOnly ? c.warning : c.border,
            backgroundColor: missingOnly ? withAlpha(c.warning, ALPHA_SUBTLE) : c.surface,
          },
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: missingOnly }}
        accessibilityLabel={missingOnly ? labels.photos_show_all : labels.photos_show_missing}
      >
        <Text style={[styles.buttonText, { color: missingOnly ? c.warning : c.text, fontSize: fs(FONT_SIZES.compact) }]}>
          {missingOnly ? labels.photos_show_all : labels.photos_show_missing}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onRemove}
        style={[
          styles.button,
          {
            borderColor: c.red,
            backgroundColor: withAlpha(c.red, ALPHA_SUBTLE),
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={labels.photos_remove_missing}
      >
        <Text style={[styles.buttonText, { color: c.red, fontSize: fs(FONT_SIZES.compact) }]}>
          {labels.photos_remove_missing}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PHOTO_CARD_METRICS.missing.actionsGap,
  },
  button: {
    flexGrow: 1,
    flexBasis: PHOTO_CARD_METRICS.missing.buttonBasis,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: PHOTO_CARD_METRICS.missing.buttonPaddingHorizontal,
    paddingVertical: PHOTO_CARD_METRICS.missing.buttonPaddingVertical,
  },
  buttonText: {
    fontWeight: FONT_WEIGHTS.semibold,
    textAlign: 'center',
  },
});
