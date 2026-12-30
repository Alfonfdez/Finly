import { Text, StyleSheet, useWindowDimensions } from 'react-native';
import { memo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { IconName } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { isWeb } from '../utils/platform';
import { HEADER_ACTION_WIDTH } from '../constants/layout';
import { FONT_SIZES } from '../constants/fontSizes';
import { FONT_WEIGHTS } from '../constants/fontWeights';

const HEADER_TITLE_LINE_HEIGHT = 20;
const HEADER_TITLE_WEB_LINE_HEIGHT = 24;
const HEADER_TITLE_MIN_WIDTH = 140;
const HEADER_TITLE_RESERVED_WIDE = 100;
const HEADER_TITLE_RESERVED_NARROW = 150;

interface Props {
  icon: IconName;
  label: string;
  wide?: boolean;
  reserveRight?: boolean;
}

const HeaderTitle = memo(function HeaderTitle({
  icon, label, wide = false, reserveRight = false,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { width } = useWindowDimensions();
  const maxWidth = Math.max(
    HEADER_TITLE_MIN_WIDTH,
    width - (wide ? HEADER_TITLE_RESERVED_WIDE : HEADER_TITLE_RESERVED_NARROW) - (reserveRight ? HEADER_ACTION_WIDTH : 0),
  );
  return (
    <Text
      accessibilityLabel={label}
      numberOfLines={2}
      ellipsizeMode="tail"
      allowFontScaling={false}
      style={[
        styles.headerTitleText,
        {
          color: c.text,
          fontSize: fs(FONT_SIZES.navTitle),
          lineHeight: fs(isWeb ? HEADER_TITLE_WEB_LINE_HEIGHT : HEADER_TITLE_LINE_HEIGHT),
          maxWidth,
          textAlign: 'center',
        },
      ]}
    >
      <Ionicons name={icon} size={ICON_SIZES.control} color={c.text} accessible={false} aria-hidden /> {label}
    </Text>
  );
});

export default HeaderTitle;

const styles = StyleSheet.create({
  headerTitleText: {
    fontWeight: FONT_WEIGHTS.semibold,
    flexShrink: 1,
  },
});
