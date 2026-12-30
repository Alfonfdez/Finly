import { useEffect, useMemo, useState } from 'react';
import { Appearance } from 'react-native';
import { type ColorPalette } from '../constants/themes';
import { THEMES, type Theme } from '../constants/types';
import { isWeb } from '../utils/platform';
import { withAlpha } from '../utils/color';
import { ALPHA_STRONG, ALPHA_HOVER } from '../constants/alpha';
import { resolveColors, resolveTheme } from './configTheme';

const SCROLLBAR_STYLE_ID = 'finly-scrollbar-style';
const SCROLLBAR_SIZE_PX = 6;
const SCROLLBAR_RADIUS_PX = SCROLLBAR_SIZE_PX / 2;

/** Resolves the active palette for the configured theme (system follows Appearance). */
export function useConfigTheme(theme: Theme): ColorPalette {
  const [systemTheme, setSystemTheme] = useState<Exclude<Theme, typeof THEMES.system>>(() => resolveTheme(THEMES.system));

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
    const styleId = SCROLLBAR_STYLE_ID;
    let style = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = styleId;
      document.head.appendChild(style);
    }
    style.textContent = `
      ::-webkit-scrollbar { width: ${SCROLLBAR_SIZE_PX}px; height: ${SCROLLBAR_SIZE_PX}px; }
      ::-webkit-scrollbar-track { background: ${activeColors.background}; }
      ::-webkit-scrollbar-thumb { background: ${withAlpha(activeColors.primary, ALPHA_STRONG)}; border-radius: ${SCROLLBAR_RADIUS_PX}px; }
      ::-webkit-scrollbar-thumb:hover { background: ${withAlpha(activeColors.primary, ALPHA_HOVER)}; }
      * { scrollbar-width: thin; scrollbar-color: ${withAlpha(activeColors.primary, ALPHA_STRONG)} ${activeColors.background}; }
    `;
    return () => { style?.remove(); };
  }, [activeColors]);

  return activeColors;
}
