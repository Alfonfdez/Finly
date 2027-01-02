import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import HeaderSearchButton from '../../src/components/HeaderSearchButton';
import { resetStub } from './helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

describe('HeaderSearchButton', () => {
  beforeEach(() => resetStub());

  it('shows the search icon and label while inactive', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const view = await render(<HeaderSearchButton active={false} onPress={onPress} />);

    const button = view.getByLabelText(en.a11y_search);
    const icon = within(button).getByText(ICONS.search);
    expect(icon.props.color).toBe(darkColors.text);
    await user.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the outline close icon in text color while active', async () => {
    const onPress = vi.fn();
    const view = await render(<HeaderSearchButton active onPress={onPress} />);

    const button = view.getByLabelText(en.a11y_close_search);
    const icon = within(button).getByText(ICONS.closeOutline);
    expect(view.queryByLabelText(en.a11y_search)).toBeNull();
    expect(icon.props.color).toBe(darkColors.text);
  });
});
