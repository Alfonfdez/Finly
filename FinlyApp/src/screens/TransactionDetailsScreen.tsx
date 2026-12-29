import { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image, ActivityIndicator } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useDeferredRefresh } from '../hooks/useDeferredRefresh';
import { useDeleteConfirmation } from '../hooks/useDeleteConfirmation';
import { formatAmount, AMOUNT_SIGNS } from '../utils/currencyFormat';
import { formatDateLong, formatDateTimeShort } from '../utils/dateFormat';
import { parseDbDate } from '../utils/dbDates';
import { parsePhotos } from '../utils/photoUtils';
import { ERROR_PREFIXES } from '../utils/errors';
import { t, getDisplayCategoryName, getDisplayAccountName } from '../i18n';
import { transactionRepository, recurringRepository } from '../database';
import { type RootStackParamList, type NavigationProp, TRANSACTION_TYPES } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TEST_IDS } from '../constants/testIds';
import { badgeShapeFor } from '../utils/badgeShape';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import EmptyState from '../components/EmptyState';
import LoadErrorState from '../components/LoadErrorState';
import IconBadge from '../components/IconBadge';
import TagChip from '../components/TagChip';
import AmountText from '../components/AmountText';
import DataRow from '../components/DataRow';
import DateIcon from '../components/DateIcon';
import PhotoViewer from '../components/PhotoViewer';
import { BUTTON_BORDER_RADIUS, CARD_BORDER_RADIUS, CONTROL_BORDER_RADIUS, BORDER_WIDTH, DETAIL_PHOTO_SIZE } from '../components/componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

type DetailsRouteProp = RouteProp<RootStackParamList, 'TransactionDetails'>;

export default function TransactionDetailsScreen() {
  const navigation = useNavigation<NavigationProp<'TransactionDetails'>>();
  const route = useRoute<DetailsRouteProp>();
  const { transactionId } = route.params;
  const { categories, accounts, refresh } = useApp();
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const deferredRefresh = useDeferredRefresh(refresh);

  const [photoViewerVisible, setPhotoViewerVisible] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [ruleName, setRuleName] = useState<string | null>(null);

  // Refresh transaction data when screen gains focus (after editing)
  const loadTransaction = useCallback(async () => {
    return await transactionRepository.getById(transactionId);
  }, [transactionId]);

  const {
    data: transaction, loading, error, retry,
  } = useFocusLoad(loadTransaction, null);

  useEffect(() => {
    let active = true;
    const ruleId = transaction?.recurring_rule_id;
    if (ruleId == null) {
      setRuleName(null);
      return;
    }
    recurringRepository.getById(ruleId)
      .then(rule => { if (active) setRuleName(rule?.name ?? null); })
      .catch(() => { if (active) setRuleName(null); });
    return () => { active = false; };
  }, [transaction?.recurring_rule_id]);

  // Parse photos from DB (supports both old single URI and new JSON array)
  const parsedPhotos = useMemo(() => parsePhotos(transaction?.photo), [transaction?.photo]);

  const category = useMemo(
    () => categories.find(cat => cat.id === transaction?.category_id),
    [categories, transaction],
  );

  const account = useMemo(
    () => accounts.find(acc => acc.id === transaction?.account_id),
    [accounts, transaction],
  );

  const transactionDate = useMemo(
    () => transaction ? parseDbDate(transaction.date) : null,
    [transaction],
  );

  const createdDate = useMemo(() => {
    // The footer is the record's creation timestamp, not the transaction's own
    // date (a backdated transaction is still created today).
    if (!transaction?.created_at) return null;
    return `${labels.details_created}: ${formatDateTimeShort(parseDbDate(transaction.created_at), labels.months_short)}`;
  }, [transaction, labels]);

  const updatedDate = useMemo(() => {
    if (!transaction?.updated_at) return null;
    return `${labels.details_updated}: ${formatDateTimeShort(parseDbDate(transaction.updated_at), labels.months_short)}`;
  }, [transaction, labels]);

  const loadTags = useCallback(async () => {
    return await transactionRepository.getTagsByTransactionIds([transactionId]);
  }, [transactionId]);

  const { data: tagNames } = useFocusLoad(loadTags, [] as { tag_id: number; name: string }[]);

  const { visible: deleteModalVisible, open: openDeleteModal, close: closeDeleteModal, confirm: confirmDelete } = useDeleteConfirmation({
    deleteFn: async () => {
      await transactionRepository.delete(transactionId);
    },
    onSuccess: async () => {
      navigation.goBack();
      deferredRefresh();
    },
    errorPrefix: ERROR_PREFIXES.transactionsDelete,
  });

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  if (loading && !transaction) {
    return (
      <ScreenShell>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  if (!transaction) {
    return (
      <ScreenShell>
        <View style={styles.content}>
          <EmptyState message={labels.transactions_empty} />
        </View>
      </ScreenShell>
    );
  }

  const isExpense = transaction.type === TRANSACTION_TYPES.expense;
  const typeColor = isExpense ? c.red : c.green;
  const catName = category ? getDisplayCategoryName(category) : '';
  const hasPhoto = parsedPhotos.length > 0;
  const ruleId = transaction.recurring_rule_id ?? null;

  return (
    <ScreenShell>
      <ScrollView contentContainerStyle={styles.scrollContent}>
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
                shape={badgeShapeFor(config, 'account')}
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
                shape={badgeShapeFor(config, 'category')}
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
                  <TagChip key={tag.tag_id} label={tag.name} size={13} />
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
            onPress={ruleId != null ? () => navigation.navigate('ModifyRecurring', { ruleId }) : undefined}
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
                    onPress={() => { setSelectedPhotoIndex(index); setPhotoViewerVisible(true); }}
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

        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[styles.actionButton, { borderColor: c.red }]}
            onPress={openDeleteModal}
            accessibilityRole="button"
            accessibilityLabel={labels.details_delete}
          >
            <Ionicons name={ICONS.trash} size={ICON_SIZES.action} color={c.red} />
            <Text style={[styles.actionButtonText, { color: c.red, fontSize: fs(FONT_SIZES.label) }]}>
              {labels.details_delete}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { borderColor: c.primary }]}
            onPress={() => navigation.navigate('ModifyTransaction', { transactionId })}
            accessibilityRole="button"
            accessibilityLabel={labels.details_edit}
          >
            <Ionicons name={ICONS.edit} size={ICON_SIZES.action} color={c.primary} />
            <Text style={[styles.actionButtonText, { color: c.primary, fontSize: fs(FONT_SIZES.label) }]}>
              {labels.details_edit}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timestamps}>
          {createdDate && (
            <View style={styles.timestampRow}>
              <DateIcon kind="time" size={ICON_SIZES.meta} />
              <Text style={[styles.timestampText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
                {createdDate}
              </Text>
            </View>
          )}
          {updatedDate && (
            <View style={styles.timestampRow}>
              <DateIcon kind="updated" size={ICON_SIZES.meta} />
              <Text style={[styles.timestampText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
                {updatedDate}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.details_delete_title}
        message={labels.details_delete_message}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
      />

      <PhotoViewer
        photos={parsedPhotos}
        visible={photoViewerVisible}
        selectedIndex={selectedPhotoIndex}
        onClose={() => setPhotoViewerVisible(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1 },
  scrollContent: { paddingBottom: SPACING.xxxl },
  dataSection: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    borderRadius: CARD_BORDER_RADIUS,
    overflow: 'hidden',
  },
  dataValue: { fontWeight: FONT_WEIGHTS.semibold, flex: 2, textAlign: 'right' },
  nameValue: { fontWeight: FONT_WEIGHTS.semibold, flexShrink: 1, textAlign: 'right' },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 2, justifyContent: 'flex-end' },
  actionSection: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.mdMid,
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
  },
  actionButtonText: { fontWeight: FONT_WEIGHTS.semibold },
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
  timestamps: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
    gap: SPACING.xxs,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  timestampText: {
    flexShrink: 1,
  },
});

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
      <IconBadge icon={icon} color={color} shape={shape} size={28} iconSize={ICON_SIZES.action} roundedRadius={4} />
      <Text style={[styles.nameValue, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{name}</Text>
    </View>
  );
}
