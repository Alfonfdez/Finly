import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';

export const DATE_ICON_KINDS = {
  calendar: ICONS.calendar,
  time: ICONS.time,
  updated: ICONS.refresh,
} as const;

export type DateIconKind = keyof typeof DATE_ICON_KINDS;

interface Props {
  kind: DateIconKind;
  size?: number;
  color?: string;
}

/** Decorative icon for date labels: calendar for scheduled dates, time for history. */
export default function DateIcon({ kind, size = ICON_SIZES.mark, color }: Props) {
  const { activeColors: c } = useConfig();
  return (
    <Ionicons
      name={DATE_ICON_KINDS[kind]}
      size={size}
      color={color ?? c.textSecondary}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
