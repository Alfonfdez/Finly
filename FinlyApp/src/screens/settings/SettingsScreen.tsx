import { ScrollView } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import { useConfig } from '../../context/ConfigContext';
import { t } from '../../i18n';
import SettingsRow from '../../components/settings/SettingsRow';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { ROUTES, type NavigationProp, type IconName } from '../../constants/types';
import { ICONS } from '../../constants/icons';

type Props = {
  navigation: NavigationProp<'Settings'>;
};

const SETTINGS_SECTIONS = {
  appearance: ROUTES.settingsAppearance,
  regional: ROUTES.settingsRegional,
  personalization: ROUTES.settingsPersonalization,
  data: ROUTES.settingsData,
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
    { icon: ICONS.appearance, label: labels.settings_appearance, screen: SETTINGS_SECTIONS.appearance },
    { icon: ICONS.regional, label: labels.settings_regional, screen: SETTINGS_SECTIONS.regional },
    { icon: ICONS.personalization, label: labels.settings_personalization, screen: SETTINGS_SECTIONS.personalization },
    { icon: ICONS.data, label: labels.settings_data, screen: SETTINGS_SECTIONS.data },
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
