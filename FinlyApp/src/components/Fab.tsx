import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { BLACK } from '../constants/themes';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { isWeb } from '../utils/platform';

interface Props {
  onPress: () => void;
  accessibilityLabel: string;
}

export default function Fab({ onPress, accessibilityLabel }: Props) {
  const { activeColors: c } = useConfig();
  return (
    <TouchableOpacity
      style={[styles.fab, { backgroundColor: c.primary }, isWeb ? fabShadowWeb : fabShadowNative]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={ICONS.add} size={ICON_SIZES.fab} color={c.background} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 56,
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const fabShadowNative = {
  elevation: 6,
  shadowColor: BLACK,
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.3,
  shadowRadius: 4,
};

const fabShadowWeb = {
  boxShadow: '0 3px 6px rgba(0,0,0,0.3)',
};
