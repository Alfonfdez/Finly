import { Text, StyleSheet } from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import type { IconName } from '../constants/types';
import { FONT_SIZES } from '../constants/fontSizes';
import { FONT_WEIGHTS } from '../constants/fontWeights';

export const MODAL_TITLE_ALIGNS = {
  center: 'center',
  left: 'left',
} as const;

export type ModalTitleAlign = (typeof MODAL_TITLE_ALIGNS)[keyof typeof MODAL_TITLE_ALIGNS];

interface Props {
  title: string;
  icon?: IconName;
  align?: ModalTitleAlign;
  style?: StyleProp<TextStyle>;
}

export default function ModalTitle({ title, icon, align = MODAL_TITLE_ALIGNS.center, style }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Text
      accessibilityRole="header"
      accessibilityLabel={title}
      style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.heading), textAlign: align }, style]}
    >
      {icon != null && (
        <>
          <Ionicons
            name={icon}
            size={fs(FONT_SIZES.heading)}
            color={c.text}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
          {' '}
        </>
      )}
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
