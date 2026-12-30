import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import { resetStub, setConfig } from './helpers/configStub';
import { setLanguage } from '../../src/i18n';
import ListItemRow from '../../src/components/ListItemRow';
import AccountListRow from '../../src/components/accounts/AccountListRow';
import RecurringRowInfo from '../../src/components/recurring/RecurringRowInfo';
import { TransactionRow } from '../../src/components/transactionList/TransactionRow';
import type { AccountWithBalance } from '../../src/utils/accountSort';
import type { Category, RecurringRule, Transaction } from '../../src/database/types';

const category: Category = {
  id: 1, user_id: 1, name: 'Food', icon: 'cart', color: '#22D3EE', type: 'expense', created_at: '2026-01-01',
};

const account: AccountWithBalance = {
  id: 1,
  user_id: 1,
  name: 'Wallet',
  initial_balance: 0,
  icon: 'wallet',
  color: '#22D3EE',
  description: '',
  is_total: 0,
  created_at: '2026-01-01',
  balance: 10,
};

const rule: RecurringRule = {
  id: 1,
  user_id: 1,
  name: 'Rent',
  type: 'expense',
  account_id: 1,
  category_id: 1,
  amount: 50,
  description: null,
  frequency: 'monthly',
  interval: 1,
  weekday: null,
  day_of_month: 5,
  month: null,
  start_date: '2026-10-05',
  end_date: null,
  next_due: '2026-11-05',
  skipped_from: null,
  active: 1,
  created_at: '2026-10-05',
  updated_at: null,
};

const transaction: Transaction = {
  id: 1,
  account_id: 1,
  category_id: 1,
  type: 'expense',
  amount: 12,
  description: 'Weekly shop',
  photo: null,
  date: '2026-12-30 10:00:00',
  updated_at: null,
  created_at: '2026-12-30 10:00:00',
  recurring_rule_id: null,
  recurrence_date: null,
};

describe('selectable row semantics', () => {
  beforeEach(() => {
    resetStub();
    setLanguage('en');
    setConfig({ language: 'en' });
  });

  it('ListItemRow exposes checkbox role and checked state without changing its label', async () => {
    const view = await render(
      <ListItemRow
        title="Weekly shop"
        onPress={vi.fn()}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: true }}
        accessibilityLabel="Weekly shop"
      />,
    );
    const row = view.getByRole('checkbox', { name: 'Weekly shop' });
    expect(row.props.accessibilityState).toMatchObject({ checked: true });
  });

  it('select-mode transaction rows are checked checkboxes and keep their sentence label', async () => {
    const view = await render(
      <TransactionRow tx={transaction} category={category} selectMode selected={false} />,
    );
    const row = view.getByRole('checkbox', { name: /Food, Weekly shop, -12/ });
    expect(row.props.accessibilityState).toMatchObject({ checked: false });
  });

  it('selectable accounts use checkbox semantics while the Total account stays a button', async () => {
    const normal = await render(
      <AccountListRow item={account} isBalanceHidden={false} selectMode selected onPress={vi.fn()} />,
    );
    const boxes = normal.getAllByRole('checkbox');
    expect(boxes).toHaveLength(1);
    expect(boxes[0].props.accessibilityState).toMatchObject({ checked: true });

    const total = await render(
      <AccountListRow item={{ ...account, is_total: 1, name: 'Total' }} isBalanceHidden={false} selectMode selected={false} onPress={vi.fn()} />,
    );
    expect(total.queryByRole('checkbox')).toBeNull();
  });

  it('select-mode recurring rows use checkbox semantics with the rule name as label', async () => {
    const view = await render(
      <RecurringRowInfo
        rule={rule}
        category={category}
        count={0}
        isEnded={false}
        onPress={vi.fn()}
        selectMode
        selected
      />,
    );
    const row = view.getByRole('checkbox', { name: 'Rent' });
    expect(row.props.accessibilityState).toMatchObject({ checked: true });
  });
});
