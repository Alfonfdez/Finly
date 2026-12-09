import type { AccessibilityState } from 'react-native';
import { isWeb } from './platform';

/** The ARIA aliases React Native Web forwards to the DOM for `accessibilityState`. */
export interface AriaStateProps {
  'aria-selected'?: boolean;
  'aria-checked'?: boolean | 'mixed';
  'aria-disabled'?: boolean;
  'aria-busy'?: boolean;
  'aria-expanded'?: boolean;
}

/**
 * Mirror an `accessibilityState` object onto its `aria-*` aliases.
 *
 * React Native Web only forwards explicit `aria-*` props (its DOM props mapper
 * ignores `accessibilityState`), while React Native maps `aria-*` back onto the
 * native accessibility state. Passing both keeps the same announcement on both
 * platforms; `accessibilityState` also keeps the existing RNTL role queries and
 * older native behaviour working.
 */
export function ariaStateFrom(state?: AccessibilityState): AriaStateProps {
  const aria: AriaStateProps = {};
  if (!state) return aria;
  if (state.selected !== undefined) aria['aria-selected'] = state.selected;
  if (state.checked !== undefined) aria['aria-checked'] = state.checked;
  if (state.disabled !== undefined) aria['aria-disabled'] = state.disabled;
  if (state.busy !== undefined) aria['aria-busy'] = state.busy;
  if (state.expanded !== undefined) aria['aria-expanded'] = state.expanded;
  return aria;
}

export interface AriaPressedProps {
  'aria-pressed'?: boolean;
}

/**
 * `aria-pressed` for selectable controls rendered with `accessibilityRole="button"`
 * (segmented options, chips, grid tiles): `aria-selected` is not valid on a button.
 * React Native's `View` does not process `aria-pressed` on native (it would reach the
 * native view as an unknown prop), and native already gets `accessibilityState.selected`,
 * so the alias is only emitted on web.
 */
export function ariaPressed(pressed?: boolean): AriaPressedProps {
  if (pressed === undefined || !isWeb) return {};
  return { 'aria-pressed': pressed };
}
