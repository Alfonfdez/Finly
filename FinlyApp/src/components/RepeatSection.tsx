import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { RECURRENCE_SCOPES, type RecurrenceFrequency, type RecurrenceScope, type RecurringNameError } from '../constants/types';
import { buildRecurrenceSchedule, lastDayAnchorUseful, type RecurrenceSchedule } from '../utils/recurrence';
import { ruleEditCursorFrom } from '../utils/recurrenceEdit';
import { todayDateOnly } from '../utils/dateMath';
import { recurrenceInfoLines } from '../utils/recurrenceInfo';
import { CARD_BORDER_RADIUS, recurringCardColors, recurringCardErrorColors, BORDER_WIDTH } from './componentStyles';
import { TEST_IDS } from '../constants/testIds';
import { ICONS } from '../constants/icons';
import CheckboxRow from './settings/CheckboxRow';
import RecurrenceInfo from './RecurrenceInfo';
import FormSectionHeader from './form/FormSectionHeader';
import RepeatNameField from './repeat/RepeatNameField';
import RepeatFrequencyChips from './repeat/RepeatFrequencyChips';
import RepeatIntervalStepper from './repeat/RepeatIntervalStepper';
import RepeatEndDateField from './repeat/RepeatEndDateField';
import RepeatScopeToggle from './repeat/RepeatScopeToggle';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

export interface RepeatSectionDraftProps {
  frequency: RecurrenceFrequency;
  onChangeFrequency: (frequency: RecurrenceFrequency) => void;
  interval: number;
  onChangeInterval: (interval: number) => void;
  startDay: Date;
  endDate: Date | null;
  onOpenEndDate: () => void;
  onClearEndDate: () => void;
  lastDay?: boolean;
  onChangeLastDay?: (value: boolean) => void;
  name: string;
  onChangeName: (value: string) => void;
  /** Type-aware example shown while the name is empty. */
  namePlaceholder?: string;
  nameError: RecurringNameError | null;
  /** The name field gained/lost focus (used to reveal the section and to arm its error). */
  onNameFocus?: () => void;
  onNameBlur?: () => void;
  /** Reports this section's y within the scroll content (for scroll-on-focus). */
  onSectionLayout?: (y: number) => void;
}

export interface RepeatSectionRuleProps {
  /** Edit mode: the rule's cursor (presence switches the info to "next transaction"). */
  ruleNextDue?: string | null;
  /** Edit mode: the rule is paused, so a save creates nothing (Summary says so). */
  ruleActive?: boolean;
  ruleSkippedFrom?: string | null;
  /** Dates this rule already generated a transaction for (edit mode). */
  ruleOccurrenceDates?: string[];
  /** The rule's cursor still equals its start (never generated/skipped): the new start anchors it. */
  ruleUnmaterialized?: boolean;
  /** Edit mode: the draft start moved earlier than the rule's start (past occurrences stay skipped). */
  ruleStartMovedEarlier?: boolean;
  /** The rule's schedule before the edit (used to skip today's already-generated occurrence). */
  previousSchedule?: RecurrenceSchedule | null;
  /** A past-affecting detail changed; Future + past updates existing transactions. */
  pastDetailsChanged?: boolean;
  showScope?: boolean;
  scope?: RecurrenceScope;
  onChangeScope?: (scope: RecurrenceScope) => void;
  scopeDisabled?: boolean;
  /** The draft would create more than the catch-up limit: the card turns red (Save is blocked). */
  tooMany?: boolean;
}

export interface RepeatSectionProps {
  draft: RepeatSectionDraftProps;
  rule?: RepeatSectionRuleProps;
}

export default function RepeatSection({ draft, rule = {} }: RepeatSectionProps) {
  const {
    frequency,
    onChangeFrequency,
    interval,
    onChangeInterval,
    startDay,
    endDate,
    onOpenEndDate,
    onClearEndDate,
    lastDay = false,
    onChangeLastDay = () => {},
    name,
    onChangeName,
    namePlaceholder,
    nameError,
    onNameFocus,
    onNameBlur,
    onSectionLayout,
  } = draft;
  const {
    ruleNextDue = null,
    ruleActive = true,
    ruleSkippedFrom = null,
    ruleOccurrenceDates,
    ruleUnmaterialized = false,
    ruleStartMovedEarlier = false,
    previousSchedule = null,
    pastDetailsChanged = false,
    showScope = false,
    scope = RECURRENCE_SCOPES.future,
    onChangeScope,
    scopeDisabled = false,
    tooMany = false,
  } = rule;
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const schedule = useMemo(
    () => buildRecurrenceSchedule(startDay, frequency, interval, endDate, lastDay),
    [startDay, frequency, interval, endDate, lastDay],
  );

  // A "fresh" rule (never generated/skipped) anchors on the new start, so moving the
  // start date re-anchors it; otherwise keep the rule's cursor.
  const cursor = ruleEditCursorFrom(ruleUnmaterialized ?? false, ruleNextDue, schedule);
  const occurrenceSet = useMemo(() => new Set(ruleOccurrenceDates ?? []), [ruleOccurrenceDates]);
  const info = recurrenceInfoLines(
    schedule,
    {
      today: todayDateOnly(),
      cursor,
      scope,
      skippedFrom: ruleSkippedFrom,
      previousSchedule,
      pastDetailsChanged,
      existingOccurrences: occurrenceSet,
      ruleActive,
    },
    config.language,
  );

  return (
    <View
      style={styles.container}
      onLayout={onSectionLayout ? (e) => onSectionLayout(e.nativeEvent.layout.y) : undefined}
    >
      <FormSectionHeader title={labels.recurring_chip} icon={ICONS.repeat} />

      <View
        testID={TEST_IDS.repeatOptions}
        style={[
          styles.options,
          tooMany ? recurringCardErrorColors(c) : recurringCardColors(c),
        ]}
      >
        <RepeatNameField
          name={name}
          onChangeName={onChangeName}
          namePlaceholder={namePlaceholder}
          nameError={nameError}
          onFocus={onNameFocus}
          onBlur={onNameBlur}
        />

        <RepeatFrequencyChips frequency={frequency} onChangeFrequency={onChangeFrequency} />

        <RepeatIntervalStepper interval={interval} onChangeInterval={onChangeInterval} />

        {/* The checkbox is offered only when it can change the schedule: it is a no-op
            for monthly 31 and for a yearly month-end anchor (see spec 028 §4). */}
        {lastDayAnchorUseful(frequency, startDay) && (
          <View style={styles.checkboxRow}>
            <CheckboxRow
              checked={lastDay}
              onToggle={() => onChangeLastDay(!lastDay)}
              label={labels.repeat_last_day}
            />
          </View>
        )}

        <RepeatEndDateField
          endDate={endDate}
          onOpenEndDate={onOpenEndDate}
          onClearEndDate={onClearEndDate}
        />

        {showScope && (
          <RepeatScopeToggle
            scope={scope}
            onChangeScope={onChangeScope}
            scopeDisabled={scopeDisabled}
          />
        )}

        <RecurrenceInfo summary={info.summary} firstLine={info.firstLine} detailLines={info.detailLines} />

        {ruleStartMovedEarlier && (
          <Text style={[styles.startHint, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
            {labels.repeat_start_earlier_hint}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  options: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CARD_BORDER_RADIUS,
    padding: SPACING.mdMid,
  },
  checkboxRow: {
    marginTop: SPACING.md,
  },
  startHint: {
    marginTop: SPACING.sm,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
