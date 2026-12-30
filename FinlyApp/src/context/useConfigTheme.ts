import { useEffect, useMemo, useState } from 'react';
import { Appearance } from 'react-native';
import { type ColorPalette } from '../constants/themes';
import { THEMES, type Theme } from '../constants/types';
import { isWeb } from '../utils/platform';
import { withAlpha } from '../utils/color';
import { ALPHA_STRONG, ALPHA_HOVER } from '../constants/alpha';
import { resolveColors, resolveTheme } from './configTheme';

/** Resolves the active palette for the configured theme (system follows Appearance). */
export function useConfigTheme(theme: Theme): ColorPalette {
  const [systemTheme, setSystemTheme] = useState<Exclude<Theme, 'system'>>(() => resolveTheme(THEMES.system));

  useEffect(() => {
    if (theme !== THEMES.system) return;
    const update = () => setSystemTheme(resolveTheme(THEMES.system));
    update();
    const sub = Appearance.addChangeListener(update);
    return () => sub?.remove();
  }, [theme]);

  const activeColors = useMemo(
    () => resolveColors(theme === THEMES.system ? systemTheme : theme),
    [theme, systemTheme],
  );

  useEffect(() => {
    if (!isWeb) return;
    const styleId = 'finly-scrollbar-style';
    let style = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = styleId;
      document.head.appendChild(style);
    }
    style.textContent = `
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-track { background: ${activeColors.background}; }
      ::-webkit-scrollbar-thumb { background: ${withAlpha(activeColors.primary, ALPHA_STRONG)}; border-radius: 3px; }
      ::-webkit-scrollbar-thumb:hover { background: ${withAlpha(activeColors.primary, ALPHA_HOVER)}; }
      * { scrollbar-width: thin; scrollbar-color: ${withAlpha(activeColors.primary, ALPHA_STRONG)} ${activeColors.background}; }
    `;
    return () => { style?.remove(); };
  }, [activeColors]);

  return activeColors;
}
