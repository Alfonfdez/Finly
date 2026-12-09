import { describe, it, expect, afterEach } from 'vitest';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import HomeHeader from '../../src/components/HomeHeader';
import { resetStub } from './helpers/configStub';
import type { Account } from '../../src/database/types';

const account: Account = {
  id: 1,
  user_id: 1,
  name: 'My Wallet',
  icon: 'wallet-outline',
  color: '#22D3EE',
  is_total: 0,
} as Account;

const huge = 900000000000000;

function renderHeader() {
  return render(
    <HomeHeader
      activeAccount={account}
      isBalanceHidden={false}
      onToggleReveal={() => {}}
      total={400000000000000}
      totalColor="#34D399"
      totalIncomeAll={huge}
      totalExpensesAll={500000000000000}
      onOpenAccountModal={() => {}}
    />,
  );
}

interface JsonNode {
  props?: { style?: unknown };
  children?: JsonNode[] | null;
}

function findStyle(node: unknown, key: string): Record<string, unknown> | null {
  if (node == null) return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findStyle(child, key);
      if (found) return found;
    }
    return null;
  }
  const element = node as JsonNode;
  if (element.props?.style) {
    const flat = StyleSheet.flatten(element.props.style as never) as Record<string, unknown> | undefined;
    if (flat && key in flat) return flat;
  }
  return findStyle(element.children, key);
}

describe('HomeHeader', () => {
  afterEach(() => {
    resetStub();
  });

  it('shows both summary amounts at their fixed size when they are huge', async () => {
    const view = await renderHeader();

    expect(view.getByText('+900.000.000.000.000,00 €')).toBeTruthy();
    expect(view.getByText('-500.000.000.000.000,00 €')).toBeTruthy();
  });

  it('wraps the two summary items into separate rows when they do not fit', async () => {
    const view = await renderHeader();

    // The row wraps, so Income and its amount can move to their own line while
    // the Expenses pair stays on the next one.
    const summary = findStyle(view.toJSON(), 'flexWrap');
    expect(summary?.flexWrap).toBe('wrap');
  });
});
