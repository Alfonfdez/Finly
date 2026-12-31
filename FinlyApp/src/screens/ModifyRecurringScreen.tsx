import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRoute, useNavigation, type RouteProp } from '@react-navigation/native';
import ScreenShell from '../components/ScreenShell';
import EmptyState from '../components/EmptyState';
import LoadErrorState from '../components/LoadErrorState';
import ConfirmationModal from '../components/ConfirmationModal';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import TransactionForm from '../components/TransactionForm';
import { useConfig } from '../context/ConfigContext';
import { useModifyRecurringScreen } from '../hooks/useModifyRecurringScreen';
import { t } from '../i18n';
import { RULE_ACTIVE, type NavigationProp, type RootStackParamList } from '../constants/types';
import { fromDateOnly } from '../utils/dateMath';
import { isLastDayAnchor } from '../utils/recurrence';
import { formatDateLong } from '../utils/dateFormat';
import { SPACING } from '../constants/spacing';

type ModifyRecurringRouteProp = RouteProp<RootStackParamList, 'ModifyRecurring'>;

export default function ModifyRecurringScreen() {
  const route = useRoute<ModifyRecurringRouteProp>();
  const { ruleId } = route.params;
  const navigation = useNavigation<NavigationProp<'ModifyRecurring'>>();
  const { activeColors: c, config } = useConfig();
  const labels = t();

  const {
    rule,
    tagIds,
    otherNames,
    occurrenceDates,
    loading,
    error,
    retry,
    scope,
    setScope,
    pastAffected,
    setPastAffected,
    deleteVisible,
    setDeleteVisible,
    deleting,
    handleDelete,
    skipWarning,
    handleBeforeSubmitRule,
    resolveSkipWarning,
    handleSubmitRule,
  } = useModifyRecurringScreen({ ruleId, navigation });

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  if (loading && !rule) {
    return (
      <ScreenShell>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  if (!rule) {
    return (
      <ScreenShell>
        <View style={styles.center}>
          <EmptyState message={labels.recurring_empty} />
        </View>
      </ScreenShell>
    );
  }

  return (
    <>
      <TransactionForm
        initialType={rule.type}
        initialAccountId={rule.account_id}
        initialCategoryId={rule.category_id}
        initialReorderedCategory={rule.category_id}
        initialDay={fromDateOnly(rule.start_date)}
        initialComment={rule.description ?? ''}
        initialAmount={String(rule.amount)}
        initialPhotos={[]}
        initialTagIds={tagIds}
        initialRepeatFrequency={rule.frequency}
        initialRepeatInterval={rule.interval}
        initialRepeatEnd={rule.end_date ? fromDateOnly(rule.end_date) : null}
        initialRuleNextDue={rule.next_due}
        initialRuleActive={rule.active === RULE_ACTIVE}
        initialRuleSkippedFrom={rule.skipped_from}
        initialRuleOccurrenceDates={occurrenceDates}
        initialRepeatName={rule.name}
        initialRepeatLastDay={isLastDayAnchor(rule.day_of_month)}
        existingRepeatNames={otherNames}
        submitLabel={labels.modify_save}
        errorTitle={labels.recurring_error_title}
        errorMessage={labels.recurring_error_message}
        onBeforeSubmitRule={handleBeforeSubmitRule}
        onSubmitRule={handleSubmitRule}
        ruleMode
        editing
        deleteLabel={labels.delete}
        onDeletePress={() => setDeleteVisible(true)}
        onRecurringPastAffectedChange={setPastAffected}
        showRepeatScope
        repeatScope={scope}
        onChangeRepeatScope={setScope}
        repeatScopeDisabled={!pastAffected}
      />

      <DeleteConfirmationModal
        visible={deleteVisible}
        title={labels.recurring_delete_confirm_title}
        message={labels.recurring_delete_confirm_message}
        onConfirm={handleDelete}
        onCancel={() => setDeleteVisible(false)}
        busy={deleting}
      />

      <ConfirmationModal
        visible={skipWarning !== null}
        title={skipWarning ? labels.recurring_skip_warning_title(skipWarning.count) : ''}
        message={skipWarning
          ? labels.recurring_skip_warning_message(
            skipWarning.count,
            formatDateLong(fromDateOnly(skipWarning.from), config.language),
          )
          : undefined}
        confirmLabel={skipWarning ? labels.recurring_skip_warning_confirm(skipWarning.count) : ''}
        cancelLabel={labels.cancel}
        onConfirm={() => resolveSkipWarning(true)}
        onCancel={() => resolveSkipWarning(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
});
