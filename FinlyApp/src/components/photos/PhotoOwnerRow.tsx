import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { getDisplayCategoryName } from '../../i18n';
import type { PhotoOwner } from '../../utils/photoLibrary';
import { photoOwnerTitle } from '../../utils/photoItemMeta';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { SPACING } from '../../constants/spacing';
import { BORDER_WIDTH, CONTROL_BORDER_RADIUS } from '../componentStyles';

interface Props {
  owner: PhotoOwner;
  selected: boolean;
  onPress: () => void;
}

/** One transaction/category row in the photo "used in" sheet. */
export default function PhotoOwnerRow({ owner, selected, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const categoryName = getDisplayCategoryName({ id: owner.categoryId, name: owner.categoryName });
  const title = photoOwnerTitle(owner, categoryName);

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.ownerRow, { borderColor: selected ? c.primary : c.border, backgroundColor: c.surface }]}
      accessibilityRole="button"
      accessibilityLabel={`${categoryName}, ${title}`}
    >
      <View style={styles.ownerText}>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.category, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}
        >
          {categoryName}
        </Text>
      </View>
      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.small} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PHOTO_CARD_METRICS.owners.rowInnerGap,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CONTROL_BORDER_RADIUS,
    padding: SPACING.md,
  },
  ownerText: {
    flex: 1,
    gap: PHOTO_CARD_METRICS.owners.textGap,
  },
  title: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  category: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});
