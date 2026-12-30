import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { ALPHA_SUBTLE } from '../../constants/alpha';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { withAlpha } from '../../utils/color';
import { BORDER_WIDTH, CARD_BORDER_RADIUS } from '../componentStyles';
import MissingPhotosActions from './MissingPhotosActions';

interface Props {
  missingCount: number;
  missingOnly: boolean;
  onToggleFilter: () => void;
  onRemove: () => void;
}

/** Warning card under the summary: explain, filter and remove missing references. */
function MissingPhotosCard({ missingCount, missingOnly, onToggleFilter, onRemove }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: withAlpha(c.warning, ALPHA_SUBTLE),
          borderColor: c.warning,
        },
      ]}
    >
      <View style={styles.header}>
        <Ionicons name={ICONS.warning} size={ICON_SIZES.control} color={c.warning} />
        <View style={styles.headingText}>
          <Text style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.photos_missing_count(missingCount)}
          </Text>
          <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
            {labels.photos_missing_message}
          </Text>
        </View>
      </View>
      <MissingPhotosActions
        missingOnly={missingOnly}
        onToggleFilter={onToggleFilter}
        onRemove={onRemove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CARD_BORDER_RADIUS,
    padding: PHOTO_CARD_METRICS.missing.padding,
    marginBottom: PHOTO_CARD_METRICS.missing.marginBottom,
    gap: PHOTO_CARD_METRICS.missing.gap,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: PHOTO_CARD_METRICS.missing.headerGap,
  },
  headingText: {
    flex: 1,
    gap: PHOTO_CARD_METRICS.missing.textGap,
  },
  title: {
    fontWeight: FONT_WEIGHTS.bold,
  },
  message: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});

export default memo(MissingPhotosCard);
