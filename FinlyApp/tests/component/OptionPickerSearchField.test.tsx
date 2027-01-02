import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react-native';
import OptionPickerSearchField from '../../src/components/settings/OptionPickerSearchField';
import { resetStub } from './helpers/configStub';
import { t } from '../../src/i18n';

function flattenStyle(style: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === 'object') {
      Object.assign(out, value);
    }
  };
  walk(style);
  return out;
}

function baseProps(overrides: Partial<Parameters<typeof OptionPickerSearchField>[0]> = {}) {
  return {
    value: '',
    onChangeText: vi.fn(),
    ...overrides,
  };
}

describe('OptionPickerSearchField', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the localized placeholder and accessibility label without autoFocus', async () => {
    const view = await render(<OptionPickerSearchField {...baseProps()} />);
    const input = view.getByLabelText(t().settings_picker_search);

    expect(input.props.placeholder).toBe(t().settings_picker_search);
    expect(input.props.autoCorrect).toBe(false);
    expect(input.props.autoFocus).toBeUndefined();
  });

  it('displays the current query and forwards typed text', async () => {
    const props = baseProps({ value: 'eur' });
    const view = await render(<OptionPickerSearchField {...props} />);
    const input = view.getByLabelText(t().settings_picker_search);

    expect(input.props.value).toBe('eur');
    fireEvent.changeText(input, 'euro');
    expect(props.onChangeText).toHaveBeenCalledWith('euro');
  });

  it('shows the clear button only with text and clears the query', async () => {
    const empty = await render(<OptionPickerSearchField {...baseProps()} />);
    expect(empty.queryByLabelText(t().a11y_clear_search)).toBeNull();

    const props = baseProps({ value: 'eur' });
    const view = await render(<OptionPickerSearchField {...props} />);
    const clear = view.getByLabelText(t().a11y_clear_search);
    const icon = within(clear).getByText('close-circle');
    const clearStyle = flattenStyle(clear.props.style);
    expect(icon.props.size).toBe(18);
    expect(clearStyle.width).toBe(18);
    expect(clearStyle.height).toBe(18);
    expect(clearStyle.minHeight).toBeUndefined();
    fireEvent.press(clear);
    expect(props.onChangeText).toHaveBeenCalledWith('');
  });

  it('renders the filled search icon and compact theme styles', async () => {
    const view = await render(<OptionPickerSearchField {...baseProps()} />);
    const input = view.getByLabelText(t().settings_picker_search);
    const icon = view.getByText('search');
    const inputStyle = flattenStyle(input.props.style);
    const container = flattenStyle(input.parent?.props.style);

    expect(icon.props.size).toBe(16);
    expect(icon.props.color).toBe('#94A3B8');
    expect(input.props.placeholderTextColor).toBe('#94A3B8');
    expect(inputStyle.flex).toBe(1);
    expect(inputStyle.padding).toBe(0);
    expect(inputStyle.color).toBe('#E2E8F0');
    expect(inputStyle.fontSize).toBe(15);
    expect(container.flexDirection).toBe('row');
    expect(container.alignItems).toBe('center');
    expect(container.gap).toBe(8);
    expect(container.borderWidth).toBe(1);
    expect(container.borderRadius).toBe(10);
    expect(container.paddingHorizontal).toBe(10);
    expect(container.paddingVertical).toBe(8);
    expect(container.marginBottom).toBe(8);
    expect(container.borderColor).toBe('#334155');
    expect(container.backgroundColor).toBe('#1E293B');
  });

  it('updates value and callback on rerender', async () => {
    const first = baseProps({ value: 'a', onChangeText: vi.fn() });
    const view = await render(<OptionPickerSearchField {...first} />);
    expect(view.getByLabelText(t().settings_picker_search).props.value).toBe('a');

    const secondChange = vi.fn();
    await view.rerender(<OptionPickerSearchField value="ab" onChangeText={secondChange} />);
    const input = view.getByLabelText(t().settings_picker_search);
    expect(input.props.value).toBe('ab');
    fireEvent.changeText(input, 'abc');
    expect(secondChange).toHaveBeenCalledWith('abc');
    expect(first.onChangeText).not.toHaveBeenCalled();
  });
});
