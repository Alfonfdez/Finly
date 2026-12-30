import { memo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';

interface Props {
  selected: boolean;
  /** Glyph size override for chips; defaults to the list-row checkbox size. */
  size?: number;
}

/** The standard list-selection indicator: first element on the left of a row. */
function SelectionCheckbox({ selected, size = ICON_SIZES.header }: Props) {
  const { activeColors: c } = useConfig();
  return (
    <Ionicons
      name={selected ? ICONS.checkbox : ICONS.checkboxOutline}
      size={size}
      color={selected ? c.primary : c.textSecondary}
    />
  );
}

export default memo(SelectionCheckbox);
