import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { CONTROL_BORDER_RADIUS, MIN_TOUCH_TARGET, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import type { SuggestionWebPressProps } from '../../hooks/useCommentSuggestions';

interface Props {
  suggestions: string[];
  onSelect: (text: string) => void;
  onPressIn: () => void;
  onPressOut: () => void;
  webPressProps: SuggestionWebPressProps;
}

export default function CommentSuggestionsPanel({
  suggestions,
  onSelect,
  onPressIn,
  onPressOut,
  webPressProps,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  if (suggestions.length === 0) return null;

  return (
    <View style={[styles.suggestionsPanel, { backgroundColor: c.surface, borderColor: c.border }]}>
      <View style={[styles.suggestionsHeader, { borderBottomColor: c.border }]}>
        <Ionicons name={ICONS.hint} size={ICON_SIZES.inline} color={c.textSecondary} accessible={false} />
        <Text accessibilityRole="header" style={[styles.suggestionsTitle, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
          {labels.add_comment_suggestions}
        </Text>
        <Text style={[styles.suggestionsHint, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
          {labels.add_comment_suggestions_hint}
        </Text>
      </View>
      {suggestions.map((item, i) => (
        <TouchableOpacity
          key={item}
          accessibilityRole="button"
          accessibilityLabel={item}
          accessibilityHint={labels.add_comment_suggestions_hint}
          style={[
            styles.suggestionItem,
            { borderBottomColor: c.border },
            i === suggestions.length - 1 && styles.suggestionItemLast,
          ]}
          {...webPressProps}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={() => onSelect(item)}
        >
          <Text style={[styles.suggestionText, { color: c.text, fontSize: fs(FONT_SIZES.compact) }]} numberOfLines={1}>
            {item}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  suggestionsPanel: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CONTROL_BORDER_RADIUS,
    marginBottom: SPACING.smMid,
    overflow: 'hidden',
  },
  suggestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  suggestionsTitle: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  suggestionsHint: {
    marginLeft: 'auto',
    fontWeight: FONT_WEIGHTS.medium,
  },
  suggestionItem: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
    borderBottomWidth: BORDER_WIDTH.hairline,
    cursor: 'pointer',
  },
  suggestionItemLast: {
    borderBottomWidth: BORDER_WIDTH.none,
    borderBottomLeftRadius: CONTROL_BORDER_RADIUS,
    borderBottomRightRadius: CONTROL_BORDER_RADIUS,
  },
  suggestionText: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});
