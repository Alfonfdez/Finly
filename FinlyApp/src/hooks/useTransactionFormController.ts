import { useTransactionForm, type UseTransactionFormProps } from './useTransactionForm';
import { useTransactionFormStatus } from './useTransactionFormStatus';

/** Transaction form state plus its derived validation/hint/visibility status. */
export function useTransactionFormController(props: UseTransactionFormProps) {
  const form = useTransactionForm(props);
  const status = useTransactionFormStatus({
    config: form.config,
    initial: {
      ruleMode: props.ruleMode,
      transactionId: props.transactionId,
      initialDay: props.initialDay,
      initialRuleNextDue: props.initialRuleNextDue,
      initialRuleActive: props.initialRuleActive,
      initialRepeatFrequency: props.initialRepeatFrequency,
      initialRepeatInterval: props.initialRepeatInterval,
      initialRepeatEnd: props.initialRepeatEnd,
      initialRepeatLastDay: props.initialRepeatLastDay,
      repeatScope: props.repeatScope,
      initialRuleSkippedFrom: props.initialRuleSkippedFrom,
      initialRuleOccurrenceDates: props.initialRuleOccurrenceDates,
    },
    draft: {
      day: form.day,
      repeatFrequency: form.repeatFrequency,
      repeatInterval: form.repeatInterval,
      repeatEnd: form.repeatEnd,
      repeatLastDay: form.repeatLastDay,
      ruleUnmaterialized: form.ruleUnmaterialized,
      canSubmit: form.canSubmit,
      submitting: form.submitting,
      categoryId: form.categoryId,
      numericAmount: form.numericAmount,
      accountId: form.accountId,
      repeatNameError: form.repeatNameError,
      repeatMinDate: form.repeatMinDate,
    },
  });

  return { ...form, status };
}
