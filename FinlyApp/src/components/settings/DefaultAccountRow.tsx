import SettingsPickerRow from './SettingsPickerRow';
import { t } from '../../i18n';
import { ICONS } from '../../constants/icons';
import type { Option } from '../SelectorInline';

interface Props {
  options: Option<string>[];
  selected: string;
  onSelect: (value: string) => void;
}

export default function DefaultAccountRow({ options, selected, onSelect }: Props) {
  const labels = t();

  return (
    <SettingsPickerRow
      label={labels.settings_default_account}
      options={options}
      selected={selected}
      onSelect={onSelect}
      title={labels.settings_default_account}
      icon={ICONS.wallet}
    />
  );
}
