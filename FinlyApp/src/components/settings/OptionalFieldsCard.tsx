import { View, Text } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import CheckboxRow from './CheckboxRow';
import { settingsStyles } from './settingsStyles';
import { FONT_SIZES } from '../../constants/fontSizes';

export interface OptionalFieldItem {
  key: string;
  checked: boolean;
  label: string;
  onToggle: () => void;
}

interface Props {
  items: OptionalFieldItem[];
}

export default function OptionalFieldsCard({ items }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
      <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{labels.settings_optional_fields}</Text>
      {items.map(item => (
        <CheckboxRow
          key={item.key}
          checked={item.checked}
          onToggle={item.onToggle}
          label={item.label}
        />
      ))}
    </View>
  );
}
