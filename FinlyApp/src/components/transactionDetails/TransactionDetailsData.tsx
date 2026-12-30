import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { formatAmount, AMOUNT_SIGNS } from '../../utils/currencyFormat';
import { formatDateLong } from '../../utils/dateFormat';
import { t, getDisplayCategoryName, getDisplayAccountName } from '../../i18n';
import { TRANSACTION_TYPES } from '../../constants/types';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TEST_IDS } from '../../constants/testIds';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import IconBadge from '../IconBadge';
import TagChip from '../TagChip';
import AmountText from '../AmountText';
import DataRow from '../DataRow';
import { BADGE_SIZES, CARD_BORDER_RADIUS, CONTROL_BORDER_RADIUS, DETAIL_PHOTO_SIZE, SMALL_BORDER_RADIUS } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import type { Account, Category, Transaction } from '../../database/types';

interface Props {
  transaction: Transaction;
  parsedPhotos: string[];
  category: Category | undefined;
  account: Account | undefined;
  transactionDate: Date | null;
  ruleName: string | null;
  ruleId: number | null;
  tagNames: { tag_id: number; name: string }[];
  onOpenPhoto: (index: number) => void;
  onEditRecurring: (ruleId: number) => void;
}

export default function TransactionDetailsData({
  transaction,
  parsedPhotos,
  category,
  account,
  transactionDate,
  ruleName,
  ruleId,
  tagNames,
  onOpenPhoto,
  onEditRecurring,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const isExpense = transaction.type === TRANSACTION_TYPES.expense;
  const typeColor = isExpense ? c.red : c.green;
  const catName = category ? getDisplayCategoryName(category) : '';
  const hasPhoto = parsedPhotos.length > 0;

  return (
    <View style={styles.dataSection}>
      <DataRow label={labels.details_amount} icon={ICONS.cash}>
        <AmountText
          text={`${isExpense ? AMOUNT_SIGNS.negative : AMOUNT_SIGNS.positive}${formatAmount(transaction.amount, config)}`}
          size={fs(FONT_SIZES.label)}
          color={typeColor}
          style={styles.dataValue}
        />
      </DataRow>

      <DataRow label={labels.details_account} icon={ICONS.wallet}>
        {account && (
          <NamedEntityBadge
            icon={account.icon}
            color={account.color}
            shape={badgeShapeFor(config, BADGE_KINDS.account)}
            name={getDisplayAccountName(account)}
            c={c}
            fs={fs}
          />
        )}
      </DataRow>

      <DataRow label={labels.details_category} icon={ICONS.grid}>
        {category && (
          <NamedEntityBadge
            icon={category.icon}
            color={category.color}
            shape={badgeShapeFor(config, BADGE_KINDS.category)}
            name={catName}
            c={c}
            fs={fs}
          />
        )}
      </DataRow>

      <DataRow label={labels.details_date} icon={ICONS.calendar}>
        <Text style={[styles.dataValue, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
          {transactionDate ? formatDateLong(transactionDate, config.language) : ''}
        </Text>
      </DataRow>

      <DataRow label={labels.details_comment} icon={ICONS.comments}>
        <Text style={[styles.dataValue, { color: transaction.description ? c.text : c.textSecondary, fontSize: fs(FONT_SIZES.label) }]}>
          {transaction.description || labels.details_none}
        </Text>
      </DataRow>

      <DataRow label={labels.details_tags} icon={ICONS.tag}>
        {tagNames.length > 0 ? (
          <View style={styles.tagsContainer} testID={TEST_IDS.detailsTags}>
            {tagNames.map(tag => (
              <TagChip key={tag.tag_id} label={tag.name} size={FONT_SIZES.compact} />
            ))}
          </View>
        ) : (
          <Text style={[styles.dataValue, { color: c.textSecondary, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.details_none}
          </Text>
        )}
      </DataRow>

      <DataRow
        label={labels.recurring_chip}
        icon={ICONS.repeat}
        onPress={ruleId != null ? () => onEditRecurring(ruleId) : undefined}
        accessibilityLabel={ruleId != null ? labels.recurring_edit_rule : undefined}
      >
        <View style={styles.iconRow}>
          <Text
            style={[styles.nameValue, { color: ruleName ? c.text : c.textSecondary, fontSize: fs(FONT_SIZES.label) }]}
          >
            {ruleName ?? labels.details_none}
          </Text>
          {ruleId != null && <Ionicons name={ICONS.edit} size={ICON_SIZES.action} color={c.primary} />}
        </View>
      </DataRow>

      <DataRow label={labels.details_photo} icon={ICONS.image} noBorder>
        {hasPhoto ? (
          <View style={styles.photoGrid}>
            {parsedPhotos.map((uri, index) => (
              <TouchableOpacity
                key={`${uri}-${index}`}
                onPress={() => onOpenPhoto(index)}
                accessibilityRole="button"
                accessibilityLabel={`${labels.details_photo} ${index + 1}`}
              >
                <Image source={{ uri }} style={styles.photoThumbnail} />
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <Text style={[styles.dataValue, { color: c.textSecondary, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.details_none}
          </Text>
        )}
      </DataRow>
    </View>
  );
}

interface NamedEntityBadgeProps {
  icon: string;
  color: string;
  shape: ReturnType<typeof badgeShapeFor>;
  name: string;
  c: ReturnType<typeof useConfig>['activeColors'];
  fs: (size: number) => number;
}

function NamedEntityBadge({ icon, color, shape, name, c, fs }: NamedEntityBadgeProps) {
  return (
    <View style={styles.iconRow}>
      <IconBadge icon={icon} color={color} shape={shape} size={BADGE_SIZES.inline} iconSize={ICON_SIZES.action} roundedRadius={SMALL_BORDER_RADIUS} />
      <Text style={[styles.nameValue, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dataSection: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    borderRadius: CARD_BORDER_RADIUS,
    overflow: 'hidden',
  },
  dataValue: { fontWeight: FONT_WEIGHTS.semibold, flex: 2, textAlign: 'right' },
  nameValue: { fontWeight: FONT_WEIGHTS.semibold, flexShrink: 1, textAlign: 'right' },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 2, justifyContent: 'flex-end' },
  tagsContainer: {
    // Same 1:2 split as the other values: the chip block wraps inside the value
    // column instead of demanding the full row width (which collapsed the label).
    flex: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xsMid,
    justifyContent: 'flex-end',
  },
  photoGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  photoThumbnail: {
    width: DETAIL_PHOTO_SIZE,
    height: DETAIL_PHOTO_SIZE,
    borderRadius: CONTROL_BORDER_RADIUS,
  },
});
