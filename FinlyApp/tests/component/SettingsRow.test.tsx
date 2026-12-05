import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import SettingsRow from '../../src/components/settings/SettingsRow';
import { resetStub } from './helpers/configStub';

describe('SettingsRow', () => {
  beforeEach(() => {
    resetStub();
  });

  it('names the row with its label, without the decorative icons', async () => {
    const view = await render(<SettingsRow label="Appearance" icon="color-palette-outline" onPress={() => {}} />);

    expect(view.getByRole('button').props.accessibilityLabel).toBe('Appearance');
  });

  it('includes the description in the accessible name', async () => {
    const view = await render(
      <SettingsRow label="Appearance" description="Theme and text size" onPress={() => {}} />,
    );

    expect(view.getByRole('button').props.accessibilityLabel).toBe('Appearance. Theme and text size');
  });

  it('fires onPress', async () => {
    const onPress = vi.fn();
    const view = await render(<SettingsRow label="Data" onPress={onPress} />);

    await fireEvent.press(view.getByText('Data'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
