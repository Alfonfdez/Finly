import { describe, it, expect, beforeEach } from 'vitest';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import SelectionChip from '../../src/components/SelectionChip';
import { SELECTION_CHIP_RADIUS, SELECTION_CHIP_SIZE } from '../../src/components/componentStyles';
import { resetStub } from './helpers/configStub';

function flattenStyle(style: unknown): Record<string, unknown> {
  const flat = StyleSheet.flatten(style as never) as Record<string, unknown> | undefined;
  return flat ?? {};
}

describe('SelectionChip', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the unchecked glyph on the standard chip surface', async () => {
    const view = await render(<SelectionChip selected={false} />);
    const glyph = view.getByText('checkbox-outline');
    const chip = flattenStyle(glyph.parent?.props.style);

    expect(chip.width).toBe(SELECTION_CHIP_SIZE);
    expect(chip.height).toBe(SELECTION_CHIP_SIZE);
    expect(chip.borderRadius).toBe(SELECTION_CHIP_RADIUS);
    expect(chip.backgroundColor).toBe('#0F172A');
    expect(chip.borderColor).toBe('#334155');
    expect(chip.pointerEvents).toBe('none');
  });

  it('shows the filled primary checkbox when selected', async () => {
    const view = await render(<SelectionChip selected />);
    const glyph = view.getByText('checkbox');
    expect(glyph.props.color).toBe('#22D3EE');
  });

  it('supports custom chip and glyph sizes', async () => {
    const view = await render(<SelectionChip selected={false} size={36} glyphSize={18} />);
    const glyph = view.getByText('checkbox-outline');
    expect(glyph.props.size).toBe(18);
    const chip = flattenStyle(glyph.parent?.props.style);
    expect(chip.width).toBe(36);
    expect(chip.height).toBe(36);
  });
});
