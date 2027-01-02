import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react-native';
import { useSelectableScreen } from '../../src/hooks/useSelectableScreen';
import { resetStub, setConfig } from '../component/helpers/configStub';

const mockSetOptions = vi.fn();
const headerRight = vi.fn(() => null);
// Stable identity: the hook re-registers when the navigation object changes.
const navigation = { setOptions: mockSetOptions };

interface Props {
  showHeader: boolean;
  selectMode: boolean;
  searchActive: boolean;
}

function useHook({ showHeader, selectMode, searchActive }: Props) {
  useSelectableScreen({
    navigation,
    showHeader,
    selectMode,
    searchActive,
    headerRight,
  });
}

const DEFAULT_PROPS: Props = { showHeader: true, selectMode: false, searchActive: false };

describe('useSelectableScreen', () => {
  beforeEach(() => {
    mockSetOptions.mockClear();
    headerRight.mockClear();
    resetStub();
  });

  afterEach(() => {
    cleanup();
  });

  it('registers no header right when showHeader is false', async () => {
    await renderHook(useHook, { initialProps: { ...DEFAULT_PROPS, showHeader: false } });
    expect(mockSetOptions).toHaveBeenCalledWith({ headerRight: null });
  });

  it('registers the header right renderer when showHeader is true', async () => {
    await renderHook(useHook, { initialProps: DEFAULT_PROPS });
    expect(mockSetOptions).toHaveBeenCalledWith(
      expect.objectContaining({ headerRight: expect.any(Function) }),
    );

    const opts = mockSetOptions.mock.calls[0][0] as { headerRight: () => unknown };
    expect(opts.headerRight()).toBeNull();
    expect(headerRight).toHaveBeenCalled();
  });

  it('re-registers the header when select mode toggles', async () => {
    const { rerender } = await renderHook(useHook, { initialProps: DEFAULT_PROPS });
    expect(mockSetOptions).toHaveBeenCalledTimes(1);

    await act(async () => {
      rerender({ showHeader: true, selectMode: true, searchActive: false });
    });
    expect(mockSetOptions).toHaveBeenCalledTimes(2);
  });

  it('re-registers the header when search toggles', async () => {
    const { rerender } = await renderHook(useHook, { initialProps: DEFAULT_PROPS });
    expect(mockSetOptions).toHaveBeenCalledTimes(1);

    await act(async () => {
      rerender({ showHeader: true, selectMode: false, searchActive: true });
    });
    expect(mockSetOptions).toHaveBeenCalledTimes(2);
  });

  it('re-registers the header when the language changes at runtime', async () => {
    await renderHook(useHook, { initialProps: DEFAULT_PROPS });
    expect(mockSetOptions).toHaveBeenCalledTimes(1);

    setConfig({ language: 'es' });

    expect(mockSetOptions).toHaveBeenCalledTimes(2);
  });

  it('clears the header right when showHeader flips to false', async () => {
    const { rerender } = await renderHook(useHook, { initialProps: DEFAULT_PROPS });
    expect(mockSetOptions).toHaveBeenCalledTimes(1);

    await act(async () => {
      rerender({ showHeader: false, selectMode: false, searchActive: false });
    });
    expect(mockSetOptions).toHaveBeenCalledTimes(2);
    expect(mockSetOptions).toHaveBeenLastCalledWith({ headerRight: null });
  });
});
