import { PRIMARY, ACCENT, GREEN, RED, AMBER, YELLOW } from './colors';

export const WHITE = '#FFFFFF';
export const BLACK = '#000000';
export const TRANSPARENT = 'transparent';

export interface ColorPalette {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  accent: string;
  green: string;
  red: string;
  warning: string;
  border: string;
  switchTrackOff: string;
  switchThumb: string;
}

export const darkColors: ColorPalette = {
  background: '#0F172A',
  surface: '#1E293B',
  text: '#E2E8F0',
  textSecondary: '#94A3B8',
  primary: PRIMARY,
  accent: ACCENT,
  green: GREEN,
  red: RED,
  warning: AMBER,
  border: '#334155',
  switchTrackOff: '#475569',
  switchThumb: '#F8FAFC',
};

export const lightColors: ColorPalette = {
  background: WHITE,
  surface: '#F1F5F9',
  text: '#1E293B',
  textSecondary: '#64748B',
  primary: '#0891B2',
  accent: '#7C3AED',
  green: '#059669',
  red: '#DC2626',
  warning: YELLOW,
  border: '#E2E8F0',
  switchTrackOff: '#94A3B8',
  switchThumb: WHITE,
};
