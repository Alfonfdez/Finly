import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useAccountDeleteFlow } from '../../src/hooks/useAccountDeleteFlow';
import { DEFAULT_CONFIG } from '../../src/database/configDefaults';
import type { Account } from '../../src/database/types';

const mockDelete = vi.fn(async (_id: number) => {});

vi.mock('../../src/database', () => ({
  accountRepository: {
    delete: (id: number) => mockDelete(id),
  },
}));

const totalAccount = { id: 1, user_id: 1, name: 'Total', is_total: 1 } as Account;
const cashAccount = { id: 5, user_id: 1, name: 'Cash', is_total: 0 } as Account;
const bankAccount = { id: 6, user_id: 1, name: 'Bank', is_total: 0 } as Account;

async function setup(accounts: Account[], overrides: Partial<Parameters<typeof useAccountDeleteFlow>[0]> = {}) {
  const navigation = { goBack: vi.fn() } as unknown as Parameters<typeof useAccountDeleteFlow>[0]['navigation'];
  const deferredRefreshAccounts = vi.fn();
  const updateConfig = vi.fn(() => true);
  const options = {
    accountId: 5,
    accounts,
    config: { ...DEFAULT_CONFIG, homeDefaultAccountId: 5 },
    updateConfig,
    navigation,
    deferredRefreshAccounts,
    ...overrides,
  };
  const { result } = await renderHook(() => useAccountDeleteFlow(options));
  return { result, navigation, deferredRefreshAccounts, updateConfig };
}

describe('useAccountDeleteFlow', () => {
  beforeEach(() => {
    mockDelete.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes the account, clears default config references, goes back and refreshes', async () => {
    const { result, navigation, deferredRefreshAccounts, updateConfig } = await setup([totalAccount, cashAccount, bankAccount]);

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(mockDelete).toHaveBeenCalledWith(5);
    expect(updateConfig).toHaveBeenCalledWith({ homeDefaultAccountId: null });
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
    expect(deferredRefreshAccounts).toHaveBeenCalledTimes(1);
    expect(result.current.isLastAccount).toBe(false);
  });

  it('marks the last deletable account when only one non-total account remains', async () => {
    const { result } = await setup([totalAccount, cashAccount]);
    expect(result.current.isLastAccount).toBe(true);
  });
});
