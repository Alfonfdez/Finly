import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { t, getDisplayCategoryName } from '../i18n';
import { badgeShapeFor } from '../utils/badgeShape';
import type { Category } from '../database/types';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ListItemRow from './ListItemRow';
import ModalEntitySubject from './ModalEntitySubject';
import { CategoryTransferBody } from './CategoryTransferModal';
import ModalFooter from './ModalFooter';
import { CATEGORY_TRANSFER_TARGETS, type IconName, type TransferTargetId } from '../constants/types';
import type { BulkCategoryItem } from '../hooks/useCategoryBulkDelete';
import { WHITE } from '../constants/themes';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_HIGHLIGHT } from '../constants/alpha';
import { LIST_MODAL_MAX_HEIGHT } from '../constants/layout';
import { LINE_HEIGHTS } from '../constants/typography';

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
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const [pickerFor, setPickerFor] = useState<number | null>(null);

  const targetById = useMemo(() => {
    const map = new Map<number, Category>();
    for (const target of targets) map.set(target.id, target);
    return map;
  }, [targets]);

  const decisionLabel = (categoryId: number): string => {
    const decision = decisions[categoryId];
    if (decision === CATEGORY_TRANSFER_TARGETS.delete) return labels.categories_bulk_move_delete_option;
    if (decision === null || decision === undefined) return labels.categories_bulk_move_choose;
    const target = targetById.get(decision);
    return target ? getDisplayCategoryName(target) : labels.categories_bulk_move_choose;
  };

  const pickerCategory = pickerFor !== null ? categories.find((item) => item.category.id === pickerFor) : undefined;
  const allResolved =
    categories.length > 0 && categories.every(({ category }) => decisions[category.id] != null);

  const pickerDecision = pickerFor !== null ? (decisions[pickerFor] ?? null) : null;

  return (
    <ModalShell visible={visible} onClose={pickerFor !== null ? () => setPickerFor(null) : onCancel}>
      {pickerFor !== null ? (
        <>
          <ModalHeader title={labels.categories_bulk_move_title} icon={ICONS.transfer} />
          {pickerCategory ? (
            <View style={styles.subject}>
              <ModalEntitySubject
                name={getDisplayCategoryName(pickerCategory.category)}
                icon={pickerCategory.category.icon as IconName}
                color={pickerCategory.category.color}
                shape={badgeShapeFor(config, 'category')}
                subtitle={labels.categories_bulk_move_data(pickerCategory.txCount, pickerCategory.ruleCount)}
              />
            </View>
          ) : null}
          <CategoryTransferBody
            categories={targets}
            selectedId={pickerDecision}
            deleteOptionLabel={labels.categories_bulk_move_delete_option}
            onSelect={(id) => onDecide(pickerFor, id)}
          />
          <ModalFooter
            cancelLabel={labels.cancel}
            confirmLabel={labels.modify_cat_select_confirm}
            onCancel={() => setPickerFor(null)}
            onConfirm={() => setPickerFor(null)}
            confirmDisabled={pickerDecision === null}
            minHeight={44}
            disabledBg={c.textSecondary}
            disabledTextColor={WHITE}
          />
        </>
      ) : (
        <>
          <ModalHeader title={labels.categories_bulk_move_title} icon={ICONS.transfer} />
          <ScrollView style={styles.list}>
            {categories.map(({ category, txCount, ruleCount }) => {
              const decision = decisions[category.id] ?? null;
              return (
                <ListItemRow
                  key={category.id}
                  title={getDisplayCategoryName(category)}
                  subtitle={labels.categories_bulk_move_data(txCount, ruleCount)}
                  icon={category.icon}
                  color={category.color}
                  shape={badgeShapeFor(config, 'category')}
                  badgeSize={36}
                  badgeIconSize={ICON_SIZES.control}
                  badgeRadius={8}
                  badgeAlpha={ALPHA_HIGHLIGHT}
                  badgeGap={12}
                  right={
                    <View style={styles.decision}>
                      <Text
                        style={[
                          styles.decisionText,
                          {
                            color: decision == null ? c.textSecondary : c.primary,
                            fontSize: fs(FONT_SIZES.compact),
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {decisionLabel(category.id)}
                      </Text>
                      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.body} color={c.textSecondary} />
                    </View>
                  }
                  onPress={() => setPickerFor(category.id)}
                  accessibilityLabel={getDisplayCategoryName(category)}
                  accessibilityState={{ expanded: false }}
                  divider
                />
              );
            })}
            <Text style={[styles.note, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
              {labels.categories_bulk_move_note}
            </Text>
          </ScrollView>
          <ModalFooter
            cancelLabel={labels.cancel}
            confirmLabel={labels.categories_bulk_move_confirm}
            onCancel={onCancel}
            onConfirm={onConfirm}
            confirmDisabled={!allResolved}
            minHeight={44}
            disabledBg={c.textSecondary}
            disabledTextColor={WHITE}
          />
        </>
      )}
    </ModalShell>
  );
}

const DECISION_MAX_WIDTH = 140;

const styles = StyleSheet.create({
  subject: {
    marginBottom: SPACING.sm,
  },
  list: {
    maxHeight: LIST_MODAL_MAX_HEIGHT,
    marginBottom: SPACING.lg,
  },
  decision: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginLeft: SPACING.md,
    maxWidth: DECISION_MAX_WIDTH,
  },
  decisionText: {
    fontWeight: FONT_WEIGHTS.semibold,
    flexShrink: 1,
  },
  note: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    lineHeight: LINE_HEIGHTS.compact,
  },
});
