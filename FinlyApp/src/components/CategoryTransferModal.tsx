import { View, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { getDisplayCategoryName } from '../i18n';
import { BADGE_KINDS, badgeShapeFor } from '../utils/badgeShape';
import type { Category } from '../database/types';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import ModalEntitySubject from './ModalEntitySubject';
import CategoryTransferBody from './categoryTransfer/CategoryTransferBody';
import { WHITE } from '../constants/themes';
import type { IconName, TransferTargetId } from '../constants/types';
import { ICONS } from '../constants/icons';
import { SPACING } from '../constants/spacing';
import { MIN_TOUCH_TARGET } from './componentStyles';

export { CategoryTransferBody };

interface Props {
  visible: boolean;
  title: string;
  sourceCategory?: Category;
  sourceSubtitle?: string;
  categories: Category[];
  selectedId: TransferTargetId | null;
  confirmLabel: string;
  cancelLabel: string;
  deleteOptionLabel?: string;
  onSelect: (id: TransferTargetId) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function CategoryTransferModal({
  visible,
  title,
  sourceCategory,
  sourceSubtitle,
  categories,
  selectedId,
  confirmLabel,
  cancelLabel,
  deleteOptionLabel,
  onSelect,
  onConfirm,
  onCancel,
}: Props) {
  const { activeColors: c, config } = useConfig();

  return (
    <ModalShell visible={visible} onClose={onCancel}>
      <ModalHeader title={title} icon={ICONS.transfer} />
      {sourceCategory ? (
        <View style={styles.subject}>
          <ModalEntitySubject
            name={getDisplayCategoryName(sourceCategory)}
            icon={sourceCategory.icon as IconName}
            color={sourceCategory.color}
            shape={badgeShapeFor(config, BADGE_KINDS.category)}
            subtitle={sourceSubtitle}
          />
        </View>
      ) : null}
      <CategoryTransferBody
        categories={categories}
        selectedId={selectedId}
        deleteOptionLabel={deleteOptionLabel}
        onSelect={onSelect}
      />
      <ModalFooter
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        onCancel={onCancel}
        onConfirm={onConfirm}
        confirmDisabled={selectedId === null}
        minHeight={MIN_TOUCH_TARGET}
        disabledBg={c.textSecondary}
        disabledTextColor={WHITE}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  subject: {
    marginBottom: SPACING.sm,
  },
});
