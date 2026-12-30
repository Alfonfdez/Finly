import { useEffect, useCallback, type ReactNode } from 'react';
import { ScrollView, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useConfig } from '../context/ConfigContext';
import { t } from '../i18n';
import { useTransactionForm, type UseTransactionFormProps } from '../hooks/useTransactionForm';
import { useTransactionFormStatus } from '../hooks/useTransactionFormStatus';
import { useTransactionFormReveal } from '../hooks/useTransactionFormReveal';
import RepeatSection from './RepeatSection';
import TagSection from './TagSection';
import CommentInput from './CommentInput';
import PhotoSection from './PhotoSection';
import FormActions from './form/FormActions';
import TransactionCoreFields from './transactionForm/TransactionCoreFields';
import TransactionSubmitButton from './transactionForm/TransactionSubmitButton';
import TransactionFormModals from './transactionForm/TransactionFormModals';
import { parseAmountInput } from '../utils/amountInput';
import { showErrorAlert } from '../utils/errors';
import { SPACING } from '../constants/spacing';
import { ROUTES, TRANSACTION_TYPES, type RecurrenceScope, type RootStackParamList } from '../constants/types';

export interface TransactionFormProps extends UseTransactionFormProps {
  submitLabel: string;
  /** Pass label + handler to render the destructive action above the hint band
   *  (rule editing); omitted for the add/modify transaction and create-rule forms. */
  deleteLabel?: string;
  onDeletePress?: () => void;
  deleteDisabled?: boolean;
  /** Muted explanation shown above the Delete button (reserved band). */
  deleteHint?: string | null;
  onRecurringPastAffectedChange?: (value: boolean) => void;
  /** Reports whether the draft differs from the values the form opened with. */
  onDirtyChange?: (dirty: boolean) => void;
  topNotice?: ReactNode;
  showRepeatScope?: boolean;
  onChangeRepeatScope?: (scope: RecurrenceScope) => void;
  repeatScopeDisabled?: boolean;
}

export default function TransactionForm(props: TransactionFormProps) {
  const { activeColors: c } = useConfig();
  const labels = t();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {
    type, setType,
    amountRaw, setAmountRaw,
    accountId,
    categoryId, setCategoryId,
    day, setDay,
    selectedTags, comment, setComment,
    submitting, photos,
    repeatFrequency, setRepeatFrequency,
    repeatInterval, setRepeatInterval,
    repeatEnd, setRepeatEnd,
    repeatLastDay, setRepeatLastDay,
    repeatMinDate,
    recurringPastAffected,
    recurringDetailsChanged,
    ruleUnmaterialized,
    ruleStartMovedEarlier,
    repeatName, setRepeatName,
    repeatNameError, repeatNameErrorDisplay, markNameTouched,
    modalAccountVisible, setModalAccountVisible,
    modalCalendarVisible, setModalCalendarVisible,
    modalRepeatEndVisible, setModalRepeatEndVisible,
    calculatorVisible, setCalculatorVisible,
    handleToggleTag, handleCreateTag,
    handleSelectAccount, handleSelectDate,
    handleSubmit,
    handleTakePhoto, handlePickFromGallery, handleRemovePhoto,
    canSubmit, visibleCategories, hasMore, selectedAccount, selectableAccounts, numericAmount,
    isDirty,
    inputRef, scrollRef,
    config, tags,
  } = useTransactionForm({ ...props, onError: props.onError ?? (() => showErrorAlert()) });

  const status = useTransactionFormStatus({
    config,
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
    day,
    repeatFrequency,
    repeatInterval,
    repeatEnd,
    repeatLastDay,
    ruleUnmaterialized,
    canSubmit,
    submitting,
    categoryId,
    numericAmount,
    accountId,
    repeatNameError,
    repeatMinDate,
  });

  const {
    onBottomFieldFocus,
    onBottomFieldBlur,
    handleRepeatSectionLayout,
    onNameFocus,
    handleRepeatNameBlur,
    handleScrollLayout,
  } = useTransactionFormReveal(scrollRef, markNameTouched);

  const { onRecurringPastAffectedChange, onDirtyChange } = props;
  useEffect(() => {
    onRecurringPastAffectedChange?.(recurringPastAffected);
  }, [recurringPastAffected, onRecurringPastAffectedChange]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const handleAccountClose = useCallback(() => setModalAccountVisible(false), [setModalAccountVisible]);
  const handleCalendarClose = useCallback(() => setModalCalendarVisible(false), [setModalCalendarVisible]);
  const handleSelectRepeatEnd = useCallback((date: Date) => {
    setRepeatEnd(date);
    setModalRepeatEndVisible(false);
  }, [setRepeatEnd, setModalRepeatEndVisible]);
  const handleAddMore = useCallback(() => {
    if (hasMore) {
      navigation.navigate(ROUTES.addCategory, { type });
    } else {
      navigation.navigate(ROUTES.createCategory, { type, fromTransaction: true });
    }
  }, [hasMore, navigation, type]);

  const handleCalculatorAccept = useCallback((result: string) => {
    const clean = parseAmountInput(result);
    if (clean !== null && clean !== '') {
      setAmountRaw(clean);
    }
    setCalculatorVisible(false);
  }, [setAmountRaw, setCalculatorVisible]);
  const handleCalculatorCancel = useCallback(() => setCalculatorVisible(false), [setCalculatorVisible]);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: c.background }]}>
      <KeyboardAvoidingView
        behavior="padding"
        style={styles.keyboardAvoid}
      >
        <ScrollView ref={scrollRef} style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" onLayout={handleScrollLayout}>
          {props.topNotice}
          <TransactionCoreFields
            type={type}
            setType={setType}
            amountRaw={amountRaw}
            setAmountRaw={setAmountRaw}
            numericAmount={numericAmount}
            onOpenCalculator={() => setCalculatorVisible(true)}
            selectedAccount={selectedAccount}
            onOpenAccount={() => setModalAccountVisible(true)}
            visibleCategories={visibleCategories}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            hasMore={hasMore}
            onAddMore={handleAddMore}
            day={day}
            setDay={setDay}
            onOpenCalendar={() => setModalCalendarVisible(true)}
            ruleMode={props.ruleMode}
          />

          {props.ruleMode && (
            <RepeatSection
              frequency={repeatFrequency}
              onChangeFrequency={setRepeatFrequency}
              interval={repeatInterval}
              onChangeInterval={setRepeatInterval}
              startDay={day}
              endDate={repeatEnd}
              onOpenEndDate={() => setModalRepeatEndVisible(true)}
              onClearEndDate={() => setRepeatEnd(null)}
              lastDay={repeatLastDay}
              onChangeLastDay={setRepeatLastDay}
              name={repeatName}
              onChangeName={setRepeatName}
              namePlaceholder={type === TRANSACTION_TYPES.income ? labels.repeat_name_placeholder_income : labels.repeat_name_placeholder_expense}
              nameError={repeatNameErrorDisplay}
              onNameFocus={onNameFocus}
              onNameBlur={handleRepeatNameBlur}
              onSectionLayout={handleRepeatSectionLayout}
              ruleNextDue={props.initialRuleNextDue ?? null}
              ruleActive={props.initialRuleActive ?? true}
              ruleSkippedFrom={props.initialRuleSkippedFrom ?? null}
              ruleOccurrenceDates={props.initialRuleOccurrenceDates}
              ruleUnmaterialized={ruleUnmaterialized}
              ruleStartMovedEarlier={ruleStartMovedEarlier}
              previousSchedule={status.previousSchedule}
              pastDetailsChanged={recurringDetailsChanged}
              showScope={!!props.showRepeatScope}
              scope={props.repeatScope}
              onChangeScope={props.onChangeRepeatScope}
              scopeDisabled={props.repeatScopeDisabled}
              tooMany={status.tooManyOccurrences}
            />
          )}

          {status.fieldVisibility.labels && (
            <TagSection
              tags={tags}
              selectedTags={selectedTags}
              onToggle={handleToggleTag}
              onCreate={handleCreateTag}
            />
          )}

          {status.fieldVisibility.comments && (
            <CommentInput
              ref={inputRef}
              comment={comment}
              onChange={setComment}
              onFocus={onBottomFieldFocus}
              onBlur={onBottomFieldBlur}
            />
          )}

          {status.fieldVisibility.photo && (
            <PhotoSection
              photos={photos}
              onTakePhoto={handleTakePhoto}
              onPickFromGallery={handlePickFromGallery}
              onRemovePhoto={handleRemovePhoto}
            />
          )}

          {/* The destructive action comes first, then the "why you can't save" hint,
            then Save. Both bands are reserved, so the buttons never move. */}
          <FormActions
            deleteLabel={props.deleteLabel}
            onDeletePress={props.onDeletePress}
            deleteDisabled={props.deleteDisabled}
            deleteHint={props.deleteHint}
            saveHint={submitting ? '' : status.hintText}
          >
            <TransactionSubmitButton
              label={props.submitLabel}
              submitting={submitting}
              disabled={status.saveDisabled}
              onPress={handleSubmit}
            />
          </FormActions>
        </ScrollView>
      </KeyboardAvoidingView>

      <TransactionFormModals
        modalAccountVisible={modalAccountVisible}
        selectableAccounts={selectableAccounts}
        accountId={accountId}
        onSelectAccount={handleSelectAccount}
        onCloseAccount={handleAccountClose}
        modalCalendarVisible={modalCalendarVisible}
        day={day}
        ruleMode={props.ruleMode}
        onSelectDay={handleSelectDate}
        onCloseCalendar={handleCalendarClose}
        modalRepeatEndVisible={modalRepeatEndVisible}
        repeatEnd={repeatEnd}
        repeatMinDate={repeatMinDate}
        onSelectRepeatEnd={handleSelectRepeatEnd}
        onCloseRepeatEnd={() => setModalRepeatEndVisible(false)}
        calculatorVisible={calculatorVisible}
        onCalculatorAccept={handleCalculatorAccept}
        onCalculatorCancel={handleCalculatorCancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  keyboardAvoid: { flex: 1 },
  container: { flex: 1, paddingHorizontal: SPACING.lg },
  scrollContent: { paddingBottom: 112 },
});
