import { View, Text, ScrollView, StyleSheet } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import LanguageFlag from '../../components/flags/LanguageFlag';
import { useConfig, type Config } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { LANGUAGES } from '../../utils/language';
import { CURRENCY_OPTIONS } from '../../constants/currencies';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { DECIMAL_SEPARATORS, FIRST_DAYS, type FirstDay } from '../../constants/types';
import type { Option } from '../../components/SelectorInline';
import SettingsSelectRow from '../../components/settings/SettingsSelectRow';
import SettingsPickerRow from '../../components/settings/SettingsPickerRow';
import SettingsSection from '../../components/settings/SettingsSection';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

function DayCircleIcon({ letter, size = ICON_SIZES.body, colors }: { letter: string; size?: number; colors: ReturnType<typeof useConfig>['activeColors'] }) {
  const isWide = letter.length > 1;
  const w = isWide ? size * 1.3 : size;
  return (
    <View style={{ width: w, height: size, borderRadius: size / 2, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: size * (isWide ? 0.4 : 0.55), color: colors.background, fontWeight: FONT_WEIGHTS.bold }}>{letter}</Text>
    </View>
  );
}

export default function RegionalScreen() {
  const { config, activeColors: c, updateConfig } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const LANGUAGE_OPTIONS: Option<Config['language']>[] = [
    { label: labels.lang_en, value: LANGUAGES.en, icon: <LanguageFlag code={LANGUAGES.en} size={ICON_SIZES.body} /> },
    { label: labels.lang_es, value: LANGUAGES.es, icon: <LanguageFlag code={LANGUAGES.es} size={ICON_SIZES.body} /> },
    { label: labels.lang_ca, value: LANGUAGES.ca, icon: <LanguageFlag code={LANGUAGES.ca} size={ICON_SIZES.body} /> },
    { label: labels.lang_gl, value: LANGUAGES.gl, icon: <LanguageFlag code={LANGUAGES.gl} size={ICON_SIZES.body} /> },
    { label: labels.lang_eu, value: LANGUAGES.eu, icon: <LanguageFlag code={LANGUAGES.eu} size={ICON_SIZES.body} /> },
    { label: labels.lang_fr, value: LANGUAGES.fr, icon: <LanguageFlag code={LANGUAGES.fr} size={ICON_SIZES.body} /> },
    { label: labels.lang_de, value: LANGUAGES.de, icon: <LanguageFlag code={LANGUAGES.de} size={ICON_SIZES.body} /> },
    { label: labels.lang_pt, value: LANGUAGES.pt, icon: <LanguageFlag code={LANGUAGES.pt} size={ICON_SIZES.body} /> },
    { label: labels.lang_it, value: LANGUAGES.it, icon: <LanguageFlag code={LANGUAGES.it} size={ICON_SIZES.body} /> },
  ];

  const CURRENCIES: Option<Config['currency']>[] = CURRENCY_OPTIONS.map(option => ({
    label: labels[option.labelKey],
    value: option.labelKey as Config['currency'],
    icon: <Text style={[styles.currencyIcon, { color: c.text, fontSize: fs(FONT_SIZES.title) }]}>{option.symbol}</Text>,
  }));

  const SEPARATORS: Option<Config['decimalSeparator']>[] = [
    { label: labels.sep_comma, value: DECIMAL_SEPARATORS.comma, icon: <Text style={[styles.currencyIcon, { color: c.text, fontSize: fs(FONT_SIZES.title) }]}>{DECIMAL_SEPARATORS.comma}</Text> },
    { label: labels.sep_dot, value: DECIMAL_SEPARATORS.dot, icon: <Text style={[styles.currencyIcon, { color: c.text, fontSize: fs(FONT_SIZES.title) }]}>{DECIMAL_SEPARATORS.dot}</Text> },
  ];

  const FIRST_DAY_OPTIONS: Option[] = [
    { label: labels.weekdays[FIRST_DAYS.monday], value: String(FIRST_DAYS.monday), icon: <DayCircleIcon letter={labels.day_mon_letter} size={ICON_SIZES.body} colors={c} /> },
    { label: labels.weekdays[FIRST_DAYS.sunday], value: String(FIRST_DAYS.sunday), icon: <DayCircleIcon letter={labels.day_sun_letter} size={ICON_SIZES.body} colors={c} /> },
  ];

  return (
    <ScreenShell>
      <ScrollView style={[settingsStyles.container, { backgroundColor: c.background }]} contentContainerStyle={settingsStyles.content} keyboardShouldPersistTaps="handled">
        <SettingsSection title={labels.settings_language} card={false}>
          <SettingsPickerRow
            label={labels.settings_language}
            options={LANGUAGE_OPTIONS}
            selected={config.language}
            onSelect={(v) => updateConfig({ language: v })}
            title={labels.settings_language}
            icon={ICONS.language}
          />
        </SettingsSection>

        <SettingsSection title={labels.settings_money} card={false}>
          <SettingsPickerRow
            label={labels.settings_currency}
            options={CURRENCIES}
            selected={config.currency}
            onSelect={(v) => updateConfig({ currency: v })}
            title={labels.settings_currency}
            icon={ICONS.cash}
            searchable
          />
          <SettingsSelectRow
            label={labels.settings_decimal_sep}
            options={SEPARATORS}
            selected={config.decimalSeparator}
            onSelect={(v) => updateConfig({ decimalSeparator: v })}
          />
        </SettingsSection>

        <SettingsSection title={labels.settings_calendar} card={false}>
          <SettingsSelectRow
            label={labels.settings_first_day}
            options={FIRST_DAY_OPTIONS}
            selected={String(config.firstDayOfWeek)}
            onSelect={(v) => updateConfig({ firstDayOfWeek: Number(v) as FirstDay })}
          />
        </SettingsSection>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  currencyIcon: { fontWeight: FONT_WEIGHTS.bold },
});
