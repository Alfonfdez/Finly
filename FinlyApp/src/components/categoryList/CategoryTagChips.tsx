import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { MAX_VISIBLE_TAGS } from '../../constants/types';
import { isUntaggedTag } from '../../utils/tagFilter';
import { ariaStateFrom } from '../../utils/accessibility';
import TagChip from '../TagChip';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface TagChipItem {
  tag_id: number;
  name: string;
}

interface Props {
  tags: TagChipItem[];
  expanded: boolean;
  onToggleExpand: () => void;
}

export default function CategoryTagChips({ tags, expanded, onToggleExpand }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  if (tags.length === 0) return null;
  const visibleTags = expanded ? tags : tags.slice(0, MAX_VISIBLE_TAGS);
  const hasMore = tags.length > MAX_VISIBLE_TAGS;

  return (
    <View style={styles.tagSection}>
      <View style={styles.tagChips}>
        {visibleTags.map((tag) => {
          const untagged = isUntaggedTag(tag.tag_id);
          return (
            <TagChip
              key={tag.tag_id}
              label={untagged ? labels.home_tag_untagged : tag.name}
              variant={untagged ? 'neutral' : 'primary'}
            />
          );
        })}
      </View>
      {hasMore && (
        <TouchableOpacity
          onPress={onToggleExpand}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          {...ariaStateFrom({ expanded })}
        >
          <Text style={[styles.viewAll, { color: c.primary, fontSize: fs(FONT_SIZES.tiny) }]}>
            {expanded ? labels.home_tag_show_less : labels.home_tag_view_all(tags.length)}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tagSection: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  tagChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xsMid,
  },
  viewAll: {
    marginTop: SPACING.xsMid,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
