import type { IconName } from './types';

/**
 * Semantic icon tokens for every UI role. The values are Ionicons glyph names
 * and must never change silently: the app renders exactly these glyphs.
 *
 * User-selectable catalogs (`ACCOUNT_ICONS`, `CATEGORY_ICONS`) and the database
 * seed keep their own glyph values; they are data, not UI roles.
 */
export const ICONS = {
  // Actions
  add: 'add',
  addCircle: 'add-circle-outline',
  arrowDown: 'arrow-down',
  arrowUp: 'arrow-up',
  check: 'checkmark',
  clearCircle: 'close-circle',
  close: 'close',
  closeOutline: 'close-outline',
  download: 'download-outline',
  edit: 'create-outline',
  eye: 'eye-outline',
  eyeOff: 'eye-off-outline',
  filter: 'funnel-outline',
  import: 'cloud-download-outline',
  refresh: 'refresh-outline',
  remove: 'remove',
  search: 'search-outline',
  searchFilled: 'search',
  share: 'share-outline',
  trash: 'trash-outline',
  // Navigation
  chevronBack: 'chevron-back-outline',
  chevronDown: 'chevron-down',
  chevronDownOutline: 'chevron-down-outline',
  chevronForward: 'chevron-forward',
  chevronForwardOutline: 'chevron-forward-outline',
  menu: 'menu-outline',
  // Screens & entities
  wallet: 'wallet-outline',
  cash: 'cash-outline',
  receipt: 'receipt-outline',
  tag: 'pricetag-outline',
  repeat: 'repeat-outline',
  comments: 'chatbubble-ellipses-outline',
  document: 'document-text-outline',
  transfer: 'swap-horizontal-outline',
  idCard: 'id-card-outline',
  // Selection & forms
  checkbox: 'checkbox',
  checkboxOutline: 'checkbox-outline',
  squareOutline: 'square-outline',
  ellipseOutline: 'ellipse-outline',
  text: 'text-outline',
  hint: 'bulb-outline',
  shapes: 'shapes-outline',
  // Settings
  appearance: 'color-palette-outline',
  regional: 'globe-outline',
  personalization: 'options-outline',
  data: 'server-outline',
  language: 'language-outline',
  themeDark: 'moon',
  themeLight: 'sunny',
  themeSystem: 'phone-portrait-outline',
  // Misc
  alert: 'alert-circle-outline',
  calculator: 'calculator-outline',
  calendar: 'calendar-outline',
  camera: 'camera-outline',
  gallery: 'images-outline',
  grid: 'grid-outline',
  home: 'home-outline',
  image: 'image-outline',
  info: 'information-circle-outline',
  offline: 'cloud-offline-outline',
  settings: 'settings-outline',
  time: 'time-outline',
  warning: 'warning-outline',
} as const satisfies Record<string, IconName>;

/**
 * Icon glyph sizes by role. Values are unchanged from the previous literals,
 * so adopting them changes no pixels.
 */
export const ICON_SIZES = {
  meta: 11, // dense row meta marks (date/time)
  mark: 12, // row date and check marks
  small: 13, // compact row marks
  inline: 14, // inline hints, chip marks, theme previews
  detail: 15, // detail-row label icons
  body: 16, // section headers, chevrons, common inline icons
  action: 18, // row actions, small entity badges, eye toggle
  control: 20, // list/settings rows, search, header title, entity badges
  header: 22, // header actions, selection boxes, calendar arrows
  large: 24, // modal close, calculator, picker grid, large badges
  fab: 28, // FAB and full-screen close
  error: 56, // load-error illustration
  hero: 64, // empty-state illustration
} as const;
