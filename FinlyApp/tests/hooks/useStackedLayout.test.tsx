import { describe, it, expect, afterEach, vi } from 'vitest';
import { Dimensions } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { useStackedLayout } from '../../src/hooks/useStackedLayout';
import { resetStub, setConfig } from '../component/helpers/configStub';

function mockFontScale(fontScale: number) {
  vi.spyOn(Dimensions, 'get').mockReturnValue({
    width: 375,
    height: 812,
    scale: 2,
    fontScale,
  } as ReturnType<typeof Dimensions.get>);
}

describe('useStackedLayout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    resetStub();
  });

  it('stays inline for medium text at normal OS scale', async () => {
    mockFontScale(1);
    setConfig({ textSize: 'medium' });
    const { result } = await renderHook(() => useStackedLayout());
    expect(result.current).toBe(false);
  });

  it('stacks when app large text combines with a large OS font scale', async () => {
    mockFontScale(1.4);
    setConfig({ textSize: 'large' });
    const { result } = await renderHook(() => useStackedLayout());
    expect(result.current).toBe(true);
  });

  it('stays inline below the stacked threshold', async () => {
    mockFontScale(1.3);
    setConfig({ textSize: 'large' });
    const { result } = await renderHook(() => useStackedLayout());
    expect(result.current).toBe(false);
  });
});
