import type { Category } from '../database/types';
import ModalShell from './ModalShell';
import BulkCategoryDecisionList from './categoryTransfer/BulkCategoryDecisionList';
import BulkCategoryPickerView from './categoryTransfer/BulkCategoryPickerView';
import type { TransferTargetId } from '../constants/types';
import type { BulkCategoryItem } from '../hooks/useCategoryBulkDelete';
import { useBulkCategoryTransfer } from '../hooks/useBulkCategoryTransfer';

interface Props {
  visible: boolean;
  categories: BulkCategoryItem[];
  targets: Category[];
  decisions: Record<number, TransferTargetId | null>;
  onDecide: (categoryId: number, decision: TransferTargetId | null) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function BulkCategoryTransferModal({
  visible,
  categories,
  targets,
  decisions,
  onDecide,
  onConfirm,
  onCancel,
}: Props) {
  const {
    pickerFor, openPicker, closePicker, decisionLabel,
    pickerCategory, pickerDecision, allResolved, selectTarget,
  } = useBulkCategoryTransfer({ categories, targets, decisions, onDecide });

  return (
    <ModalShell visible={visible} onClose={pickerFor !== null ? closePicker : onCancel}>
      {pickerFor !== null ? (
        <BulkCategoryPickerView
          pickerCategory={pickerCategory}
          pickerDecision={pickerDecision}
          targets={targets}
          onSelect={selectTarget}
          onClose={closePicker}
        />
      ) : (
        <BulkCategoryDecisionList
          categories={categories}
          decisions={decisions}
          decisionLabel={decisionLabel}
          allResolved={allResolved}
          onOpenPicker={openPicker}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      )}
    </ModalShell>
  );
}
