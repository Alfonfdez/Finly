export const BADGE_SHAPES = {
  circle: 'circle',
  rounded: 'rounded',
} as const;

export type BadgeShape = (typeof BADGE_SHAPES)[keyof typeof BADGE_SHAPES];

export const CONFIG_ICON_SHAPES = {
  square: 'square',
  circle: 'circle',
} as const;

export type ConfigIconShape = (typeof CONFIG_ICON_SHAPES)[keyof typeof CONFIG_ICON_SHAPES];

export const CHART_TYPES = {
  donut: 'donut',
  bar: 'bar',
} as const;

export const FOOTER_LAYOUTS = {
  row: 'row',
  single: 'single',
  stacked: 'stacked',
  compact: 'compact',
} as const;

export type FooterLayout = (typeof FOOTER_LAYOUTS)[keyof typeof FOOTER_LAYOUTS];
