import { View, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { t, getDisplayCategoryName } from '../../i18n';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import type { Category } from '../../database/types';
import ModalHeader from '../ModalHeader';
import ModalEntitySubject from '../ModalEntitySubject';
import CategoryTransferBody from './CategoryTransferBody';
import ModalFooter from '../ModalFooter';
import type { IconName, TransferTargetId } from '../../constants/types';
import type { BulkCategoryItem } from '../../hooks/useCategoryBulkDelete';
import { WHITE } from '../../constants/themes';
import { ICONS } from '../../constants/icons';
import { SPACING } from '../../constants/spacing';
import { MIN_TOUCH_TARGET } from '../componentStyles';

interface Props {
  pickerCategory?: BulkCategoryItem;
  pickerDecision: TransferTargetId | null;
  targets: Category[];
  onSelect: (id: TransferTargetId) => void;
  onClose: () => void;
}

export default function BulkCategoryPickerView({
  pickerCategory, pickerDecision, targets, onSelect, onClose,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const labels = t();

  return (
    <>
      <ModalHeader title={labels.categories_bulk_move_title} icon={ICONS.transfer} />
      {pickerCategory ? (
        <View style={styles.subject}>
          <ModalEntitySubject
            name={getDisplayCategoryName(pickerCategory.category)}
            icon={pickerCategory.category.icon as IconName}
            color={pickerCategory.category.color}
            shape={badgeShapeFor(config, BADGE_KINDS.category)}
            subtitle={labels.categories_bulk_move_data(pickerCategory.txCount, pickerCategory.ruleCount)}
          />
        </View>
      ) : null}
      <CategoryTransferBody
        categories={targets}
        selectedId={pickerDecision}
        deleteOptionLabel={labels.categories_bulk_move_delete_option}
        onSelect={onSelect}
      />
      <ModalFooter
        cancelLabel={labels.cancel}
        confirmLabel={labels.modify_cat_select_confirm}
        onCancel={onClose}
        onConfirm={onClose}
        confirmDisabled={pickerDecision === null}
        minHeight={MIN_TOUCH_TARGET}
        disabledBg={c.textSecondary}
        disabledTextColor={WHITE}
      />
    </>
  );
}

const styles = StyleSheet.create({
  subject: {
    marginBottom: SPACING.sm,
  },
});
