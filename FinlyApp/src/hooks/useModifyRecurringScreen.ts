import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useFocusLoad } from './useFocusLoad';
import { t } from '../i18n';
import { RECURRENCE_SCOPES, RULE_ACTIVE, USER_ID, type RecurrenceScope, type NavigationProp } from '../constants/types';
import { buildRecurrenceSchedule, type SkipWindow } from '../utils/recurrence';
import { fromDateOnly, todayDateOnly } from '../utils/dateMath';
import { planEdit, ruleEditCursorForEdit } from '../utils/recurrenceEdit';
import { datePart } from '../utils/dbDates';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { recurringRepository } from '../database';
import { saveRecurringRuleEdit } from '../database/recurringService';
import type { TransactionDraft, RecurrenceDraft } from './useTransactionForm';
import type { RecurringRule } from '../database/types';

interface Params {
  ruleId: number;
  navigation: NavigationProp<'ModifyRecurring'>;
}

interface RecurringRuleData {
  rule: RecurringRule | null;
  tagIds: number[];
  otherNames: string[];
  occurrenceDates: string[];
}

export function useModifyRecurringScreen({ ruleId, navigation }: Params) {
  const labels = t();
  const { changeType } = useApp();

  const [scope, setScope] = useState<RecurrenceScope>(RECURRENCE_SCOPES.future);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const [pastAffected, setPastAffected] = useState(false);
  const [skipWarning, setSkipWarning] = useState<SkipWindow | null>(null);
  const skipResolveRef = useRef<((proceed: boolean) => void) | null>(null);

  // "From now on + past ones" only makes sense when a past-affecting field changed.
  useEffect(() => {
    if (!pastAffected && scope !== RECURRENCE_SCOPES.future) {
      setScope(RECURRENCE_SCOPES.future);
    }
  }, [pastAffected, scope]);

  const load = useCallback(async () => {
    const rule = await recurringRepository.getById(ruleId);
    const tagIds = rule ? await recurringRepository.getTagIds(rule.id) : [];
    const occurrenceDates = rule ? await recurringRepository.listOccurrenceDates(rule.id) : [];
    const otherNames = (await recurringRepository.list(USER_ID))
      .filter(r => r.id !== ruleId)
      .map(r => r.name);
    return { rule, tagIds, otherNames, occurrenceDates } as RecurringRuleData;
  }, [ruleId]);

  const {
    data, loading, error, retry,
  } = useFocusLoad(load, { rule: null, tagIds: [], otherNames: [], occurrenceDates: [] } as RecurringRuleData);
  const { rule, tagIds, otherNames, occurrenceDates } = data;

  const persist = useCallback(async (
    updated: Partial<RecurringRule>,
    recurrence: { frequency: RecurringRule['frequency']; interval: number; endDate: string | null; lastDay?: boolean },
    pastPatch: { account_id: number; category_id: number; amount: number; description: string | null; type: RecurringRule['type'] },
    selectedTagIds: number[],
  ) => {
    await saveRecurringRuleEdit({
      ruleId,
      updated,
      recurrence,
      scope,
      pastPatch,
      tagIds: selectedTagIds,
    });
  }, [ruleId, scope]);

  // Warn before a "Future only" save silently skips occurrences (they stay
  // recoverable later with "Future + past").
  const handleBeforeSubmitRule = useCallback(async (
    draft: TransactionDraft,
    recurrence: RecurrenceDraft,
  ): Promise<boolean> => {
    if (scope !== RECURRENCE_SCOPES.future || !rule) return true;
    const schedule = buildRecurrenceSchedule(
      fromDateOnly(datePart(draft.date)),
      recurrence.frequency,
      recurrence.interval,
      recurrence.endDate,
      recurrence.lastDay,
    );
    const { skipWindow } = planEdit({
      schedule,
      previousSchedule: rule,
      cursor: ruleEditCursorForEdit(rule, schedule, occurrenceDates.length > 0),
      scope,
      today: todayDateOnly(),
      skippedFrom: rule.skipped_from,
      existingOccurrences: new Set(occurrenceDates),
      ruleActive: rule.active === RULE_ACTIVE,
    });
    if (!skipWindow) return true;
    return new Promise<boolean>(resolve => {
      skipResolveRef.current = resolve;
      setSkipWarning(skipWindow);
    });
  }, [scope, rule, occurrenceDates]);

  const resolveSkipWarning = useCallback((proceed: boolean) => {
    setSkipWarning(null);
    skipResolveRef.current?.(proceed);
    skipResolveRef.current = null;
  }, []);

  const handleDelete = useCallback(async () => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    const ok = await runWithErrorAlert(async () => {
      await recurringRepository.remove(ruleId);
      return true;
    }, ERROR_PREFIXES.recurringDelete, labels);
    if (ok) {
      setDeleteVisible(false);
      navigation.goBack();
      return;
    }
    deletingRef.current = false;
    setDeleting(false);
  }, [ruleId, navigation, labels]);

  const handleSubmitRule = useCallback(async (
    draft: TransactionDraft,
    selectedTagIds: number[],
    recurrence: RecurrenceDraft,
  ) => {
    await persist(
      {
        name: recurrence.name,
        type: draft.type,
        account_id: draft.account_id,
        category_id: draft.category_id,
        amount: draft.amount,
        description: draft.description,
        start_date: datePart(draft.date),
        end_date: recurrence.endDate,
      },
      recurrence,
      {
        account_id: draft.account_id,
        category_id: draft.category_id,
        amount: draft.amount,
        description: draft.description,
        type: draft.type,
      },
      selectedTagIds,
    );
    changeType(draft.type);
  }, [persist, changeType]);

  return {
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
  };
}
