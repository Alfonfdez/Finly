import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Keyboard } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub, setConfig } from './helpers/configStub';
import OptionPickerModal from '../../src/components/OptionPickerModal';
import { t } from '../../src/i18n';

type Value = 'alpha' | 'beta' | 'gamma' | `v${number}`;

const options: { label: string; value: Value }[] = [
  { label: 'Alpha', value: 'alpha' },
  { label: 'Beta', value: 'beta' },
  { label: 'Gamma', value: 'gamma' },
];

async function renderPicker(overrides: Partial<{
  visible: boolean;
  selected: Value;
  options: { label: string; value: Value }[];
  searchable: boolean;
}> = {}) {
  const onSelect = vi.fn();
  const onClose = vi.fn();
  const view = await render(
    <OptionPickerModal<Value>
      visible
      title="Pick one"
      options={options}
      selected="alpha"
      onSelect={onSelect}
      onClose={onClose}
      {...overrides}
    />,
  );
  return { view, onSelect, onClose };
}

describe('OptionPickerModal', () => {
  beforeEach(() => {
    resetStub();
    setConfig({ language: 'en' });
  });

  it('renders the title, every option and the current selection', async () => {
    const { view } = await renderPicker();

    expect(view.getByText('Pick one', { exact: false })).toBeTruthy();
    expect(view.getByText('Alpha')).toBeTruthy();
    expect(view.getByText('Beta')).toBeTruthy();
    expect(view.getByText('Gamma')).toBeTruthy();
  });

  it('disables Select while the current selection is unchanged', async () => {
    const { view, onSelect, onClose } = await renderPicker();

    const confirm = view.getByRole('button', { name: t().transactions_confirm });
    expect(confirm.props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(confirm);

    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('confirms a newly tapped option', async () => {
    const { view, onSelect, onClose } = await renderPicker();

    await fireEvent.press(view.getByText('Beta'));
    const confirm = view.getByRole('button', { name: t().transactions_confirm });
    expect(confirm.props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(confirm);

    expect(onSelect).toHaveBeenCalledWith('beta');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('disables Select again when the original option is tapped back', async () => {
    const { view, onSelect } = await renderPicker();

    await fireEvent.press(view.getByText('Beta'));
    expect(view.getByRole('button', { name: t().transactions_confirm }).props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(view.getByText('Alpha'));
    expect(view.getByRole('button', { name: t().transactions_confirm }).props.accessibilityState.disabled).toBe(true);

    await fireEvent.press(view.getByRole('button', { name: t().transactions_confirm }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('disables Select when the drafted option is hidden by the search filter', async () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      label: `Option ${index + 1}`,
      value: `v${index + 1}` as Value,
    }));
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const view = await render(
      <OptionPickerModal<Value>
        visible
        title="Many"
        options={many}
        selected={'v1' as Value}
        onSelect={onSelect}
        onClose={onClose}
      />,
    );

    await fireEvent.press(view.getByText('Option 2'));
    expect(view.getByRole('button', { name: t().transactions_confirm }).props.accessibilityState.disabled).toBe(false);
    await fireEvent.changeText(view.getByPlaceholderText(t().settings_picker_search), 'Option 1');
    expect(view.getByRole('button', { name: t().transactions_confirm }).props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(view.getByRole('button', { name: t().transactions_confirm }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('selects an option on the first tap while searching and keeps search focused', async () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      label: `Option ${index + 1}`,
      value: `v${index + 1}` as Value,
    }));
    const view = await render(
      <OptionPickerModal<Value>
        visible
        title="Many"
        options={many}
        selected={'v1' as Value}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    const dismiss = vi.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});

    const persistTaps = view.root!.queryAll((node) => node.props.keyboardShouldPersistTaps === 'handled');
    expect(persistTaps.length).toBeGreaterThan(0);

    const input = view.getByPlaceholderText(t().settings_picker_search);
    await fireEvent.changeText(input, 'Option 2');
    await fireEvent.press(view.getByText('Option 2'));

    expect(dismiss).not.toHaveBeenCalled();
    expect(input.props.value).toBe('Option 2');
    expect(view.getByRole('button', { name: t().transactions_confirm }).props.accessibilityState.disabled).toBe(false);
    dismiss.mockRestore();
  });

  it('confirms the tapped value even when two options share a label', async () => {
    const { view, onSelect } = await renderPicker({
      options: [
        { label: 'Same', value: 'alpha' },
        { label: 'Same', value: 'beta' },
      ],
      selected: 'alpha',
    });

    await fireEvent.press(view.getAllByText('Same')[1]);
    await fireEvent.press(view.getByText(t().transactions_confirm));

    expect(onSelect).toHaveBeenCalledWith('beta');
  });

  it('cancels without selecting', async () => {
    const { view, onSelect, onClose } = await renderPicker();

    await fireEvent.press(view.getByText('Gamma'));
    await fireEvent.press(view.getByText(t().cancel));

    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('offers a search bar when there are many options and filters them', async () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      label: `Option ${index + 1}`,
      value: `v${index + 1}` as Value,
    }));
    const view = await render(
      <OptionPickerModal<Value>
        visible
        title="Many"
        options={many}
        selected={'v1' as Value}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    expect(view.getByPlaceholderText(t().settings_picker_search)).toBeTruthy();

    await fireEvent.changeText(view.getByPlaceholderText(t().settings_picker_search), 'Option 12');
    expect(view.getByText('Option 12')).toBeTruthy();
    expect(view.queryByText('Option 11')).toBeNull();

    await fireEvent.changeText(view.getByPlaceholderText(t().settings_picker_search), 'nothing');
    expect(view.getByText(t().settings_picker_no_results)).toBeTruthy();
  });

  it('uses the compact search field and clearing text keeps the modal open', async () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      label: `Option ${index + 1}`,
      value: `v${index + 1}` as Value,
    }));
    const onClose = vi.fn();
    const view = await render(
      <OptionPickerModal<Value>
        visible
        title="Many"
        options={many}
        selected={'v1' as Value}
        onSelect={vi.fn()}
        onClose={onClose}
      />,
    );
    const input = view.getByPlaceholderText(t().settings_picker_search);
    expect(input.props.autoFocus).toBeUndefined();

    await fireEvent.changeText(input, 'Option 12');
    expect(view.getByText('Option 12')).toBeTruthy();
    await fireEvent.press(view.getByLabelText(t().a11y_clear_search));

    expect(input.props.value).toBe('');
    expect(view.getByText('Option 1')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('finds an accented label without the accent', async () => {
    const options = Array.from({ length: 12 }, (_, index) => ({
      label: index === 0 ? 'Café' : `Option ${index + 1}`,
      value: `v${index + 1}` as Value,
    }));
    const view = await render(
      <OptionPickerModal<Value>
        visible
        title="Many"
        options={options}
        selected={'v1' as Value}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    await fireEvent.changeText(view.getByPlaceholderText(t().settings_picker_search), 'cafe');
    expect(view.getByText('Café')).toBeTruthy();
    expect(view.queryByText('Option 2')).toBeNull();
  });

  it('has no search bar for a short, non-searchable list', async () => {
    const { view } = await renderPicker({ searchable: false });

    expect(view.queryByPlaceholderText(t().settings_picker_search)).toBeNull();
  });
});
