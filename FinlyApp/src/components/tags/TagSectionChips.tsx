import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ariaPressed } from '../../utils/accessibility';
import { CONTROL_BORDER_RADIUS, CHIP_BORDER_RADIUS } from '../componentStyles';
import ClearButton from '../ClearButton';
import type { Tag } from '../../database/types';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  filteredTags: Tag[];
  selectedTags: number[];
  showSearch: boolean;
  search: string;
  atTagLimit: boolean;
  onSearchChange: (text: string) => void;
  onSearchClear: () => void;
  onToggle: (id: number) => void;
  onOpenModal: () => void;
}

export default function TagSectionChips({
  filteredTags,
  selectedTags,
  showSearch,
  search,
  atTagLimit,
  onSearchChange,
  onSearchClear,
  onToggle,
  onOpenModal,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <>
      {showSearch && (
        <View style={styles.searchContainer}>
          <TextInput
            style={[styles.searchInput, { backgroundColor: c.surface, color: c.text, fontSize: fs(FONT_SIZES.body) }]}
            placeholder={labels.add_tag_search}
            placeholderTextColor={c.textSecondary}
            value={search}
            onChangeText={onSearchChange}
          />
          <ClearButton
            onPress={onSearchClear}
            accessibilityLabel={labels.a11y_clear_search}
          />
        </View>
      )}

      <View style={styles.tagsContainer}>
        {filteredTags.map(tag => (
          <TouchableOpacity
            key={tag.id}
            style={[
              styles.tag,
              { backgroundColor: selectedTags.includes(tag.id) ? c.primary : c.surface },
            ]}
            onPress={() => onToggle(tag.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedTags.includes(tag.id) }}
            {...ariaPressed(selectedTags.includes(tag.id))}
          >
            <Text
              style={[
                styles.tagText,
                { color: selectedTags.includes(tag.id) ? c.background : c.text, fontSize: fs(FONT_SIZES.compact) },
              ]}
            >
              {tag.name}
            </Text>
          </TouchableOpacity>
        ))}
        {!atTagLimit && (
          <TouchableOpacity
            style={[styles.tag, { backgroundColor: c.surface }]}
            onPress={onOpenModal}
            accessibilityRole="button"
          >
            <Text style={[styles.tagText, { color: c.primary, fontSize: fs(FONT_SIZES.compact) }]}>
              + {labels.add_tag_new}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.smMid,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: CONTROL_BORDER_RADIUS,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tag: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMid,
    borderRadius: CHIP_BORDER_RADIUS,
  },
  tagText: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});
