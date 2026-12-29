/**
 * Minimal React Native stand-in for the pure Node test project (unit, database,
 * i18n, tooling). Those tests never render components; they only reach
 * `Platform` (web/native selection), `Alert` (errors) or `LogBox` transitively.
 */
export const Platform = {
  OS: 'ios' as const,
  select<T>(options: Record<string, T>): T | undefined {
    return options.ios ?? options.default;
  },
};

export const Alert = {
  alert: () => {},
};

export const LogBox = {
  ignoreLogs: () => {},
  ignoreAllLogs: () => {},
};

export default { Platform, Alert, LogBox };
