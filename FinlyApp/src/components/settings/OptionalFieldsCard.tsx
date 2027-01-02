import { View, Text } from 'react-native';
import { useConfig, type Config } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import CheckboxRow from './CheckboxRow';
import { settingsStyles } from './settingsStyles';
import { FONT_SIZES } from '../../constants/fontSizes';

type BooleanConfigKey = {
  [K in keyof Config]: Config[K] extends boolean ? K : never
}[keyof Config];

export interface OptionalFieldDescriptor {
  key: BooleanConfigKey;
  label: string;
}

interface Props {
  fields: OptionalFieldDescriptor[];
}

export default function OptionalFieldsCard({ fields }: Props) {
  const { activeColors: c, config, updateConfig } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
      <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{labels.settings_optional_fields}</Text>
      {fields.map(field => (
        <CheckboxRow
          key={field.key}
          checked={config[field.key]}
          onToggle={() => updateConfig({ [field.key]: !config[field.key] } as Partial<Config>)}
          label={field.label}
        />
      ))}
    </View>
  );
}
