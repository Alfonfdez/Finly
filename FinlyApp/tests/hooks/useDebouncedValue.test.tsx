import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useDebouncedValue } from '../../src/hooks/useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with the initial value', async () => {
    const { result } = await renderHook(() => useDebouncedValue('a', 300));

    expect(result.current).toBe('a');
  });

  it('applies a change only after the delay', async () => {
    const { result, rerender } = await renderHook(
      (props: { value: string }) => useDebouncedValue(props.value, 300),
      { initialProps: { value: 'a' } },
    );

    await act(async () => { rerender({ value: 'ab' }); });
    expect(result.current).toBe('a');

    await act(async () => { vi.advanceTimersByTime(299); });
    expect(result.current).toBe('a');

    await act(async () => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe('ab');
  });

  it('applies immediate values without waiting', async () => {
    const { result, rerender } = await renderHook(
      (props: { value: string }) => useDebouncedValue(props.value, 300, value => value === ''),
      { initialProps: { value: 'a' } },
    );

    await act(async () => { rerender({ value: '' }); });
    expect(result.current).toBe('');
  });

  it('skips the timer for a non-positive delay', async () => {
    const { result, rerender } = await renderHook(
      (props: { value: string }) => useDebouncedValue(props.value, 0),
      { initialProps: { value: 'a' } },
    );

    await act(async () => { rerender({ value: 'b' }); });
    expect(result.current).toBe('b');
  });
});
