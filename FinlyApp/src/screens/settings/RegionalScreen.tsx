import { View, Text, ScrollView, StyleSheet } from 'react-native';
import type { ReactNode } from 'react';
import Svg, { Rect, Line } from 'react-native-svg';
import ScreenShell from '../../components/ScreenShell';
import { useConfig, type Config } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { isWeb } from '../../utils/platform';
import { LANGUAGES, isCatalan, isGalician, isBasque, type Language } from '../../utils/language';
import { flagColors } from '../../constants/flagColors';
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
import { THIN_BORDER_RADIUS } from '../../components/componentStyles';
import { HAIRLINE_THICKNESS } from '../../constants/layout';

function SenyeraIcon({ size = ICON_SIZES.body }: { size?: number }) {
  return (
    <View style={{ width: size, height: size * 0.75, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden' }}>
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: HAIRLINE_THICKNESS, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: HAIRLINE_THICKNESS, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: HAIRLINE_THICKNESS, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
    </View>
  );
}

function GalicianFlag({ size = ICON_SIZES.body }: { size?: number }) {
  const w = size;
  const h = size * 0.75;
  return (
    <Svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h}>
      <Rect width={w} height={h} fill={flagColors.galicianWhite} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.galicianBlue} strokeWidth={h * 0.28} />
    </Svg>
  );
}

function BasqueFlag({ size = ICON_SIZES.body }: { size?: number }) {
  const w = size;
  const h = size * 0.75;
  const band = w * 0.086;
  return (
    <Svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h}>
      <Rect width={w} height={h} fill={flagColors.basqueRed} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.basqueGreen} strokeWidth={band} strokeLinecap="square" />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.basqueGreen} strokeWidth={band} strokeLinecap="square" />
      <Line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={flagColors.basqueWhite} strokeWidth={band} strokeLinecap="square" />
      <Line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={flagColors.basqueWhite} strokeWidth={band} strokeLinecap="square" />
    </Svg>
  );
}

/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg merges the deprecated TransformProps x/y into Rect's shape props; these are SVG coordinates. */
function UKFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  const w = size;
  const h = size * 0.75;
  const sw = h * 0.15;
  const dw = h * 0.075;
  return (
    <Svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h}>
      <Rect width={w} height={h} fill={flagColors.ukBlue} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.white} strokeWidth={dw * 2.5} />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.white} strokeWidth={dw * 2.5} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.ukRed} strokeWidth={dw} />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.ukRed} strokeWidth={dw} />
      <Rect x={0} y={h / 2 - sw / 2} width={w} height={sw} fill={flagColors.white} />
      <Rect x={w / 2 - sw / 2} y={0} width={sw} height={h} fill={flagColors.white} />
      <Rect x={0} y={h / 2 - sw / 3} width={w} height={sw * 0.66} fill={flagColors.ukRed} />
      <Rect x={w / 2 - sw / 3} y={0} width={sw * 0.66} height={h} fill={flagColors.ukRed} />
    </Svg>
  );
}
/* eslint-enable @typescript-eslint/no-deprecated */

function SpainFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  const h = size * 0.75;
  return (
    <View style={{ width: size, height: h, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden' }}>
      <View style={{ flex: 1, backgroundColor: flagColors.spainRed }} />
      <View style={{ flex: 2, backgroundColor: flagColors.spainYellow }} />
      <View style={{ flex: 1, backgroundColor: flagColors.spainRed }} />
    </View>
  );
}

function VerticalTricolorWeb({ size = ICON_SIZES.body, colors }: { size?: number; colors: string[] }) {
  const h = size * 0.75;
  return (
    <View style={{ width: size, height: h, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden', flexDirection: 'row' }}>
      {colors.map((color, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color }} />
      ))}
    </View>
  );
}

function HorizontalTricolorWeb({ size = ICON_SIZES.body, colors }: { size?: number; colors: string[] }) {
  const h = size * 0.75;
  return (
    <View style={{ width: size, height: h, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden' }}>
      {colors.map((color, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color }} />
      ))}
    </View>
  );
}

function FranceFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <VerticalTricolorWeb size={size} colors={[flagColors.franceBlue, flagColors.white, flagColors.franceRed]} />;
}

function ItalyFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <VerticalTricolorWeb size={size} colors={[flagColors.italyGreen, flagColors.white, flagColors.italyRed]} />;
}

function GermanyFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <HorizontalTricolorWeb size={size} colors={[flagColors.germanyBlack, flagColors.germanyRed, flagColors.germanyGold]} />;
}

function PortugalFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <VerticalTricolorWeb size={size} colors={[flagColors.portugalGreen, flagColors.portugalRed]} />;
}

const FLAG_WEB: Record<Language, ReactNode> = {
  [LANGUAGES.en]: <UKFlagWeb size={ICON_SIZES.body} />,
  [LANGUAGES.es]: <SpainFlagWeb size={ICON_SIZES.body} />,
  [LANGUAGES.ca]: <SenyeraIcon size={ICON_SIZES.body} />,
  [LANGUAGES.gl]: <GalicianFlag size={ICON_SIZES.body} />,
  [LANGUAGES.eu]: <BasqueFlag size={ICON_SIZES.body} />,
  [LANGUAGES.fr]: <FranceFlagWeb size={ICON_SIZES.body} />,
  [LANGUAGES.de]: <GermanyFlagWeb size={ICON_SIZES.body} />,
  [LANGUAGES.pt]: <PortugalFlagWeb size={ICON_SIZES.body} />,
  [LANGUAGES.it]: <ItalyFlagWeb size={ICON_SIZES.body} />,
};

const FLAG_EMOJI: Partial<Record<Language, string>> = {
  [LANGUAGES.en]: '\u{1F1EC}\u{1F1E7}',
  [LANGUAGES.es]: '\u{1F1EA}\u{1F1F8}',
  [LANGUAGES.ca]: '\u{1F1F5}\u{1F1F8}',
  [LANGUAGES.fr]: '\u{1F1EB}\u{1F1F7}',
  [LANGUAGES.de]: '\u{1F1E9}\u{1F1EA}',
  [LANGUAGES.pt]: '\u{1F1F5}\u{1F1F9}',
  [LANGUAGES.it]: '\u{1F1EE}\u{1F1F9}',
};

function FlagIcon({ code, size = ICON_SIZES.body }: { code: Language; size?: number }) {
  if (isCatalan(code)) {
    return <SenyeraIcon size={size} />;
  }
  if (isGalician(code)) {
    return <GalicianFlag size={size} />;
  }
  if (isBasque(code)) {
    return <BasqueFlag size={size} />;
  }
  if (isWeb) {
    return <>{FLAG_WEB[code] ?? null}</>;
  }
  return <Text style={{ fontSize: size }}>{FLAG_EMOJI[code] ?? ''}</Text>;
}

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
    { label: labels.lang_en, value: LANGUAGES.en, icon: <FlagIcon code={LANGUAGES.en} size={ICON_SIZES.body} /> },
    { label: labels.lang_es, value: LANGUAGES.es, icon: <FlagIcon code={LANGUAGES.es} size={ICON_SIZES.body} /> },
    { label: labels.lang_ca, value: LANGUAGES.ca, icon: <FlagIcon code={LANGUAGES.ca} size={ICON_SIZES.body} /> },
    { label: labels.lang_gl, value: LANGUAGES.gl, icon: <FlagIcon code={LANGUAGES.gl} size={ICON_SIZES.body} /> },
    { label: labels.lang_eu, value: LANGUAGES.eu, icon: <FlagIcon code={LANGUAGES.eu} size={ICON_SIZES.body} /> },
    { label: labels.lang_fr, value: LANGUAGES.fr, icon: <FlagIcon code={LANGUAGES.fr} size={ICON_SIZES.body} /> },
    { label: labels.lang_de, value: LANGUAGES.de, icon: <FlagIcon code={LANGUAGES.de} size={ICON_SIZES.body} /> },
    { label: labels.lang_pt, value: LANGUAGES.pt, icon: <FlagIcon code={LANGUAGES.pt} size={ICON_SIZES.body} /> },
    { label: labels.lang_it, value: LANGUAGES.it, icon: <FlagIcon code={LANGUAGES.it} size={ICON_SIZES.body} /> },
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
      <ScrollView style={[settingsStyles.container, { backgroundColor: c.background }]} contentContainerStyle={settingsStyles.content}>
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
