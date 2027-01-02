import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useDeferredRefresh } from './useDeferredRefresh';
import { useDeleteConfirmation } from './useDeleteConfirmation';
import { useFocusLoad } from './useFocusLoad';
import { useTagOrder } from './useTagOrder';
import { formatDateTimeShort } from '../utils/dateFormat';
import { parseDbDate } from '../utils/dbDates';
import { parsePhotos } from '../utils/photoUtils';
import { sortTagRowsByRank } from '../utils/tagSort';
import { ERROR_PREFIXES } from '../utils/errors';
import { t } from '../i18n';
import { transactionRepository, recurringRepository } from '../database';
import type { RootStackParamList, NavigationProp } from '../constants/types';

type DetailsRouteProp = RouteProp<RootStackParamList, 'TransactionDetails'>;

export function useTransactionDetails() {
  const navigation = useNavigation<NavigationProp<'TransactionDetails'>>();
  const route = useRoute<DetailsRouteProp>();
  const { transactionId } = route.params;
  const { categories, accounts, refresh, tags } = useApp();
  const { rankById } = useTagOrder(tags);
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
  const orderedTagNames = useMemo(
    () => sortTagRowsByRank(tagNames, rankById),
    [tagNames, rankById],
  );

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

  const openPhotoViewer = useCallback((index: number) => {
    setSelectedPhotoIndex(index);
    setPhotoViewerVisible(true);
  }, []);

  const closePhotoViewer = useCallback(() => setPhotoViewerVisible(false), []);

  return {
    transactionId,
    transaction,
    loading,
    error,
    retry,
    parsedPhotos,
    category,
    account,
    transactionDate,
    ruleName,
    ruleId: transaction?.recurring_rule_id ?? null,
    tagNames: orderedTagNames,
    createdDate,
    updatedDate,
    photoViewerVisible,
    selectedPhotoIndex,
    openPhotoViewer,
    closePhotoViewer,
    deleteModalVisible,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
    navigation,
  };
}
