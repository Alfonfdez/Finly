import { describe, expect, it, beforeEach } from 'vitest';
import { render } from '@testing-library/react-native';
import ScreenLoading from '../../src/components/ScreenLoading';
import { resetStub } from './helpers/configStub';

describe('ScreenLoading', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders a centered large spinner with the optional testID', async () => {
    const view = await render(<ScreenLoading testID="screen-loading-test" />);
    const spinner = view.getByTestId('screen-loading-test');
    expect(spinner.props.size).toBe('large');
    expect(spinner.props.color).toBe('#22D3EE');
  });
});
