import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub } from './helpers/configStub';
import SearchBar from '../../src/components/SearchBar';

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

describe('SearchBar', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders a text input with placeholder and value', async () => {
    const view = await render(
      <SearchBar placeholder="Search transactions" value="grocer" onChangeText={() => {}} />,
    );

    const input = view.getByPlaceholderText('Search transactions');
    expect(input.props.value).toBe('grocer');
    expect(input.props.accessibilityLabel).toBe('Search transactions');
  });

  it('renders the search icon and the inline clear only when there is text', async () => {
    const filled = await render(
      <SearchBar placeholder="Search" value="coffee" onChangeText={() => {}} />,
    );

    const icons = filled.root!.queryAll((i) => i.type === 'RCTText').map((i) => i.children[0]);
    expect(icons).toContain('search-outline');
    expect(icons).toContain('close-circle');
    expect(filled.getByLabelText('Clear search')).toBeTruthy();

    const empty = await render(
      <SearchBar placeholder="Search" value="" onChangeText={() => {}} />,
    );
    expect(empty.getByText('search-outline')).toBeTruthy();
    expect(empty.queryByText('close-circle')).toBeNull();
    expect(empty.queryByLabelText('Clear search')).toBeNull();
  });

  it('applies themed colors to the container', async () => {
    const view = await render(
      <SearchBar placeholder="Search" value="" onChangeText={() => {}} />,
    );

    const style = flattenStyle(view.root!.props.style);
    expect(style.backgroundColor).toBe('#1E293B');
    expect(style.borderColor).toBe('#334155');
  });

  it('styles the input text with the configured color and scaled font size', async () => {
    const view = await render(
      <SearchBar placeholder="Search" value="" onChangeText={() => {}} />,
    );

    const input = view.getByPlaceholderText('Search');
    const style = flattenStyle(input.props.style);
    expect(style.color).toBe('#E2E8F0');
    expect(style.fontSize).toBe(15);
    expect(input.props.placeholderTextColor).toBe('#94A3B8');
  });

  it('reports text changes through onChangeText', async () => {
    const onChangeText = vi.fn();
    const view = await render(
      <SearchBar placeholder="Search" value="" onChangeText={onChangeText} />,
    );

    const input = view.getByPlaceholderText('Search');
    await fireEvent.changeText(input, 'coffee');
    expect(onChangeText).toHaveBeenCalledWith('coffee');
  });

  it('clears the text through onChangeText when the inline clear is pressed', async () => {
    const onChangeText = vi.fn();
    const view = await render(
      <SearchBar placeholder="Search" value="coffee" onChangeText={onChangeText} />,
    );

    await fireEvent.press(view.getByText('close-circle'));
    expect(onChangeText).toHaveBeenCalledWith('');
  });

  it('is focused on mount when autoFocus is set', async () => {
    const view = await render(
      <SearchBar placeholder="Search" value="" onChangeText={() => {}} autoFocus />,
    );

    expect(view.getByPlaceholderText('Search').props.autoFocus).toBe(true);
  });
});
