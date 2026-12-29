import { View, TouchableOpacity, Image, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WHITE } from '../constants/themes';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { t } from '../i18n';
import { SPACING } from '../constants/spacing';
import { VIEWER_BG } from './componentStyles';
import { Z_INDEX_RAISED } from '../constants/layout';

export default function PhotoViewer({
  photos, visible, selectedIndex, onClose,
}: {
  photos: string[];
  visible: boolean;
  selectedIndex: number;
  onClose: () => void;
}) {
  const labels = t();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.viewerOverlay}>
        <TouchableOpacity style={styles.viewerClose} onPress={onClose} accessibilityRole="button" accessibilityLabel={labels.common_close}>
          <Ionicons name={ICONS.close} size={ICON_SIZES.fab} color={WHITE} />
        </TouchableOpacity>
        {photos.length > 0 && (
          <Image source={{ uri: photos[selectedIndex] ?? photos[0] }} resizeMode="contain" style={styles.viewerImage} />
        )}
      </View>
    </Modal>
  );
}

const CLOSE_TOP_OFFSET = 48;

const styles = StyleSheet.create({
  viewerOverlay: {
    flex: 1,
    backgroundColor: VIEWER_BG,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewerClose: {
    position: 'absolute',
    top: CLOSE_TOP_OFFSET,
    right: SPACING.xl,
    zIndex: Z_INDEX_RAISED,
    padding: SPACING.sm,
  },
  viewerImage: {
    width: '90%',
    height: '80%',
  },
});
