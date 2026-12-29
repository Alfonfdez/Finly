import { describe, expect, it } from 'vitest';
import { planEdit, recurrencePreview, resolveEditAnchor, ruleEditCursor } from '../../src/utils/recurrenceEdit';
import { buildRecurrenceSchedule, MAX_CATCH_UP_OCCURRENCES, type RecurrenceSchedule } from '../../src/utils/recurrence';
import { fromDateOnly } from '../../src/utils/dateMath';

const base: RecurrenceSchedule = {
  frequency: 'monthly',
  interval: 1,
  day_of_month: 2,
  start_date: '2026-01-02',
  end_date: null,
};

describe('recurrencePreview', () => {
  const monthly = { ...base, frequency: 'monthly' as const, interval: 1, day_of_month: 2, start_date: '2026-01-02' };

  it('create: counts the occurrences up to today', () => {
    expect(recurrencePreview(monthly, { today: '2026-04-15' })).toEqual({ firstDate: '2026-01-02', count: 4, truncated: false });
  });

  it('create: a future first occurrence creates nothing', () => {
    expect(recurrencePreview({ ...monthly, start_date: '2026-05-02' }, { today: '2026-04-15' })).toEqual({
      firstDate: '2026-05-02',
      count: 0,
      truncated: false,
    });
  });

  it('create: respects the end date', () => {
    expect(recurrencePreview({ ...monthly, end_date: '2026-03-02' }, { today: '2026-04-15' })).toEqual({
      firstDate: '2026-01-02',
      count: 3,
      truncated: false,
    });
  });

  it('edit (future only): anchors on/after today', () => {
    expect(recurrencePreview(monthly, { today: '2026-04-15', cursor: '2026-01-02' })).toEqual({
      firstDate: '2026-05-02',
      count: 0,
      truncated: false,
    });
  });

  it('edit (future + past): back-fills from the cursor', () => {
    expect(recurrencePreview(monthly, { today: '2026-04-15', cursor: '2026-01-02', scope: 'futureAndPast' })).toEqual({
      firstDate: '2026-01-02',
      count: 4,
      truncated: false,
    });
  });

  it('edit (future only): applies a denser schedule from today, not the stale cursor', () => {
    const daily: RecurrenceSchedule = { frequency: 'daily', interval: 1, day_of_month: null, start_date: '2026-09-01', end_date: null };
    const previous: RecurrenceSchedule = { frequency: 'monthly', interval: 1, day_of_month: 1, start_date: '2026-09-01', end_date: null };
    expect(recurrencePreview(daily, { today: '2026-10-06', cursor: '2026-11-01', previousSchedule: previous })).toEqual({
      firstDate: '2026-10-06',
      count: 1,
      truncated: false,
    });
  });

  it('edit (future only): does not re-count an already-generated today', () => {
    const daily: RecurrenceSchedule = { frequency: 'daily', interval: 1, day_of_month: null, start_date: '2026-10-06', end_date: null };
    expect(recurrencePreview(daily, { today: '2026-10-06', cursor: '2026-10-07', previousSchedule: daily })).toEqual({
      firstDate: '2026-10-07',
      count: 0,
      truncated: false,
    });
  });
});

describe('resolveEditAnchor (future only)', () => {
  const daily: RecurrenceSchedule = { frequency: 'daily', interval: 1, day_of_month: null, start_date: '2026-10-06', end_date: null };
  const monthly: RecurrenceSchedule = { frequency: 'monthly', interval: 1, day_of_month: 1, start_date: '2026-09-01', end_date: null };

  it('anchors at today when today is a new occurrence', () => {
    expect(resolveEditAnchor(daily, { cursor: '2026-11-01', scope: 'future', today: '2026-10-06' })).toBe('2026-10-06');
  });

  it('skips today when it was already generated under the previous schedule', () => {
    expect(resolveEditAnchor(daily, { cursor: '2026-10-07', scope: 'future', today: '2026-10-06', previousSchedule: daily })).toBe('2026-10-07');
  });

  it('keeps the post-end cursor when the previous schedule ended before today', () => {
    const ended: RecurrenceSchedule = { ...daily, start_date: '2026-10-01', end_date: '2026-10-25' };
    expect(resolveEditAnchor(ended, { cursor: '2026-10-26', scope: 'future', today: '2026-10-26', previousSchedule: ended })).toBe('2026-10-26');
  });

  it('does not move an ended rule cursor backwards when its end date is shortened', () => {
    const ended: RecurrenceSchedule = { ...daily, start_date: '2026-09-01', end_date: '2026-09-30' };
    expect(resolveEditAnchor(ended, {
      cursor: '2026-10-07',
      scope: 'future',
      today: '2026-10-06',
      previousSchedule: ended,
    })).toBe('2026-10-07');
  });

  it('skips today when its transaction exists even after the previous schedule ended earlier', () => {
    const previous: RecurrenceSchedule = { ...daily, start_date: '2026-10-01', end_date: '2026-10-25' };
    const extended: RecurrenceSchedule = { ...previous, end_date: '2026-10-31' };
    expect(resolveEditAnchor(extended, {
      cursor: '2026-10-27',
      scope: 'future',
      today: '2026-10-26',
      previousSchedule: previous,
      existingOccurrences: new Set(['2026-10-26']),
    })).toBe('2026-10-27');
  });

  it('anchors at the first occurrence when an ended rule is extended', () => {
    const previous: RecurrenceSchedule = { ...daily, start_date: '2026-10-01', end_date: '2026-10-25' };
    const extended: RecurrenceSchedule = { ...previous, end_date: '2026-10-31' };
    expect(resolveEditAnchor(extended, { cursor: '2026-10-26', scope: 'future', today: '2026-10-26', previousSchedule: previous })).toBe('2026-10-26');
  });

  it('does not skip today when the schedule change made it a new occurrence', () => {
    expect(resolveEditAnchor(daily, { cursor: '2026-11-01', scope: 'future', today: '2026-10-06', previousSchedule: monthly })).toBe('2026-10-06');
  });

  it('anchors strictly after today when today is not an occurrence', () => {
    expect(resolveEditAnchor(monthly, { cursor: '2026-11-01', scope: 'future', today: '2026-10-06' })).toBe('2026-11-01');
  });

  it('future + past back-fills from the cursor regardless of today', () => {
    expect(resolveEditAnchor(monthly, { cursor: '2026-09-01', scope: 'futureAndPast', today: '2026-10-06' })).toBe('2026-09-01');
  });

  it('future + past does not move an ended rule cursor backwards', () => {
    const ended: RecurrenceSchedule = { ...daily, start_date: '2026-09-01', end_date: '2026-09-30' };
    expect(resolveEditAnchor(ended, {
      cursor: '2026-10-07',
      scope: 'futureAndPast',
      today: '2026-10-06',
      previousSchedule: ended,
    })).toBe('2026-10-07');
  });
});

describe('ruleEditCursor', () => {
  const schedule: RecurrenceSchedule = { frequency: 'daily', interval: 1, day_of_month: null, start_date: '2026-10-01', end_date: null };

  it('anchors a fresh rule on the new schedule start', () => {
    expect(ruleEditCursor({ next_due: '2026-10-30', start_date: '2026-10-30' }, schedule)).toBe('2026-10-01');
  });

  it('keeps the cursor of a rule that already ran', () => {
    expect(ruleEditCursor({ next_due: '2026-10-14', start_date: '2026-10-01' }, schedule)).toBe('2026-10-14');
  });
});

describe('planEdit', () => {
  const daily: RecurrenceSchedule = { frequency: 'daily', interval: 1, day_of_month: null, start_date: '2026-09-01', end_date: null };

  it('Future only skips the missed window and records it as recoverable', () => {
    const plan = planEdit({ schedule: daily, cursor: '2026-09-01', scope: 'future', today: '2026-10-07' });
    expect(plan.nextDue).toBe('2026-10-07');
    expect(plan.skipWindow).toEqual({ from: '2026-09-01', to: '2026-10-07', count: 36 });
    expect(plan.skippedFrom).toBe('2026-09-01');
    expect(plan.preview).toEqual({ firstDate: '2026-10-07', count: 1, truncated: false });
  });

  it('Future + past back-fills from the cursor and clears the record', () => {
    const plan = planEdit({ schedule: daily, cursor: '2026-09-01', scope: 'futureAndPast', today: '2026-10-07' });
    expect(plan.nextDue).toBe('2026-09-01');
    expect(plan.skipWindow).toBeNull();
    expect(plan.skippedFrom).toBeNull();
    expect(plan.preview).toEqual({ firstDate: '2026-09-01', count: 37, truncated: false });
  });

  it('Future only applies a denser schedule from today (previousSchedule)', () => {
    const previous: RecurrenceSchedule = { frequency: 'monthly', interval: 1, day_of_month: 1, start_date: '2026-09-01', end_date: null };
    const plan = planEdit({ schedule: daily, previousSchedule: previous, cursor: '2026-11-01', scope: 'future', today: '2026-10-06' });
    expect(plan.nextDue).toBe('2026-10-06');
    expect(plan.skippedFrom).toBeNull();
    expect(plan.preview).toEqual({ firstDate: '2026-10-06', count: 1, truncated: false });
  });

  it('keeps an ended rule at its post-end cursor instead of advancing a phantom occurrence', () => {
    const ended: RecurrenceSchedule = { ...daily, start_date: '2026-10-01', end_date: '2026-10-25' };
    const plan = planEdit({ schedule: ended, previousSchedule: ended, cursor: '2026-10-26', scope: 'future', today: '2026-10-26' });
    expect(plan.nextDue).toBe('2026-10-26');
    expect(plan.preview).toEqual({ firstDate: '2026-10-26', count: 0, truncated: false });
  });

  it('skips today from the generated occurrences when extending a saved shortened rule', () => {
    const previous: RecurrenceSchedule = { ...daily, start_date: '2026-10-01', end_date: '2026-10-25' };
    const extended: RecurrenceSchedule = { ...previous, end_date: '2026-10-31' };
    const plan = planEdit({
      schedule: extended,
      previousSchedule: previous,
      cursor: '2026-10-27',
      scope: 'future',
      today: '2026-10-26',
      existingOccurrences: new Set(['2026-10-26']),
    });
    expect(plan.nextDue).toBe('2026-10-27');
    expect(plan.preview).toEqual({ firstDate: '2026-10-27', count: 0, truncated: false });
  });

  it('drops a recorded skip once the end date falls before it', () => {
    const ended: RecurrenceSchedule = { ...daily, end_date: '2026-08-15' };
    const plan = planEdit({ schedule: ended, cursor: '2026-09-01', scope: 'future', today: '2026-10-07', skippedFrom: '2026-09-01' });
    expect(plan.skippedFrom).toBeNull();
  });

  it('does not rewind an ended rule with Future + past', () => {
    const ended: RecurrenceSchedule = { ...daily, start_date: '2026-09-01', end_date: '2026-09-30' };
    const plan = planEdit({
      schedule: ended,
      previousSchedule: ended,
      cursor: '2026-10-07',
      scope: 'futureAndPast',
      today: '2026-10-06',
    });
    expect(plan.nextDue).toBe('2026-10-07');
    expect(plan.preview.count).toBe(0);
  });

  it('counts only dates the Future-only save actually skips', () => {
    const plan = planEdit({
      schedule: daily,
      cursor: '2026-10-01',
      scope: 'future',
      today: '2026-10-07',
      existingOccurrences: new Set(['2026-10-01', '2026-10-02']),
    });
    expect(plan.skipWindow).toEqual({ from: '2026-10-03', to: '2026-10-07', count: 4 });
    expect(plan.skippedFrom).toBe('2026-10-03');
  });
});

// A paused rule is skipped by reconciliation, so an edit can never create anything:
// the cursor and the recoverable-skip record stay untouched and the count is 0.
describe('planEdit on a paused rule', () => {
  const schedule: RecurrenceSchedule = { frequency: 'monthly', interval: 1, day_of_month: 5, start_date: '2026-06-05' };
  const options = {
    schedule,
    cursor: '2026-07-05',
    scope: 'futureAndPast' as const,
    today: '2026-10-17',
    skippedFrom: '2026-08-05',
  };

  it('keeps the cursor and the skipped record and reports nothing created', () => {
    const plan = planEdit({ ...options, ruleActive: false });
    expect(plan.nextDue).toBe('2026-07-05');
    expect(plan.skippedFrom).toBe('2026-08-05');
    expect(plan.skipWindow).toBeNull();
    expect(plan.preview.count).toBe(0);
    expect(plan.preview.firstDate).toBe('2026-11-05');
  });

  it('an active rule still back-fills from the cursor', () => {
    const plan = planEdit({ ...options, ruleActive: true });
    expect(plan.nextDue).toBe('2026-07-05');
    expect(plan.skippedFrom).toBeNull();
    expect(plan.preview.count).toBe(4);
  });
});

describe('recurrencePreview backlog limit', () => {
  it('flags a backlog that cannot finish in one catch-up run', () => {
    const daily1990 = buildRecurrenceSchedule(fromDateOnly('1990-01-01'), 'daily', 1, null);
    const preview = recurrencePreview(daily1990, { today: '2026-10-19' });

    expect(preview.truncated).toBe(true);
    expect(preview.count).toBe(MAX_CATCH_UP_OCCURRENCES);
  });

  it('counts an accepted backlog exactly', () => {
    const daily2014 = buildRecurrenceSchedule(fromDateOnly('2014-01-08'), 'daily', 1, null);
    const preview = recurrencePreview(daily2014, { today: '2026-10-19' });

    expect(preview.truncated).toBe(false);
    expect(preview.count).toBe(4668);
  });
});
