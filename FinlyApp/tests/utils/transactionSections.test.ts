import { describe, expect, it } from 'vitest';
import { buildTransactionSections } from '../../src/utils/transactionSections';
import type { Transaction } from '../../src/database/types';

function tx(id: number, date: string): Transaction {
  return {
    id,
    account_id: 1,
    category_id: 1,
    type: 'expense',
    amount: 1,
    description: '',
    photo: null,
    date,
    created_at: date,
    updated_at: date,
  };
}

describe('buildTransactionSections', () => {
  it('groups consecutive rows by the day of their timestamp', () => {
    const sections = buildTransactionSections([
      tx(3, '2026-01-11 09:00:00'),
      tx(2, '2026-01-10 12:00:00'),
      tx(1, '2026-01-10 10:00:00'),
    ]);

    expect(sections.map(section => section.date)).toEqual(['2026-01-11', '2026-01-10']);
    expect(sections[0].data.map(row => row.id)).toEqual([3]);
    expect(sections[1].data.map(row => row.id)).toEqual([2, 1]);
  });

  it('merges a day that appears again later in the input', () => {
    const sections = buildTransactionSections([
      tx(1, '2026-01-10 10:00:00'),
      tx(2, '2026-01-11 10:00:00'),
      tx(3, '2026-01-10 12:00:00'),
    ]);

    expect(sections.map(section => section.date)).toEqual(['2026-01-10', '2026-01-11']);
    expect(sections[0].data.map(row => row.id)).toEqual([1, 3]);
  });

  it('returns no sections for an empty list', () => {
    expect(buildTransactionSections([])).toEqual([]);
  });
});
