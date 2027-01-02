import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import RegionalScreen from '../../src/screens/settings/RegionalScreen';
import { resetStub } from '../component/helpers/configStub';

vi.mock('react-native-svg', () => ({
  Svg: ({ children }: { children?: ReactNode }) => <>{children}</>,
  Rect: () => null,
  Line: () => null,
}));

describe('RegionalScreen', () => {
  beforeEach(() => {
    resetStub();
  });

  afterEach(() => {
    resetStub();
  });

  it('renders the language, currency and format options', async () => {
    const view = await render(<RegionalScreen />);
    expect(view.getAllByText('Language').length).toBeGreaterThan(0);
    expect(view.getByText('MONEY FORMAT')).toBeTruthy();
    expect(view.getByText('English')).toBeTruthy();
    expect(view.getByText('Currency')).toBeTruthy();
    expect(view.getByText('Decimal separator')).toBeTruthy();
    expect(view.getByText('First day of week')).toBeTruthy();
  });

  it('lets taps through the settings scroll view while a picker search is focused', async () => {
    const view = await render(<RegionalScreen />);
    const persistTaps = view.root!.queryAll((node) => node.props.keyboardShouldPersistTaps === 'handled');
    expect(persistTaps.length).toBeGreaterThan(0);
  });
});
