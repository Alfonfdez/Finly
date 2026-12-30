import { useConfig } from '../../context/ConfigContext';
import { t, getDisplayCategoryName } from '../../i18n';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import { type IconName } from '../../constants/types';
import DeleteConfirmationModal from '../DeleteConfirmationModal';
import ModalEntitySubject from '../ModalEntitySubject';
import CategoryTransferModal from '../CategoryTransferModal';
import type { Category } from '../../database/types';

interface Props {
  category: Category;
  deleteVisible: boolean;
  selectVisible: boolean;
  sameTypeCategories: Category[];
  targetCategoryId: number | null;
  deleteHasTransactions: boolean;
  deleteHasRules: boolean;
  deleteRemovesData: boolean;
  deleteSubjectSubtitle?: string;
  busy: boolean;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onMove: () => void;
  onConfirmMove: () => void;
  onCancelMove: () => void;
  onSelectTarget: (id: number) => void;
}

export default function CategoryDeleteModals({
  category,
  deleteVisible,
  selectVisible,
  sameTypeCategories,
  targetCategoryId,
  deleteHasTransactions,
  deleteHasRules,
  deleteRemovesData,
  deleteSubjectSubtitle,
  busy,
  onConfirmDelete,
  onCancelDelete,
  onMove,
  onConfirmMove,
  onCancelMove,
  onSelectTarget,
}: Props) {
  const { config } = useConfig();
  const labels = t();

  return (
    <>
      <DeleteConfirmationModal
        visible={deleteVisible}
        title={labels.categories_bulk_delete_confirm_title(1)}
        subject={(
          <ModalEntitySubject
            name={getDisplayCategoryName(category)}
            icon={category.icon as IconName}
            color={category.color}
            shape={badgeShapeFor(config, BADGE_KINDS.category)}
            subtitle={deleteSubjectSubtitle}
          />
        )}
        message={deleteHasTransactions && deleteHasRules
          ? labels.modify_cat_delete_confirm_message_tx_rules
          : deleteHasTransactions
            ? labels.modify_cat_delete_confirm_message
            : deleteHasRules
              ? labels.modify_cat_delete_confirm_message_rules
              : labels.modify_cat_delete_confirm_message_empty}
        confirmLabel={labels.modify_cat_delete_confirm_delete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
        moveLabel={deleteRemovesData ? labels.modify_cat_delete_confirm_move : undefined}
        onMove={deleteRemovesData ? onMove : undefined}
        busy={busy}
      />

      <CategoryTransferModal
        visible={selectVisible}
        title={labels.categories_bulk_move_title}
        sourceCategory={category}
        sourceSubtitle={deleteSubjectSubtitle}
        categories={sameTypeCategories}
        selectedId={targetCategoryId}
        confirmLabel={labels.categories_bulk_move_confirm}
        cancelLabel={labels.cancel}
        onSelect={(id) => {
          if (typeof id === 'number') onSelectTarget(id);
        }}
        onConfirm={onConfirmMove}
        onCancel={onCancelMove}
      />
    </>
  );
}
