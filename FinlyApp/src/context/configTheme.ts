import { Appearance } from 'react-native';
import { type ColorPalette, darkColors, lightColors } from '../constants/themes';
import { THEMES, type Theme } from '../constants/types';

export function resolveTheme(theme: Theme): Exclude<Theme, typeof THEMES.system> {
  if (theme === THEMES.system) {
    return Appearance.getColorScheme() === THEMES.dark ? THEMES.dark : THEMES.light;
  }
  return theme;
}

export function resolveColors(theme: Theme): ColorPalette {
  return resolveTheme(theme) === THEMES.dark ? darkColors : lightColors;
}
