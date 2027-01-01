import ScreenShell from '../components/ScreenShell';
import { useNavigation } from '@react-navigation/native';
import { useCategoriesScreen } from '../hooks/useCategoriesScreen';
import { useSelectableList } from '../hooks/useSelectableList';
import { t } from '../i18n';
import { type NavigationProp } from '../constants/types';
import SelectSearchHeader from '../components/SelectSearchHeader';
import SortRow from '../components/SortRow';
import SortToggle from '../components/SortToggle';
import { categorySortFields } from '../utils/sortFields';
import SelectableListAllRow from '../components/SelectableListAllRow';
import SelectionActionBar from '../components/SelectionActionBar';
import CategoriesHeader from '../components/categories/CategoriesHeader';
import CategoriesGridArea from '../components/categories/CategoriesGridArea';
import CategoriesModals from '../components/categories/CategoriesModals';

export default function CategoriesScreen() {
  const navigation = useNavigation<NavigationProp<'Categories'>>();
  const labels = t();
  const {
    activeType,
    handleTypeChange,
    filteredCategories,
    usage,
    visibleIds,
    typeCount,
    atCategoryLimit,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    select,
    searchActive,
    searchText,
    setSearchText,
    selectMode,
    selectedIds,
    exitSelectMode,
    closeSearch,
    bulk,
    handleCategorySelect,
    handleAddMore,
    showHeader,
  } = useCategoriesScreen(navigation);

  useSelectableList({
    navigation,
    select,
    visibleIds,
    showHeader,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  return (
    <ScreenShell>
      <CategoriesHeader
        activeType={activeType}
        onTypeChange={handleTypeChange}
        searchActive={searchActive}
        searchText={searchText}
        onChangeSearchText={setSearchText}
        onCloseSearch={closeSearch}
        selectMode={selectMode}
        typeCount={typeCount}
      />

      <SortRow bordered>
        <SortToggle
          fields={categorySortFields(labels)}
          sortBy={sortBy}
          direction={sortDirection}
          onToggleSort={handleToggleSort}
          onToggleDirection={handleToggleDirection}
        />
      </SortRow>

      <SelectableListAllRow select={select} visibleIds={visibleIds} />

      <CategoriesGridArea
        filteredCategories={filteredCategories}
        usage={usage}
        selectMode={selectMode}
        selectedIds={selectedIds}
        atCategoryLimit={atCategoryLimit}
        activeType={activeType}
        searchActive={searchActive}
        onSelect={handleCategorySelect}
        onAddMore={handleAddMore}
      />

      {selectMode && (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          deleteLabel={labels.categories_bulk_delete(selectedIds.size)}
          cancelLabel={labels.cancel}
          onDelete={bulk.handleDeletePress}
          onCancel={exitSelectMode}
        />
      )}

      <CategoriesModals
        selectedCount={selectedIds.size}
        deleteModalVisible={bulk.deleteModalVisible}
        deleteBusy={bulk.deleteBusy}
        deleteHasData={bulk.deleteHasData}
        inUseCount={bulk.inUseCategories.length}
        guardVisible={bulk.guardVisible}
        resolutionVisible={bulk.resolutionVisible}
        inUseCategories={bulk.inUseCategories}
        transferTargets={bulk.transferTargets}
        decisions={bulk.decisions}
        onPermanentDelete={bulk.handlePermanentDelete}
        onCloseDelete={bulk.closeDeleteModal}
        onMoveTransactions={bulk.handleMoveTransactions}
        onCloseGuard={bulk.closeGuard}
        onDecide={bulk.handleDecide}
        onConfirmResolution={bulk.handleConfirmResolution}
        onCloseResolution={bulk.closeResolution}
      />
    </ScreenShell>
  );
}
