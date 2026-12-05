import { describe, expect, it } from 'vitest';
import { MODAL_SIZING, modalBoxHeight } from '../../src/components/componentStyles';

describe('modalBoxHeight', () => {
  it('uses the shared 70% of the window by default', () => {
    expect(MODAL_SIZING.maxHeightPercent).toBe(70);
    expect(modalBoxHeight(800)).toBe(560);
  });

  it('rounds to the nearest pixel', () => {
    expect(modalBoxHeight(801)).toBe(561);
    expect(modalBoxHeight(799)).toBe(559);
  });

  it('accepts a custom percentage and a zero-height window', () => {
    expect(modalBoxHeight(800, 50)).toBe(400);
    expect(modalBoxHeight(0)).toBe(0);
  });
});
