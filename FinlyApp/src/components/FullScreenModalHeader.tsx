import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import type { IconName } from '../constants/types';
import ModalTitle from './ModalTitle';
import { SPACING } from '../constants/spacing';
import { BORDER_WIDTH } from './componentStyles';

interface Props {
  title: string;
  icon?: IconName;
  right?: ReactNode;
}

export default function FullScreenModalHeader({ title, icon, right }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View style={[styles.header, { borderBottomColor: c.border }]}>
      <ModalTitle
        title={title}
        icon={icon}
        style={right != null ? styles.titleWithRight : undefined}
      />
      {right != null && <View style={styles.right}>{right}</View>}
    </View>
  );
}

const HEADER_MIN_HEIGHT = 52;

const styles = StyleSheet.create({
  header: {
    position: 'relative',
    minHeight: HEADER_MIN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  titleWithRight: {
    paddingHorizontal: 44,
  },
  right: {
    position: 'absolute',
    top: 0,
    right: SPACING.lg,
    bottom: 0,
    justifyContent: 'center',
  },
});
