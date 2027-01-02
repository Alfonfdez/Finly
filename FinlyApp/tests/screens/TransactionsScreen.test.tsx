import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, waitFor, userEvent } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import TransactionsScreen from '../../src/screens/TransactionsScreen';
import { buildAppMock, setAppData, resetAppStub } from '../component/helpers/appStub';
import { setConfig, getConfigStub, resetStub } from '../component/helpers/configStub';
import { formatSignedCurrency, HIDDEN_BALANCE } from '../../src/utils/currencyFormat';
import type { Account, Category, Transaction } from '../../src/database/types';

function flattenStyle(style: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') Object.assign(out, value);
  };
  walk(style);
  return out;
}

const list = vi.fn(async (_q: unknown) => [] as Transaction[]);
const deleteMany = vi.fn(async (_ids: number[]) => undefined);
const getTagsByTransactionIds = vi.fn(
  async () => [] as { transaction_id: number; tag_id: number; name: string }[],
);

vi.mock('../../src/database', () => ({
  transactionRepository: {
    list: (q: unknown) => list(q),
    deleteMany: (ids: number[]) => deleteMany(ids),
    getTagsByTransactionIds: () => getTagsByTransactionIds(),
  },
  recurringRepository: {
    list: async () => [],
  },
}));

const routeParams: Record<string, unknown> = {};
const nav = { setOptions: vi.fn(), navigate: vi.fn() };

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useNavigation: () => nav,
    useRoute: () => ({ params: routeParams }),
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

function tx(id: number, overrides: Partial<Transaction> = {}): Transaction {
  return {
    id,
    user_id: 1,
    date: '2026-01-15 10:00:00',
    type: 'expense',
    amount: 100,
    account_id: 1,
    category_id: 1,
    description: '',
    created_at: '2026-01-15 10:00:00',
    updated_at: '2026-01-15 10:00:00',
    ...overrides,
  } as Transaction;
}

const account: Account = { id: 1, user_id: 1, name: 'Wallet', is_total: 0 } as Account;
const savings: Account = { id: 2, user_id: 1, name: 'Savings', is_total: 0 } as Account;
const category: Category = { id: 1, user_id: 1, name: 'Food', type: 'expense' } as Category;

describe('TransactionsScreen', () => {
  beforeEach(() => {
    resetStub();
    list.mockReset().mockResolvedValue([]);
    deleteMany.mockReset().mockResolvedValue(undefined);
    getTagsByTransactionIds.mockReset().mockResolvedValue([]);
    nav.setOptions.mockClear();
    nav.navigate.mockClear();
    routeParams.categoryId = undefined;
    routeParams.startDate = undefined;
    routeParams.endDate = undefined;
    routeParams.tagIds = undefined;
    routeParams.period = undefined;
    routeParams.type = undefined;
    setAppData({
      accounts: [account],
      categories: [category],
      categoriesById: new Map([[1, category]]),
    });
  });

  afterEach(() => {
    resetAppStub();
  });

  it('masks the category total when hide balances is on, and the eye reveals it', async () => {
    setConfig({ hideBalances: true });
    routeParams.categoryId = 1;
    list.mockResolvedValue([tx(1, { description: 'Coffee', amount: 250 })]);
    const view = await render(<TransactionsScreen />);

    await waitFor(() => expect(view.getByText(HIDDEN_BALANCE)).toBeTruthy());
    await waitFor(() => expect(view.getByText('Coffee')).toBeTruthy());
    expect(flattenStyle(view.getByText(HIDDEN_BALANCE).props.style).color).toBe('#94A3B8');

    await fireEvent.press(view.getByLabelText('Show amounts'));
    expect(view.queryByText(HIDDEN_BALANCE)).toBeNull();

    const cfg = getConfigStub().config;
    const shown = formatSignedCurrency(-250, cfg.currency, cfg.decimalSeparator);
    expect(view.getAllByText(shown).some((node) => flattenStyle(node.props.style).color === '#F87171')).toBe(true);
  });

  it('shows the account trigger and empty state with no transactions', async () => {
    const view = await render(<TransactionsScreen />);
    expect(view.getByText('Wallet')).toBeTruthy();
    expect(view.getByText('No transactions')).toBeTruthy();
  });

  it('orders the tag filter chips by the saved Tags-screen sort', async () => {
    const beta = { id: 1, user_id: 1, name: 'Beta', created_at: '2026-01-01 00:00:00' };
    const alpha = { id: 2, user_id: 1, name: 'Alpha', created_at: '2026-01-02 00:00:00' };
    setConfig({ tagsSortBy: 'name', tagsSortDirection: 'asc' });
    setAppData({ tags: [beta, alpha] });
    const view = await render(<TransactionsScreen />);
    await waitFor(() => expect(view.getByText('No transactions')).toBeTruthy());
    expect(view.getAllByText(/^(Alpha|Beta)$/).map(node => String(node.props.children))).toEqual(['Alpha', 'Beta']);
  });

  it('orders transaction row tag chips by the saved Tags-screen sort', async () => {
    const zeta = { id: 1, user_id: 1, name: 'Zeta', created_at: '2026-01-01 00:00:00' };
    const alpha = { id: 2, user_id: 1, name: 'Alpha', created_at: '2026-01-02 00:00:00' };
    setConfig({ tagsSortBy: 'name', tagsSortDirection: 'asc' });
    setAppData({ tags: [zeta, alpha] });
    routeParams.categoryId = 1;
    list.mockResolvedValue([tx(1, { description: 'Coffee' })]);
    getTagsByTransactionIds.mockResolvedValue([
      { transaction_id: 1, tag_id: 1, name: 'Zeta' },
      { transaction_id: 1, tag_id: 2, name: 'Alpha' },
    ]);
    const view = await render(<TransactionsScreen />);

    await waitFor(() => expect(view.getByText('Coffee')).toBeTruthy());
    const rowTags = view.getAllByText(/^(Zeta|Alpha)$/).map(node => String(node.props.children));
    expect(rowTags.slice(-2)).toEqual(['Alpha', 'Zeta']);
  });

  it('loads transactions through the repository on focus', async () => {
    list.mockResolvedValue([tx(1, { description: 'Coffee' })]);
    setAppData({ transactions: [], activeAccount: account });
    await render(<TransactionsScreen />);
    expect(list).toHaveBeenCalled();
  });

  it('forwards category and period route params to the repository query', async () => {
    routeParams.categoryId = 1;
    routeParams.startDate = '2026-01-01 00:00:00';
    routeParams.endDate = '2026-01-31 23:59:59';
    await render(<TransactionsScreen />);

    await waitFor(() => expect(list).toHaveBeenCalledWith({
      category_id: 1,
      start_date: '2026-01-01 00:00:00',
      end_date: '2026-01-31 23:59:59',
    }));
  });

  it('shows the route period label in the category header', async () => {
    routeParams.categoryId = 1;
    routeParams.period = 'month';
    routeParams.startDate = '2026-03-01 00:00:00';
    routeParams.endDate = '2026-03-31 23:59:59';
    const view = await render(<TransactionsScreen />);

    expect(view.getByText('Month · March 2026')).toBeTruthy();
  });

  it('renders a transaction row when transactions are loaded', async () => {
    list.mockResolvedValue([tx(1, { description: 'Coffee', amount: 250 })]);
    setAppData({
      transactions: [],
      categoriesById: new Map([[1, category]]),
    });
    const view = await render(<TransactionsScreen />);
    expect(view.getByText('Coffee')).toBeTruthy();
  });

  it('hides the header search/select actions when no transaction matches the account filter', async () => {
    list.mockResolvedValue([tx(1, { account_id: 2 })]);
    setAppData({
      accounts: [account, savings],
      categoriesById: new Map([[1, category]]),
    });
    const view = await render(<TransactionsScreen />);
    expect(view.getByText('No transactions')).toBeTruthy();
    expect(nav.setOptions).toHaveBeenCalledWith({ headerRight: null });
  });

  it('shows the header search/select actions when transactions are visible', async () => {
    list.mockResolvedValue([tx(1, { description: 'Coffee', account_id: 1 })]);
    setAppData({
      accounts: [account, savings],
      categoriesById: new Map([[1, category]]),
    });
    await render(<TransactionsScreen />);
    const lastOptions = nav.setOptions.mock.calls[nav.setOptions.mock.calls.length - 1][0] as { headerRight: unknown };
    expect(lastOptions.headerRight).toEqual(expect.any(Function));
  });

  it('filters the list through the recurring view chip', async () => {
    list.mockResolvedValue([
      tx(1, { description: 'Rent', account_id: 1, recurring_rule_id: 5 }),
      tx(2, { description: 'Coffee', account_id: 1 }),
    ]);
    setAppData({ accounts: [account, savings], categoriesById: new Map([[1, category]]) });
    const view = await render(<TransactionsScreen />);
    expect(view.getByText('Rent')).toBeTruthy();
    expect(view.getByText('Coffee')).toBeTruthy();

    const ue = userEvent.setup();
    await ue.press(view.getByLabelText('All'));
    await ue.press(view.getByText('One-time'));
    await ue.press(view.getByText('Select'));

    await waitFor(() => expect(view.queryByText('Rent')).toBeNull());
    expect(view.getByText('Coffee')).toBeTruthy();
    expect(view.getByLabelText('One-time')).toBeTruthy();
  });

  it('always shows the recurring view chip, defaulting to All', async () => {
    list.mockResolvedValue([tx(1, { description: 'Coffee', account_id: 1 })]);
    setAppData({ accounts: [account, savings], categoriesById: new Map([[1, category]]) });
    const view = await render(<TransactionsScreen />);
    expect(view.getByLabelText('All')).toBeTruthy();
  });
});
