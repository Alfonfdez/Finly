import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  caption: string;
  onPress: () => void;
}

/** Shared-owner caption under a photo cell; opens the owners sheet. */
export default function PhotoSharedCaption({ caption, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.sharedCaption}
      accessibilityRole="button"
      accessibilityLabel={caption}
    >
      <Text
        numberOfLines={PHOTO_LIBRARY_METRICS.sharedCaptionLines}
        style={[styles.captionText, { color: c.primary, fontSize: fs(FONT_SIZES.micro) }]}
      >
        {caption}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  sharedCaption: {
    width: '100%',
  },
  captionText: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
