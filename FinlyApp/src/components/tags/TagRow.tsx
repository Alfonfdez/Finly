import { t } from '../../i18n';
import DatedListRow from '../DatedListRow';
import { parseDbDate } from '../../utils/dbDates';
import { formatDayShort } from '../../utils/dateFormat';
import type { Tag } from '../../database/types';

interface Props {
  tag: Tag;
  usageCount: number;
  selected: boolean;
  selectMode: boolean;
  onPress: () => void;
}

export default function TagRow({ tag, usageCount, selected, selectMode, onPress }: Props) {
  const labels = t();
  const created = parseDbDate(tag.created_at);
  const createdText = formatDayShort(created, labels.months_short);
  const subtitle = labels.tags_used_in(usageCount);
  const dateLabel = labels.tags_created_on(createdText);

  return (
    <DatedListRow
      title={tag.name}
      subtitle={subtitle}
      dateLabel={dateLabel}
      accessibilityLabel={`${tag.name}, ${subtitle}, ${dateLabel}`}
      selected={selected}
      selectMode={selectMode}
      onPress={onPress}
    />
  );
}
