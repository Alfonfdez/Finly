import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';

import DrawerFooter from '../../src/components/DrawerFooter';
import { SPACING } from '../../src/constants/spacing';

const state = vi.hoisted(() => ({ bottom: 0 }));

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: state.bottom, left: 0 }),
}));

vi.mock('expo-constants', () => ({
  default: { expoConfig: { version: '2.3.0' } },
}));

const paddingBottomOf = (node: { props: { style?: unknown } }) => {
  const flat = StyleSheet.flatten(node.props.style as never) as { paddingBottom?: number };
  return flat.paddingBottom;
};

describe('DrawerFooter', () => {
  beforeEach(() => {
    state.bottom = 0;
  });

  it('shows the app version', async () => {
    const view = await render(<DrawerFooter />);
    expect(view.getByText('v2.3.0')).toBeTruthy();
  });

  it('keeps the version above the system navigation bar', async () => {
    state.bottom = 24;
    const view = await render(<DrawerFooter />);

    // The footer is outside the drawer scroll view, so it must reserve the
    // bottom inset itself instead of sitting under the gesture bar.
    expect(paddingBottomOf(view.getByText('v2.3.0'))).toBe(24 + SPACING.md);
  });

  it('keeps the normal padding when there is no inset (web, 3-button nav)', async () => {
    const view = await render(<DrawerFooter />);
    expect(paddingBottomOf(view.getByText('v2.3.0'))).toBe(SPACING.md);
  });
});
