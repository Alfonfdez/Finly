import { t } from '../../i18n';
import DeleteConfirmationModal from '../DeleteConfirmationModal';
import GuardModal from '../GuardModal';
import BulkCategoryTransferModal from '../BulkCategoryTransferModal';
import type { BulkCategoryItem } from '../../hooks/useCategoryBulkDelete';
import type { Category } from '../../database/types';
import type { TransferTargetId } from '../../constants/types';

interface Props {
  selectedCount: number;
  deleteModalVisible: boolean;
  deleteBusy: boolean;
  deleteHasData: boolean;
  inUseCount: number;
  guardVisible: boolean;
  resolutionVisible: boolean;
  inUseCategories: BulkCategoryItem[];
  transferTargets: Category[];
  decisions: Record<number, TransferTargetId | null>;
  onPermanentDelete: () => void;
  onCloseDelete: () => void;
  onMoveTransactions: () => void;
  onCloseGuard: () => void;
  onDecide: (categoryId: number, decision: TransferTargetId | null) => void;
  onConfirmResolution: () => void;
  onCloseResolution: () => void;
}

export default function CategoriesModals({
  selectedCount,
  deleteModalVisible,
  deleteBusy,
  deleteHasData,
  inUseCount,
  guardVisible,
  resolutionVisible,
  inUseCategories,
  transferTargets,
  decisions,
  onPermanentDelete,
  onCloseDelete,
  onMoveTransactions,
  onCloseGuard,
  onDecide,
  onConfirmResolution,
  onCloseResolution,
}: Props) {
  const labels = t();

  return (
    <>
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.categories_bulk_delete_confirm_title(selectedCount)}
        message={deleteHasData
          ? labels.categories_bulk_delete_confirm_message_data(inUseCount, selectedCount)
          : labels.categories_bulk_delete_confirm_message_empty}
        confirmLabel={labels.categories_bulk_delete_confirm_delete}
        onConfirm={onPermanentDelete}
        onCancel={onCloseDelete}
        moveLabel={deleteHasData ? labels.categories_bulk_delete_confirm_move : undefined}
        onMove={deleteHasData ? onMoveTransactions : undefined}
        busy={deleteBusy}
      />

      <GuardModal
        visible={guardVisible}
        title={labels.categories_bulk_delete_confirm_title(selectedCount)}
        message={labels.categories_bulk_delete_min_one}
        onClose={onCloseGuard}
      />

      <BulkCategoryTransferModal
        visible={resolutionVisible}
        categories={inUseCategories}
        targets={transferTargets}
        decisions={decisions}
        onDecide={onDecide}
        onConfirm={onConfirmResolution}
        onCancel={onCloseResolution}
      />
    </>
  );
}
