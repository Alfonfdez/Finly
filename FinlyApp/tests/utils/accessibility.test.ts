import { describe, expect, it, vi } from 'vitest';
import { ariaPressed, ariaStateFrom } from '../../src/utils/accessibility';

// The pressed alias is a web-only prop (native uses accessibilityState.selected).
vi.mock('../../src/utils/platform', () => ({
  isWeb: true,
  isNative: false,
  isAndroid: false,
  isAndroidPlatform: () => false,
}));

describe('ariaStateFrom', () => {
  it('mirrors every accessibility state onto its aria alias', () => {
    expect(ariaStateFrom({
      selected: true,
      checked: 'mixed',
      disabled: true,
      busy: true,
      expanded: false,
    })).toEqual({
      'aria-selected': true,
      'aria-checked': 'mixed',
      'aria-disabled': true,
      'aria-busy': true,
      'aria-expanded': false,
    });
  });

  it('only emits the keys that are defined', () => {
    expect(ariaStateFrom({ selected: false })).toEqual({ 'aria-selected': false });
    expect(ariaStateFrom({ disabled: false })).toEqual({ 'aria-disabled': false });
    expect(ariaStateFrom(undefined)).toEqual({});
    expect(ariaStateFrom({})).toEqual({});
  });
});

describe('ariaPressed on web', () => {
  it('exposes the pressed state of a selectable button', () => {
    expect(ariaPressed(true)).toEqual({ 'aria-pressed': true });
    expect(ariaPressed(false)).toEqual({ 'aria-pressed': false });
  });

  it('emits nothing when the control is not selectable', () => {
    expect(ariaPressed(undefined)).toEqual({});
  });
});
