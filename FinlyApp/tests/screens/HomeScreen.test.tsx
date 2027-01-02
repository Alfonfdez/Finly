import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import HomeScreen from '../../src/screens/HomeScreen';
import { buildAppMock, setAppData, setAppState, resetAppStub, getAppStub } from '../component/helpers/appStub';
import { resetStub, setConfig, getConfigStub } from '../component/helpers/configStub';
import { CHART_TYPES } from '../../src/constants/types';
import { HIDDEN_BALANCE } from '../../src/utils/currencyFormat';
import type { Account, Category } from '../../src/database/types';

vi.mock('react-native-svg', () => {
  const Container = ({ children }: { children?: ReactNode }) => <>{children}</>;
  return {
    default: (props: { children?: ReactNode }) => <Container {...props} />,
    Svg: (props: { children?: ReactNode }) => <Container {...props} />,
    G: ({ children }: { children?: ReactNode }) => <>{children}</>,
    Circle: () => null,
    Path: () => null,
  };
});

const breakdown = vi.fn(
  async () => new Map<number, { tag_id: number; name: string; total: number }[]>(),
);

vi.mock('../../src/database', () => ({
  transactionRepository: {
    breakdownByCategoriesAndTags: () => breakdown(),
  },
}));

const nav = { setOptions: vi.fn(), navigate: vi.fn() };

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useNavigation: () => nav,
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

const account: Account = { id: 1, user_id: 1, name: 'Wallet', icon: 'wallet-outline', color: '#22D3EE', is_total: 0 } as Account;
const category: Category = { id: 1, user_id: 1, name: 'Groceries', icon: 'cart-outline', color: '#22D3EE', type: 'expense' } as Category;

describe('HomeScreen', () => {
  beforeEach(() => {
    resetStub();
    breakdown.mockReset().mockResolvedValue(new Map());
    nav.setOptions.mockClear();
    nav.navigate.mockClear();
    setAppData({ accounts: [account], activeAccount: account });
  });

  afterEach(() => {
    resetAppStub();
  });

  it('masks the header, chart and category totals when hide balances is on, and the eye reveals them', async () => {
    setConfig({ hideBalances: true });
    const view = await render(<HomeScreen />);

    // Header masks + the donut centre: the totals follow the setting too.
    expect(view.getAllByText(HIDDEN_BALANCE).length).toBeGreaterThanOrEqual(2);

    await fireEvent.press(view.getByLabelText('Show amounts'));
    expect(view.queryByText(HIDDEN_BALANCE)).toBeNull();
  });

  it('saves the chart type preference when toggled', async () => {
    const view = await render(<HomeScreen />);
    await view.findByText('Wallet');
    expect(view.getByRole('button', { name: 'Wallet' })).toBeTruthy();

    fireEvent.press(view.getByLabelText('Switch chart'));

    expect(getConfigStub().config.homeChartType).toBe(CHART_TYPES.bar);
  });

  it('shows a retry action when the initial load failed', async () => {
    setAppState({ activeAccount: null, loading: false, loadError: true });
    const view = await render(<HomeScreen />);

    expect(view.getByText('Error')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Try again' }));
    expect(getAppStub().retryInitialLoad).toHaveBeenCalledTimes(1);
  });

  it('shows a loading state while no account is active', async () => {
    setAppState({ activeAccount: null, loading: true });
    const view = await render(<HomeScreen />);
    expect(view.queryByText('Wallet')).toBeNull();
  });

  it('renders the active account and transaction tabs once loaded', async () => {
    const view = await render(<HomeScreen />);
    expect(await view.findByText('Wallet')).toBeTruthy();
    expect(view.getAllByText('Expenses').length).toBeGreaterThan(0);
    expect(view.getAllByText('Income').length).toBeGreaterThan(0);
  });

  it('uses the account balance, including initial_balance, for the headline', async () => {
    setAppData({ balances: { [account.id]: 100 } });
    const view = await render(<HomeScreen />);
    await view.findByText('Wallet');
    expect(view.getByText(/100,00/)).toBeTruthy();
  });

  it('opens the Add transaction screen from the fab', async () => {
    const view = await render(<HomeScreen />);
    await view.findByText('Wallet');
    fireEvent.press(view.getByLabelText('Add expense or income'));
    expect(nav.navigate).toHaveBeenCalledWith('AddTransaction');
  });

  it('reloads the tag breakdown after a transaction refresh', async () => {
    setAppData({ categories: [category] });
    const view = await render(<HomeScreen />);
    await waitFor(() => expect(breakdown).toHaveBeenCalledTimes(1));

    // The chart aggregate and the reference lists are unchanged: only the
    // refresh signal moves, and the breakdown must follow it.
    setAppData({ transactionsVersion: 1 });
    await view.rerender(<HomeScreen />);
    await waitFor(() => expect(breakdown).toHaveBeenCalledTimes(2));
  });

  it('orders the tag filter chips by the saved Tags-screen sort', async () => {
    const beta = { id: 1, user_id: 1, name: 'Beta', created_at: '2026-01-01 00:00:00' };
    const alpha = { id: 2, user_id: 1, name: 'Alpha', created_at: '2026-01-02 00:00:00' };
    setConfig({ tagsSortBy: 'name', tagsSortDirection: 'asc' });
    setAppData({ tags: [beta, alpha] });
    const view = await render(<HomeScreen />);
    await view.findByText('Wallet');
    expect(view.getAllByText(/^(Alpha|Beta)$/).map(node => String(node.props.children))).toEqual(['Alpha', 'Beta']);
  });
});
