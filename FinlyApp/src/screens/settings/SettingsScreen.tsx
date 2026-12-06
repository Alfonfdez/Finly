import { ScrollView } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import { useConfig } from '../../context/ConfigContext';
import { t } from '../../i18n';
import SettingsRow from '../../components/settings/SettingsRow';
import { settingsStyles } from '../../components/settings/settingsStyles';
import type { NavigationProp, IconName } from '../../constants/types';

type Props = {
  navigation: NavigationProp<'Settings'>;
};

const SETTINGS_SECTIONS = {
  appearance: 'SettingsAppearance',
  regional: 'SettingsRegional',
  personalization: 'SettingsPersonalization',
  data: 'SettingsData',
} as const;

type SettingsSection = (typeof SETTINGS_SECTIONS)[keyof typeof SETTINGS_SECTIONS];

type Subsection = {
  icon: IconName;
  label: string;
  screen: SettingsSection;
};

export default function SettingsScreen({ navigation }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();

  const subsections: Subsection[] = [
    { icon: 'color-palette-outline', label: labels.settings_appearance, screen: SETTINGS_SECTIONS.appearance },
    { icon: 'globe-outline', label: labels.settings_regional, screen: SETTINGS_SECTIONS.regional },
    { icon: 'options-outline', label: labels.settings_personalization, screen: SETTINGS_SECTIONS.personalization },
    { icon: 'server-outline', label: labels.settings_data, screen: SETTINGS_SECTIONS.data },
  ];

  return (
    <ScreenShell>
      <ScrollView style={[settingsStyles.container, { backgroundColor: c.background }]} contentContainerStyle={settingsStyles.content}>
        {subsections.map((item) => (
          <SettingsRow
            key={item.screen}
            icon={item.icon}
            label={item.label}
            onPress={() => navigation.navigate(item.screen)}
          />
        ))}
      </ScrollView>
    </ScreenShell>
  );
}
