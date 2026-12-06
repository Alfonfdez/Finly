import { useConfig } from '../context/ConfigContext';
import type { Language } from '../constants/languages';

/**
 * The configured UI language. Components that read it re-render when the
 * language changes at runtime (the module-level `t()` alone does not subscribe).
 */
export function useLanguage(): Language {
  return useConfig().config.language;
}
