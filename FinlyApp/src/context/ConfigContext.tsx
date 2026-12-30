import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { type ColorPalette } from '../constants/themes';
import { useConfigStore, type UpdateConfigOptions } from './useConfigStore';
import { useConfigTheme } from './useConfigTheme';
import { type Config } from '../database/types';

export type { Config };
export type { UpdateConfigOptions };

interface ConfigContextType {
  config: Config;
  activeColors: ColorPalette;
  updateConfig: (partial: Partial<Config>, options?: UpdateConfigOptions) => Promise<boolean>;
  loading: boolean;
}

const ConfigContext = createContext<ConfigContextType | null>(null);

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig must be used within ConfigProvider');
  return ctx;
}

export function ConfigProvider({ children }: { children: ReactNode }) {
  const { config, loading, updateConfig } = useConfigStore();
  const activeColors = useConfigTheme(config.theme);

  const value = useMemo(
    () => ({ config, activeColors, updateConfig, loading }),
    [config, activeColors, updateConfig, loading],
  );

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  );
}
