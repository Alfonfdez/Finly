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

export const PHOTO_BACKUP_TONES = {
  primary: 'primary',
  warning: 'warning',
  danger: 'danger',
} as const;

export type PhotoBackupTone = (typeof PHOTO_BACKUP_TONES)[keyof typeof PHOTO_BACKUP_TONES];

export const PHOTO_CONFIRM = {
  delete: 'delete',
  missing: 'missing',
} as const;

export type PhotoConfirm = (typeof PHOTO_CONFIRM)[keyof typeof PHOTO_CONFIRM];

export const PHOTO_DELETE_TARGET_KINDS = {
  refs: 'refs',
  uris: 'uris',
  empty: 'empty',
} as const;

export type PhotoDeleteTargetKind = (typeof PHOTO_DELETE_TARGET_KINDS)[keyof typeof PHOTO_DELETE_TARGET_KINDS];
