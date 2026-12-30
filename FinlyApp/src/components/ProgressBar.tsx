import { View, StyleSheet } from 'react-native';
import { PHOTO_LIBRARY_METRICS } from '../constants/layout';
import { BORDER_WIDTH } from './componentStyles';

interface Props {
  percent: number;
  barColor: string;
  trackBackground: string;
  trackBorder: string;
  trackTestID?: string;
  fillTestID?: string;
}

/** Thin progress track used by summary/header cards. */
export default function ProgressBar({
  percent,
  barColor,
  trackBackground,
  trackBorder,
  trackTestID,
  fillTestID,
}: Props) {
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <View
      testID={trackTestID}
      style={[styles.track, { backgroundColor: trackBackground, borderColor: trackBorder }]}
    >
      <View
        testID={fillTestID}
        style={[styles.fill, { backgroundColor: barColor, width: `${clamped}%` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: PHOTO_LIBRARY_METRICS.progressHeight,
    borderRadius: PHOTO_LIBRARY_METRICS.progressRadius,
    borderWidth: BORDER_WIDTH.hairline,
    overflow: 'hidden',
  },
  fill: {
    height: PHOTO_LIBRARY_METRICS.progressFillHeight,
    borderRadius: PHOTO_LIBRARY_METRICS.progressFillRadius,
  },
});
