import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS } from '../../constants/icons';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import EmptyState from '../EmptyState';

interface Props {
  query: string;
  missingOnly: boolean;
  hasError: boolean;
}

/** Empty/no-results state for the Photos list. */
export default function PhotosEmptyState({ query, missingOnly, hasError }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const filtered = query.trim() !== '' || missingOnly;

  if (filtered) {
    return (
      <View style={styles.empty}>
        <EmptyState icon={ICONS.search} message={labels.filter_no_results} />
      </View>
    );
  }

  return (
    <View style={styles.empty}>
      <EmptyState icon={ICONS.gallery} message={labels.photos_empty} />
      {!hasError ? (
        <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.photos_empty_hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    minHeight: PHOTO_LIBRARY_METRICS.emptyMinHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  hint: {
    textAlign: 'center',
    paddingBottom: SPACING.lg,
  },
});
