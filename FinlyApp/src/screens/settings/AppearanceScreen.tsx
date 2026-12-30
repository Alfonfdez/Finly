import { Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenShell from '../../components/ScreenShell';
import { useConfig, type Config } from '../../context/ConfigContext';
import { t } from '../../i18n';
import { CONFIG_ICON_SHAPES, TEXT_SIZES, THEMES } from '../../constants/types';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import SelectorInline, { type Option } from '../../components/SelectorInline';
import SettingsSection from '../../components/settings/SettingsSection';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { LINE_HEIGHTS } from '../../constants/typography';

const TEXT_PREVIEW_FONT_SIZES = {
  small: 11,
  medium: 15,
  large: 19,
} as const;

export default function AppearanceScreen() {
  const { config, activeColors: c, updateConfig } = useConfig();
  const labels = t();

  const THEME_OPTIONS: Option<Config['theme']>[] = [
    { label: labels.theme_dark, value: THEMES.dark, icon: <Ionicons name={ICONS.themeDark} size={ICON_SIZES.body} color={c.text} /> },
    { label: labels.theme_light, value: THEMES.light, icon: <Ionicons name={ICONS.themeLight} size={ICON_SIZES.body} color={c.text} /> },
    { label: labels.theme_system, value: THEMES.system, icon: <Ionicons name={ICONS.themeSystem} size={ICON_SIZES.body} color={c.text} /> },
  ];

  const SIZES: Option<Config['textSize']>[] = [
    { label: labels.size_small, value: TEXT_SIZES.small, icon: <Text style={[styles.sizeIcon, { color: c.text, fontSize: TEXT_PREVIEW_FONT_SIZES.small }]}>A</Text> },
    { label: labels.size_medium, value: TEXT_SIZES.medium, icon: <Text style={[styles.sizeIcon, { color: c.text, fontSize: TEXT_PREVIEW_FONT_SIZES.medium }]}>A</Text> },
    { label: labels.size_large, value: TEXT_SIZES.large, icon: <Text style={[styles.sizeIcon, { color: c.text, fontSize: TEXT_PREVIEW_FONT_SIZES.large }]}>A</Text> },
  ];

  const SHAPES: Option<Config['categoryIconShape']>[] = [
    { label: labels.shape_square, value: CONFIG_ICON_SHAPES.square, icon: <Ionicons name={ICONS.squareOutline} size={ICON_SIZES.body} color={c.text} /> },
    { label: labels.shape_circle, value: CONFIG_ICON_SHAPES.circle, icon: <Ionicons name={ICONS.ellipseOutline} size={ICON_SIZES.body} color={c.text} /> },
  ];

  return (
    <ScreenShell>
      <ScrollView style={[settingsStyles.container, { backgroundColor: c.background }]} contentContainerStyle={settingsStyles.content}>
        <SettingsSection title={labels.settings_theme}>
          <SelectorInline options={THEME_OPTIONS} selected={config.theme} onSelect={(v) => updateConfig({ theme: v })} />
        </SettingsSection>

        <SettingsSection title={labels.settings_text_size}>
          <SelectorInline options={SIZES} selected={config.textSize} onSelect={(v) => updateConfig({ textSize: v })} />
        </SettingsSection>

        <SettingsSection title={labels.settings_account_icon_shape}>
          <SelectorInline options={SHAPES} selected={config.accountIconShape} onSelect={(v) => updateConfig({ accountIconShape: v })} />
        </SettingsSection>

        <SettingsSection title={labels.settings_category_icon_shape}>
          <SelectorInline options={SHAPES} selected={config.categoryIconShape} onSelect={(v) => updateConfig({ categoryIconShape: v })} />
        </SettingsSection>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  sizeIcon: { fontWeight: FONT_WEIGHTS.bold, lineHeight: LINE_HEIGHTS.body },
});
