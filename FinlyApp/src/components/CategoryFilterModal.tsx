import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import SearchBar from './SearchBar';
import HeaderCloseButton from './HeaderCloseButton';
import FullScreenModalHeader from './FullScreenModalHeader';
import FormHintSlot from './form/FormHintSlot';
import { ariaStateFrom } from '../utils/accessibility';
import { CARD_BORDER_RADIUS, DISABLED_CONTROL_OPACITY } from './componentStyles';
import { type TransactionTypeFilter } from '../constants/types';
import { ICONS } from '../constants/icons';
import type { Category } from '../database/types';
import { TEST_IDS } from '../constants/testIds';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { useCategoryFilterSelection } from '../hooks/useCategoryFilterSelection';
import CategoryFilterPresets from './categoryFilter/CategoryFilterPresets';
import CategoryFilterSections from './categoryFilter/CategoryFilterSections';

interface Props {
  visible: boolean;
  categories: Category[];
  selectedIds: number[];
  type: TransactionTypeFilter;
  onApply: (ids: number[]) => void;
  onClose: () => void;
}

export default function CategoryFilterModal({ visible, categories, selectedIds, type, onApply, onClose }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const {
    localSelectedIds,
    searchText,
    setSearchText,
    presets,
    isPresetActive,
    handlePresetPress,
    handleToggleCategory,
    sections,
    noneSelected,
    applyLabel,
  } = useCategoryFilterSelection({ visible, categories, selectedIds, type });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
        <FullScreenModalHeader
          title={labels.filter_categories}
          icon={ICONS.grid}
          right={<HeaderCloseButton onPress={onClose} accessibilityLabel={labels.common_close} />}
        />

        <View style={styles.content}>
          <SearchBar
            placeholder={labels.add_cat_search}
            value={searchText}
            onChangeText={setSearchText}
            onClose={() => setSearchText('')}
          />

          <CategoryFilterPresets
            presets={presets}
            isPresetActive={isPresetActive}
            onPress={handlePresetPress}
          />

          <CategoryFilterSections
            sections={sections}
            selectedIds={localSelectedIds}
            onToggle={handleToggleCategory}
          />
        </View>

        <FormHintSlot message={noneSelected ? labels.filter_select_at_least_one : null} />

        <TouchableOpacity
          style={[
            styles.applyButton,
            {
              backgroundColor: c.primary,
              opacity: noneSelected ? DISABLED_CONTROL_OPACITY : 1,
            },
          ]}
          onPress={() => {
            if (!noneSelected) onApply(localSelectedIds);
          }}
          disabled={noneSelected}
          accessibilityRole="button"
          accessibilityState={{ disabled: noneSelected }}
          {...ariaStateFrom({ disabled: noneSelected })}
          testID={TEST_IDS.categoryFilterApply}
        >
          <Text style={[styles.applyText, { color: c.background, fontSize: fs(FONT_SIZES.title) }]}>
            {applyLabel}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  applyButton: {
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    paddingVertical: SPACING.mdMid,
    borderRadius: CARD_BORDER_RADIUS,
    alignItems: 'center',
  },
  applyText: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
