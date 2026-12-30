import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t, getDisplayCategoryName } from '../../i18n';
import { ICONS } from '../../constants/icons';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import EmptyState from '../EmptyState';
import CategoryTile from '../CategoryTile';
import type { Category } from '../../database/types';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Section {
  label: string | null;
  data: Category[];
}

interface Props {
  sections: Section[];
  selectedIds: number[];
  onToggle: (id: number) => void;
}

export default function CategoryFilterSections({ sections, selectedIds, onToggle }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  if (sections.every(section => section.data.length === 0)) {
    return <EmptyState icon={ICONS.search} message={labels.filter_no_results} />;
  }

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      {sections.map((section, sIdx) => (
        <View key={sIdx}>
          {section.label && (
            <Text style={[styles.sectionHeader, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
              {section.label}
            </Text>
          )}
          <View style={styles.grid}>
            {section.data.map((cat) => (
              <CategoryTile
                key={cat.id}
                icon={cat.icon}
                color={cat.color}
                shape={badgeShapeFor(config, BADGE_KINDS.category)}
                label={getDisplayCategoryName(cat)}
                selected={selectedIds.includes(cat.id)}
                selectMode
                onPress={() => onToggle(cat.id)}
              />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.lg,
  },
  sectionHeader: {
    fontWeight: FONT_WEIGHTS.semibold,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.md,
  },
});
