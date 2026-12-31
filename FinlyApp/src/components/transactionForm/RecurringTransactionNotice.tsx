import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { BUTTON_BORDER_RADIUS, CARD_BORDER_RADIUS, SECTION_GAP, recurringCardColors, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  updated: boolean;
  onAdopt: () => void;
  onEditRule: () => void;
}

export default function RecurringTransactionNotice({ updated, onAdopt, onEditRule }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={[styles.notice, recurringCardColors(c)]}>
      <View style={styles.noticeTitleRow}>
        <Ionicons name={ICONS.repeat} size={ICON_SIZES.body} color={c.primary} />
        <Text style={[styles.noticeTitle, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
          {labels.recurring_chip}
        </Text>
      </View>
      {updated && (
        <Text style={[styles.noticeText, { color: c.text, fontSize: fs(FONT_SIZES.small) }]}>
          {labels.recurring_updated_notice}
        </Text>
      )}
      <Text style={[styles.noticeText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
        {labels.recurring_edit_notice}
      </Text>
      {updated && (
        <TouchableOpacity
          style={[styles.noticeButton, { borderColor: c.primary }]}
          onPress={onAdopt}
          accessibilityRole="button"
        >
          <Ionicons name={ICONS.refresh} size={ICON_SIZES.body} color={c.primary} />
          <Text style={[styles.noticeButtonText, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>
            {labels.recurring_use_rule_values}
          </Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={[styles.noticeButton, { borderColor: c.primary }]}
        onPress={onEditRule}
        accessibilityRole="button"
      >
        <Ionicons name={ICONS.edit} size={ICON_SIZES.body} color={c.primary} />
        <Text style={[styles.noticeButtonText, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.recurring_edit_rule}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    gap: SPACING.sm,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CARD_BORDER_RADIUS,
    padding: SPACING.md,
    marginTop: SECTION_GAP,
    marginBottom: SPACING.lg,
  },
  noticeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
  },
  noticeTitle: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  noticeText: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  noticeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
  },
  noticeButtonText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
