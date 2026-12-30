import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { SPACING } from '../../constants/spacing';
import type { PhotoCategoryGroup, PhotoEntry, PhotoTransaction } from '../../utils/photoLibrary';
import PhotoCategoryHeader from './PhotoCategoryHeader';
import PhotoTransactionCard from './PhotoTransactionCard';

interface Props {
  group: PhotoCategoryGroup;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onOpenCategory: (categoryId: number) => void;
  onOpenTransaction: (transactionId: number) => void;
  onPhotoPress: (transaction: PhotoTransaction, photo: PhotoEntry, index: number) => void;
  onShowOwners: (photo: PhotoEntry, currentTransactionId: number) => void;
}

/** One category group in the Photos list: header and transaction cards. */
function PhotoCategorySection({
  group,
  selectMode,
  selectedIds,
  onOpenCategory,
  onOpenTransaction,
  onPhotoPress,
  onShowOwners,
}: Props) {
  return (
    <View style={styles.section}>
      <PhotoCategoryHeader
        group={group}
        onPress={() => onOpenCategory(group.id)}
        disabled={selectMode}
      />
      {group.transactions.map(transaction => (
        <PhotoTransactionCard
          key={transaction.id}
          transaction={transaction}
          group={group}
          selectMode={selectMode}
          selectedIds={selectedIds}
          onOpenTransaction={onOpenTransaction}
          onPhotoPress={onPhotoPress}
          onShowOwners={onShowOwners}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
});

export default memo(PhotoCategorySection);
