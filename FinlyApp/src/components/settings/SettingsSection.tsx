import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { settingsStyles } from './settingsStyles';
import { FONT_SIZES } from '../../constants/fontSizes';

interface SettingsSectionProps {
  title: string;
  card?: boolean;
  children: ReactNode;
}

export default function SettingsSection({ title, card = true, children }: SettingsSectionProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  return (
    <>
      <Text accessibilityRole="header" style={[settingsStyles.section, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>{title}</Text>
      {card ? (
        <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>{children}</View>
      ) : (
        children
      )}
    </>
  );
}
