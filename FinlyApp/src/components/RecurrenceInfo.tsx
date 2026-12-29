import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { BORDER_WIDTH } from './componentStyles';

interface Props {
  /** Human-readable recurrence summary (frequency + end date). */
  summary: string;
  /** First (create) or next (edit) transaction line. */
  firstLine: string;
  /** Extra lines: how many transactions will be created / skipped / back-filled. */
  detailLines: string[];
}

/** Always-present "Summary" block inside the recurring card. */
export default function RecurrenceInfo({ summary, firstLine, detailLines }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={[styles.container, { borderTopColor: c.border }]}>
      <Text style={[styles.title, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
        {labels.recurring_info_title}
      </Text>
      <Text style={[styles.summary, { color: c.primary, fontSize: fs(FONT_SIZES.compact) }]}>{summary}</Text>
      <Text style={[styles.line, { color: c.text, fontSize: fs(FONT_SIZES.small) }]}>{firstLine}</Text>
      {detailLines.map((line, index) => (
        <Text key={index} style={[styles.detail, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
          {line}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.mdMid,
    paddingTop: SPACING.md,
    borderTopWidth: BORDER_WIDTH.hairline,
  },
  title: { fontWeight: FONT_WEIGHTS.medium },
  summary: { fontWeight: FONT_WEIGHTS.semibold, marginTop: SPACING.xs },
  line: { marginTop: SPACING.xs, fontWeight: FONT_WEIGHTS.medium },
  detail: { marginTop: SPACING.xxs },
});
