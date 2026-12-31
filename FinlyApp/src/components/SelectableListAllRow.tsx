import SelectAllRow from './SelectAllRow';
import { t } from '../i18n';
import type { SelectAndSearchController } from '../hooks/useSelectAndSearch';

interface Props<T extends number | string> {
  select: Pick<SelectAndSearchController<T>, 'selectMode' | 'allSelected' | 'toggleSelectAll'>;
  visibleIds: T[];
  countLabel?: string;
  selectAllLabel?: string;
  deselectAllLabel?: string;
}

/** Select-all row for list screens, shown only while selecting and when rows are visible. */
export default function SelectableListAllRow<T extends number | string>({
  select,
  visibleIds,
  countLabel,
  selectAllLabel,
  deselectAllLabel,
}: Props<T>) {
  const labels = t();
  if (!select.selectMode || visibleIds.length === 0) return null;
  return (
    <SelectAllRow
      allSelected={select.allSelected(visibleIds)}
      countLabel={countLabel ?? labels.items_count(visibleIds.length)}
      selectAllLabel={selectAllLabel ?? labels.select_all}
      deselectAllLabel={deselectAllLabel ?? labels.deselect_all}
      onToggle={() => select.toggleSelectAll(visibleIds)}
    />
  );
}
