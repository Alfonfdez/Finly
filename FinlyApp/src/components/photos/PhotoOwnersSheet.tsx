import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import type { PhotoOwnersTarget } from '../../utils/photoLibrary';
import { ICONS } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import ModalHeader from '../ModalHeader';
import ModalShell from '../ModalShell';
import PhotoOwnerRow from './PhotoOwnerRow';

interface Props {
  ownersFor: PhotoOwnersTarget | null;
  onClose: () => void;
  onOpenTransaction: (transactionId: number) => void;
}

/** "Used in" sheet: every transaction/category that references the selected photo. */
export default function PhotoOwnersSheet({ ownersFor, onClose, onOpenTransaction }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <ModalShell
      visible={ownersFor !== null}
      onClose={onClose}
    >
      <ModalHeader icon={ICONS.gallery} title={labels.photos_used_in} />
      <ScrollView style={styles.ownerList} contentContainerStyle={styles.ownerListContent}>
        {ownersFor?.photo.owners.map(owner => (
          <PhotoOwnerRow
            key={`${owner.categoryId}:${owner.transactionId}`}
            owner={owner}
            selected={owner.transactionId === ownersFor.currentTransactionId}
            onPress={() => onOpenTransaction(owner.transactionId)}
          />
        ))}
      </ScrollView>
      <TouchableOpacity
        onPress={onClose}
        style={[styles.ownerClose, { borderColor: c.border }]}
        accessibilityRole="button"
        accessibilityLabel={labels.common_close}
      >
        <Text style={[styles.closeText, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.common_close}
        </Text>
      </TouchableOpacity>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  ownerList: {
    marginTop: PHOTO_CARD_METRICS.owners.listMarginTop,
  },
  ownerListContent: {
    gap: PHOTO_CARD_METRICS.owners.rowGap,
  },
  ownerClose: {
    marginTop: PHOTO_CARD_METRICS.owners.closeMarginTop,
    alignItems: 'center',
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: PHOTO_CARD_METRICS.owners.closePaddingVertical,
  },
  closeText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
