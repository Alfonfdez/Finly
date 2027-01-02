import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SelectSearchHeader from '../../src/components/SelectSearchHeader';
import { resetStub } from './helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseSelect(overrides: Partial<Parameters<typeof SelectSearchHeader>[0]['select']> = {}) {
  return {
    selectMode: false,
    searchActive: false,
    toggleSelectMode: vi.fn(),
    toggleSearch: vi.fn(),
    ...overrides,
  };
}

describe('SelectSearchHeader', () => {
  beforeEach(() => resetStub());

  it('renders the inactive search action and forwards toggleSearch', async () => {
    const user = userEvent.setup();
    const select = baseSelect();
    const view = await render(<SelectSearchHeader select={select} />);

    const search = view.getByLabelText(en.a11y_search);
    const icon = within(search).getByText(ICONS.search);
    expect(search.props.accessibilityRole).toBe('button');
    expect(icon.props.color).toBe(darkColors.text);
    await user.press(search);
    expect(select.toggleSearch).toHaveBeenCalledTimes(1);
  });

  it('shows the outline close icon in text color while search is active', async () => {
    const user = userEvent.setup();
    const select = baseSelect({ searchActive: true });
    const view = await render(<SelectSearchHeader select={select} />);

    const close = view.getByLabelText(en.a11y_close_search);
    const icon = within(close).getByText(ICONS.closeOutline);
    expect(view.queryByLabelText(en.a11y_search)).toBeNull();
    expect(icon.props.color).toBe(darkColors.text);
    await user.press(close);
    expect(select.toggleSearch).toHaveBeenCalledTimes(1);
  });

  it('shows the select close icon in primary color while select mode is active', async () => {
    const user = userEvent.setup();
    const select = baseSelect({ selectMode: true });
    const view = await render(<SelectSearchHeader select={select} />);

    const exit = view.getByLabelText(en.a11y_exit_select_mode);
    const icon = within(exit).getByText(ICONS.closeOutline);
    expect(icon.props.color).toBe(darkColors.primary);
    await user.press(exit);
    expect(select.toggleSelectMode).toHaveBeenCalledTimes(1);
  });
});
