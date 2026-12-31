import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub } from './helpers/configStub';
import ModalFooter from '../../src/components/ModalFooter';
import { FOOTER_LAYOUTS } from '../../src/constants/types';
import {
  COMPACT_FOOTER_BUTTON_WIDTH,
  COMPACT_FOOTER_BUTTON_MAX_WIDTH,
  BORDER_WIDTH,
} from '../../src/components/componentStyles';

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

describe('ModalFooter compact layout', () => {
  beforeEach(() => {
    resetStub();
  });

  it('sizes both buttons equally and keeps their actions', async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    const view = await render(
      <ModalFooter
        layout={FOOTER_LAYOUTS.compact}
        cancelLabel="Cancel"
        confirmLabel="Hinzufügen"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    const cancel = view.getByRole('button', { name: 'Cancel' });
    const confirm = view.getByRole('button', { name: 'Hinzufügen' });
    const cancelStyle = StyleSheet.flatten(cancel.props.style);
    const confirmStyle = StyleSheet.flatten(confirm.props.style);

    for (const style of [cancelStyle, confirmStyle]) {
      expect(style.flexGrow).toBe(0);
      expect(style.flexShrink).toBe(1);
      expect(style.flexBasis).toBe(COMPACT_FOOTER_BUTTON_WIDTH);
      expect(style.maxWidth).toBe(COMPACT_FOOTER_BUTTON_MAX_WIDTH);
      expect(style.paddingVertical).toBe(12);
    }

    await fireEvent.press(cancel);
    await fireEvent.press(confirm);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe('ModalFooter layouts and states', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the row layout with cancel and confirm callbacks and disabled confirm', async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    const view = await render(
      <ModalFooter
        cancelLabel="Cancel"
        confirmLabel="Save"
        onCancel={onCancel}
        onConfirm={onConfirm}
        confirmDisabled
      />,
    );

    const confirm = view.getByRole('button', { name: 'Save' });
    expect(StyleSheet.flatten(confirm.props.style).flex).toBe(1);
    await fireEvent.press(confirm);
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.press(view.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders the single layout with only the confirm button', async () => {
    const onConfirm = vi.fn();
    const view = await render(
      <ModalFooter
        layout={FOOTER_LAYOUTS.single}
        confirmLabel="OK"
        onConfirm={onConfirm}
      />,
    );

    expect(view.queryByRole('button', { name: 'Cancel' })).toBeNull();
    await fireEvent.press(view.getByRole('button', { name: 'OK' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders the stacked layout with move, confirm and cancel actions', async () => {
    const onMove = vi.fn();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const view = await render(
      <ModalFooter
        layout={FOOTER_LAYOUTS.stacked}
        moveLabel="Move first"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onMove={onMove}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    await fireEvent.press(view.getByRole('button', { name: 'Move first' }));
    await fireEvent.press(view.getByRole('button', { name: 'Delete' }));
    await fireEvent.press(view.getByRole('button', { name: 'Cancel' }));
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('blocks confirm and cancel while loading or disabled', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const view = await render(
      <ModalFooter
        cancelLabel="Cancel"
        confirmLabel="Working"
        onCancel={onCancel}
        onConfirm={onConfirm}
        confirmLoading
        cancelDisabled
      />,
    );

    const confirm = view.getByRole('button', { name: 'Working' });
    const cancel = view.getByRole('button', { name: 'Cancel' });
    expect(confirm.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    expect(cancel.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(confirm);
    await fireEvent.press(cancel);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('applies borderTop and containerStyle to the footer container', async () => {
    const view = await render(
      <ModalFooter
        cancelLabel="Cancel"
        confirmLabel="Save"
        onCancel={() => {}}
        onConfirm={() => {}}
        borderTop
        containerStyle={{ marginTop: 7 }}
      />,
    );

    const style = findStyle(view.toJSON(), 'borderTopWidth');
    expect(style?.borderTopWidth).toBe(BORDER_WIDTH.hairline);
    expect(style?.marginTop).toBe(7);
    expect(style?.paddingHorizontal).toBe(0);
  });
});
