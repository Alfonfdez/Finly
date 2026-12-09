/**
 * The app's text scale.
 *
 * Values match the sizes used before the token pass, so adopting them changes no
 * pixels. The scale is intentionally left as-is: folding neighbouring steps
 * (`compact` into `small`/`body`, `navTitle` into `title`/`heading`) is a design
 * task, separate from this refactor.
 *
 * Every UI text size goes through `useFontSize()`: `fs(FONT_SIZES.body)`.
 */
export const FONT_SIZES = {
  micro: 9,
  tiny: 11,
  small: 12,
  compact: 13,
  body: 14,
  label: 15,
  title: 16,
  navTitle: 17,
  heading: 18,
  button: 20,
  balance: 22,
  amount: 24,
  display: 28,
  hero: 34,
} as const;
