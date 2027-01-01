import { t } from '../../i18n';
import DatedListRow from '../DatedListRow';
import { parseDbDate } from '../../utils/dbDates';
import { formatDayShort } from '../../utils/dateFormat';
import type { CommentUsage } from '../../database/repositories/transactionRepo';

interface Props {
  comment: CommentUsage;
  selected: boolean;
  selectMode: boolean;
  onPress: () => void;
}

export default function CommentRow({ comment, selected, selectMode, onPress }: Props) {
  const labels = t();
  const lastUsed = parseDbDate(comment.lastUsed);
  const lastUsedText = formatDayShort(lastUsed, labels.months_short);
  const subtitle = labels.comments_used_in(comment.count);
  const dateLabel = labels.comments_last_used(lastUsedText);

  return (
    <DatedListRow
      title={comment.description}
      titleLines={2}
      subtitle={subtitle}
      dateLabel={dateLabel}
      accessibilityLabel={`${comment.description}, ${subtitle}, ${dateLabel}`}
      selected={selected}
      selectMode={selectMode}
      onPress={onPress}
    />
  );
}
