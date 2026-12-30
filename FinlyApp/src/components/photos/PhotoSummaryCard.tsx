import { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { t } from '../../i18n';
import { MAX_BACKUP_BYTES, PHOTO_BACKUP_TONES } from '../../constants/types';
import { ALPHA_BORDER, ALPHA_FAINT } from '../../constants/alpha';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { withAlpha } from '../../utils/color';
import { CARD_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import ProgressBar from '../ProgressBar';
import type { PhotoSummary } from '../../utils/photoLibrary';
import { resolvePhotoSummaryProgress } from '../../utils/photoSummary';

export const PHOTO_SUMMARY_TEST_IDS = {
  card: 'photo-summary-card',
  track: 'photo-backup-track',
  fill: 'photo-backup-fill',
} as const;

interface Props {
  summary?: PhotoSummary;
}

/** Library size, the embedded-backup estimate and unlinked stored files. */
function PhotoSummaryCard({ summary }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const formatBytes = useFormatBytes();

  const { photoCount, fillPercent, tone } = resolvePhotoSummaryProgress(summary);
  const barColor = tone === PHOTO_BACKUP_TONES.danger
    ? c.red
    : tone === PHOTO_BACKUP_TONES.warning ? c.warning : c.primary;

  return (
    <View
      testID={PHOTO_SUMMARY_TEST_IDS.card}
      style={[styles.summary, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <View style={styles.row}>
        <Text
          numberOfLines={1}
          style={[styles.count, { color: c.text, fontSize: fs(FONT_SIZES.title) }]}
        >
          {labels.photos_count(photoCount)}
        </Text>
        <Text style={[styles.size, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
          {formatBytes(summary?.bytes ?? 0)}
        </Text>
      </View>

      <View style={styles.bar}>
        <ProgressBar
          trackTestID={PHOTO_SUMMARY_TEST_IDS.track}
          fillTestID={PHOTO_SUMMARY_TEST_IDS.fill}
          percent={fillPercent}
          barColor={barColor}
          trackBackground={withAlpha(c.textSecondary, ALPHA_FAINT)}
          trackBorder={withAlpha(c.textSecondary, ALPHA_BORDER)}
        />
      </View>
      <Text style={[styles.caption, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
        {labels.photos_backup_estimate(formatBytes(summary?.backupEstimate ?? 0), formatBytes(MAX_BACKUP_BYTES))}
      </Text>

      {summary && summary.unlinkedBytes > 0 ? (
        <Text style={[styles.unlinked, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
          {labels.photos_unlinked(formatBytes(summary.unlinkedBytes))}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CARD_BORDER_RADIUS,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  count: {
    fontWeight: FONT_WEIGHTS.bold,
    flexShrink: 1,
  },
  size: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  bar: {
    marginTop: SPACING.md,
  },
  caption: {
    marginTop: SPACING.xsMid,
  },
  unlinked: {
    marginTop: SPACING.sm,
  },
});

export default memo(PhotoSummaryCard);
