import { useCallback } from 'react';
import { View, ActivityIndicator } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useRoute, useNavigation, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';
import { ROUTES, type NavigationProp, type RootStackParamList } from '../constants/types';
import { parseDbDate } from '../utils/dbDates';
import { parsePhotos } from '../utils/photoUtils';
import { transactionRepository } from '../database';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useExternalRowRefresh } from '../hooks/useExternalRowRefresh';
import TransactionForm from '../components/TransactionForm';
import RecurringTransactionNotice from '../components/transactionForm/RecurringTransactionNotice';
import EmptyState from '../components/EmptyState';
import LoadErrorState from '../components/LoadErrorState';

type ModifyRouteProp = RouteProp<RootStackParamList, 'ModifyTransaction'>;

export default function ModifyTransactionScreen() {
  const route = useRoute<ModifyRouteProp>();
  const { transactionId } = route.params;
  const navigation = useNavigation<NavigationProp<'ModifyTransaction'>>();
  const { activeColors: c } = useConfig();
  const { changeType } = useApp();
  const labels = t();

  const loadTransaction = useCallback(async () => {
    const [transaction, tagIds] = await Promise.all([
      transactionRepository.getById(transactionId),
      transactionRepository.getTagsByTransactionId(transactionId),
    ]);
    return { transaction, tagIds };
  }, [transactionId]);

  const {
    data, loading, error, retry,
  } = useFocusLoad(loadTransaction, null);
  const transaction = data?.transaction ?? null;
  const tagIds = data?.tagIds ?? [];

  // A "Future + past" rule edit (or any external change) rewrites this row while the
  // form is open: an untouched form adopts the new values (remount), a dirty one keeps
  // the user's input and shows a notice instead. Non-recurring rows have no notice to
  // show, so they always adopt.
  const { formKey, updated, adopt, onDirtyChange } = useExternalRowRefresh(transaction?.updated_at, {
    warnWhenDirty: transaction?.recurring_rule_id != null,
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
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <EmptyState message={labels.transactions_empty} />
        </View>
      </ScreenShell>
    );
  }

  return (
    <TransactionForm
      key={formKey}
      initialType={transaction.type}
      initialAccountId={transaction.account_id}
      initialCategoryId={transaction.category_id}
      initialReorderedCategory={transaction.category_id}
      initialDay={parseDbDate(transaction.date)}
      transactionId={transactionId}
      initialComment={transaction.description ?? ''}
      initialAmount={String(transaction.amount)}
      initialPhotos={parsePhotos(transaction.photo)}
      initialTagIds={tagIds}
      onDirtyChange={onDirtyChange}
      editing
      submitLabel={labels.modify_save}
      errorTitle={labels.modify_error_title}
      errorMessage={labels.modify_error_message}
      topNotice={
        transaction.recurring_rule_id != null ? (
          <RecurringTransactionNotice
            updated={updated}
            onAdopt={adopt}
            onEditRule={() => navigation.navigate(ROUTES.modifyRecurring, { ruleId: transaction.recurring_rule_id as number })}
          />
        ) : undefined
      }
      onSubmit={async (data, tagIds) => {
        await transactionRepository.updateWithTags(transactionId, data, tagIds);
        changeType(data.type);
      }}
    />
  );
}
