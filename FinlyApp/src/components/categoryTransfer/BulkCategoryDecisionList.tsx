import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { t, getDisplayCategoryName } from '../../i18n';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import ListItemRow from '../ListItemRow';
import ModalHeader from '../ModalHeader';
import ModalFooter from '../ModalFooter';
import type { TransferTargetId } from '../../constants/types';
import type { BulkCategoryItem } from '../../hooks/useCategoryBulkDelete';
import { WHITE } from '../../constants/themes';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { ALPHA_HIGHLIGHT } from '../../constants/alpha';
import { LIST_MODAL_MAX_HEIGHT } from '../../constants/layout';
import { LINE_HEIGHTS } from '../../constants/typography';
import { MIN_TOUCH_TARGET } from '../componentStyles';

interface Props {
  categories: BulkCategoryItem[];
  decisions: Record<number, TransferTargetId | null>;
  decisionLabel: (categoryId: number) => string;
  allResolved: boolean;
  onOpenPicker: (categoryId: number) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function BulkCategoryDecisionList({
  categories, decisions, decisionLabel, allResolved, onOpenPicker, onCancel, onConfirm,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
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
              shape={badgeShapeFor(config, BADGE_KINDS.category)}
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
              onPress={() => onOpenPicker(category.id)}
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
        minHeight={MIN_TOUCH_TARGET}
        disabledBg={c.textSecondary}
        disabledTextColor={WHITE}
      />
    </>
  );
}

const DECISION_MAX_WIDTH = 140;

const styles = StyleSheet.create({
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
