import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StyleSheet, type ViewStyle } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub, setConfig } from './helpers/configStub';
import CalendarNavRow from '../../src/components/calendars/CalendarNavRow';
import { MIN_TOUCH_TARGET } from '../../src/components/componentStyles';
import { setLanguage } from '../../src/i18n';

const GAP = 8;

async function renderRow(showJump: boolean) {
  const onPrev = vi.fn();
  const onNext = vi.fn();
  const onJumpToCurrent = vi.fn();
  const view = await render(
    <CalendarNavRow
      title="December 2026"
      titleSize={18}
      color="#000000"
      onPrev={onPrev}
      onNext={onNext}
      onJumpToCurrent={onJumpToCurrent}
      showJump={showJump}
    />,
  );
  return { view, onPrev, onNext, onJumpToCurrent };
}

/** Visual layout width: the touch box plus the negative margins that keep the slot geometry. */
function layoutWidth(style: ViewStyle): number {
  return (style.width as number) + 2 * (style.marginHorizontal as number);
}

describe('CalendarNavRow touch targets', () => {
  beforeEach(() => {
    resetStub();
    setLanguage('en');
    setConfig({ language: 'en' });
  });

  it('gives every arrow a full 44dp box without widening the side slots', async () => {
    const { view } = await renderRow(true);

    const prev = view.getByLabelText('Previous month');
    const next = view.getByLabelText('Next month');
    const jump = view.getByLabelText('Go to the current period');
    const prevStyle = StyleSheet.flatten(prev.props.style);
    const nextStyle = StyleSheet.flatten(next.props.style);
    const jumpStyle = StyleSheet.flatten(jump.props.style);
    const leftSlot = StyleSheet.flatten(prev.parent?.props.style);
    const rightSlot = StyleSheet.flatten(jump.parent?.props.style);

    // Web ignores hitSlop, so the box itself is the target on every platform.
    expect(prevStyle.width).toBe(MIN_TOUCH_TARGET);
    expect(nextStyle.width).toBe(MIN_TOUCH_TARGET);
    expect(jumpStyle.width).toBe(MIN_TOUCH_TARGET);

    // The negative margins keep the original visual widths and slot fit.
    expect(layoutWidth(prevStyle)).toBe(30);
    expect(layoutWidth(nextStyle)).toBe(30);
    expect(layoutWidth(jumpStyle)).toBe(28);
    expect(leftSlot.width).toBe(rightSlot.width);
    expect(layoutWidth(jumpStyle) + GAP + layoutWidth(nextStyle)).toBeLessThanOrEqual(rightSlot.width as number);
  });

  it('keeps the plain row (no jump) a full 44dp next to the title', async () => {
    const { view } = await renderRow(false);

    expect(view.queryByLabelText('Go to the current period')).toBeNull();
    expect(StyleSheet.flatten(view.getByLabelText('Next month').props.style).width).toBe(MIN_TOUCH_TARGET);
  });

  it('still steps prev and next from the enlarged boxes', async () => {
    const { view, onPrev, onNext } = await renderRow(false);

    await fireEvent.press(view.getByLabelText('Previous month'));
    await fireEvent.press(view.getByLabelText('Next month'));

    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
