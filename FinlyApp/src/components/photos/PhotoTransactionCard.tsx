import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { t, getDisplayCategoryName } from '../../i18n';
import { TRANSACTION_TYPES } from '../../constants/types';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { parseDbDate } from '../../utils/dbDates';
import { formatDateLong } from '../../utils/dateFormat';
import { formatAmount } from '../../utils/currencyFormat';
import { nonMissingPhotoCount, type PhotoCategoryGroup, type PhotoEntry, type PhotoTransaction } from '../../utils/photoLibrary';
import { BORDER_WIDTH, CARD_BORDER_RADIUS } from '../componentStyles';
import PhotoCell from './PhotoCell';

interface Props {
  transaction: PhotoTransaction;
  group: PhotoCategoryGroup;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onOpenTransaction: (transactionId: number) => void;
  onPhotoPress: (transaction: PhotoTransaction, photo: PhotoEntry, index: number) => void;
  onShowOwners: (photo: PhotoEntry, currentTransactionId: number) => void;
}

/** One transaction inside a category section: header and its photo cells. */
function PhotoTransactionCard({
  transaction,
  group,
  selectMode,
  selectedIds,
  onOpenTransaction,
  onPhotoPress,
  onShowOwners,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const formatBytes = useFormatBytes();

  const categoryName = getDisplayCategoryName({ id: group.id, name: group.name });
  const title = transaction.description?.trim() || categoryName;
  const dateText = formatDateLong(parseDbDate(transaction.date), config.language);
  const amountText = `${transaction.type === TRANSACTION_TYPES.income ? '+' : '-'}${formatAmount(transaction.amount, config)}`;

  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => onOpenTransaction(transaction.id)}
        disabled={selectMode}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: selectMode }}
      >
        <View style={styles.headerInfo}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.meta, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}
          >
            {`${dateText} · ${amountText}`}
          </Text>
        </View>
        <Text
          numberOfLines={1}
          style={[styles.count, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}
        >
          {labels.photos_section_count(nonMissingPhotoCount(transaction.photos), formatBytes(transaction.bytes))}
        </Text>
      </TouchableOpacity>

      <View style={styles.photoRow}>
        {transaction.photos.map((photo, index) => (
          <PhotoCell
            key={`${photo.uri}-${index}`}
            transactionId={transaction.id}
            photo={photo}
            selectMode={selectMode}
            selectedIds={selectedIds}
            onPress={() => onPhotoPress(transaction, photo, index)}
            onShowOwners={onShowOwners}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CARD_BORDER_RADIUS,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.smMid,
  },
  headerInfo: {
    flex: 1,
    gap: SPACING.xxs,
  },
  title: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  meta: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  count: {
    flexShrink: 1,
    textAlign: 'right',
    fontWeight: FONT_WEIGHTS.medium,
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PHOTO_LIBRARY_METRICS.rowGap,
    marginTop: PHOTO_LIBRARY_METRICS.rowGapBefore,
  },
});

export default memo(PhotoTransactionCard);
