import { describe, it, expect } from 'vitest';
import { StyleSheet, Text } from 'react-native';
import { render } from '@testing-library/react-native';
import ListItemRow from '../../src/components/ListItemRow';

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

describe('ListItemRow', () => {
  it('clamps the title and subtitle to one line by default', async () => {
    const view = await render(<ListItemRow title="Title" subtitle="Subtitle" />);

    expect(view.getByText('Title').props.numberOfLines).toBe(1);
    expect(view.getByText('Subtitle').props.numberOfLines).toBe(1);
  });

  it('renders the meta slot between the title and subtitle', async () => {
    const view = await render(
      <ListItemRow title="Title" meta={<Text>Meta</Text>} subtitle="Subtitle" />,
    );
    const json = JSON.stringify(view.toJSON());
    expect(json.indexOf('Title')).toBeLessThan(json.indexOf('Meta'));
    expect(json.indexOf('Meta')).toBeLessThan(json.indexOf('Subtitle'));
  });

  it('exposes a pressable row as a button and a static row as plain content', async () => {
    const pressable = await render(
      <ListItemRow title="Title" onPress={() => {}} accessibilityState={{ selected: true }} />,
    );
    expect(pressable.getByRole('button').props.accessibilityState).toEqual({ selected: true });

    const staticView = await render(<ListItemRow title="Title" />);
    expect(staticView.queryByRole('button')).toBeNull();
  });

  it('supports checkbox rows with checked state', async () => {
    const view = await render(
      <ListItemRow
        title="Title"
        onPress={() => {}}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: true }}
      />,
    );
    const row = view.getByRole('checkbox');
    expect(row.props.accessibilityState).toMatchObject({ checked: true });
  });

  it('forwards custom title and subtitle line limits', async () => {
    const view = await render(
      <ListItemRow title="Title" titleLines={2} subtitle="Subtitle" subtitleLines={3} />,
    );

    expect(view.getByText('Title').props.numberOfLines).toBe(2);
    expect(view.getByText('Subtitle').props.numberOfLines).toBe(3);
  });

  it('caps the right slot so a long value cannot squeeze the text column', async () => {
    const view = await render(
      <ListItemRow title="Title" subtitle="Subtitle" right={<Text>-11.009.000.014.473,95 €</Text>} />,
    );

    const right = findStyle(view.toJSON(), 'maxWidth');
    expect(right?.maxWidth).toBe('48%');
    expect(right?.flexShrink).toBe(0);
  });
});
