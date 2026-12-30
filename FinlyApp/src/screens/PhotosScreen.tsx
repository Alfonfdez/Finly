import { useCallback } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useSelectAndSearch } from '../hooks/useSelectAndSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import { usePhotoLibrary } from '../hooks/usePhotoLibrary';
import { usePhotoDeleteFlow } from '../hooks/usePhotoDeleteFlow';
import { usePhotoScreenInteractions } from '../hooks/usePhotoScreenInteractions';
import { t, getDisplayCategoryName } from '../i18n';
import { SPACING } from '../constants/spacing';
import type { NavigationProp } from '../constants/types';
import ScreenShell from '../components/ScreenShell';
import LoadErrorState from '../components/LoadErrorState';
import SelectAllRow from '../components/SelectAllRow';
import SelectSearchHeader from '../components/SelectSearchHeader';
import SelectionActionBar from '../components/SelectionActionBar';
import PhotosHeader from '../components/photos/PhotosHeader';
import PhotosEmptyState from '../components/photos/PhotosEmptyState';
import PhotoCategorySection from '../components/photos/PhotoCategorySection';
import PhotosScreenModals from '../components/photos/PhotosScreenModals';
import { buildPhotoLibraryView } from '../utils/photoLibraryView';
import type { PhotoCategoryGroup } from '../utils/photoLibrary';

export default function PhotosScreen() {
  const navigation = useNavigation<NavigationProp<'Photos'>>();
  const { activeColors: c } = useConfig();
  const labels = t();

  const { library, loading, error, reload } = usePhotoLibrary();
  const select = useSelectAndSearch<string>();
  const {
    selectMode, selectedIds, searchActive, searchText, setSearchText,
    closeSearch, exitSelectMode, toggleItem, toggleSelectAll, allSelected,
  } = select;

  const interactions = usePhotoScreenInteractions({
    navigation,
    selectMode,
    togglePhoto: toggleItem,
  });

  const view = buildPhotoLibraryView({
    library,
    query: searchText,
    missingOnly: interactions.missingOnly,
    categoryNameFor: (group: PhotoCategoryGroup) => getDisplayCategoryName({ id: group.id, name: group.name }),
  });

  const { resetMissingFilter } = interactions;
  const handleDeleted = useCallback(() => {
    exitSelectMode();
    resetMissingFilter();
  }, [exitSelectMode, resetMissingFilter]);

  const deleteFlow = usePhotoDeleteFlow({
    selectedIds,
    refsByKey: view.refsByKey,
    missingUris: view.missingUris,
    onDone: handleDeleted,
    onReload: reload,
  });

  const hasAnyPhotos = (library?.groups.length ?? 0) > 0;

  useSelectableList({
    navigation,
    select,
    visibleIds: view.visibleKeys,
    showHeader: hasAnyPhotos,
    ready: !loading && !error,
    headerRight: () => <SelectSearchHeader select={select} />,
  });

  if (loading && !library) {
    return (
      <ScreenShell>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  if (error && !library) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={() => { void reload(); }} />
      </ScreenShell>
    );
  }

  const header = (
    <PhotosHeader
      summary={view.summary}
      missingCount={view.missingCount}
      missingOnly={interactions.missingOnly}
      onToggleMissing={interactions.toggleMissingFilter}
      onRemoveMissing={deleteFlow.openMissingConfirm}
      searchActive={searchActive}
      query={searchText}
      onQueryChange={setSearchText}
      onCloseSearch={closeSearch}
      searchPlaceholder={labels.photos_search_placeholder}
    />
  );

  const renderItem = ({ item }: { item: PhotoCategoryGroup }) => (
    <PhotoCategorySection
      group={item}
      selectMode={selectMode}
      selectedIds={selectedIds}
      onOpenCategory={interactions.openCategory}
      onOpenTransaction={interactions.openTransaction}
      onPhotoPress={interactions.onPhotoPress}
      onShowOwners={interactions.showOwners}
    />
  );

  return (
    <ScreenShell>
      {selectMode && view.visibleKeys.length > 0 ? (
        <SelectAllRow
          allSelected={allSelected(view.visibleKeys)}
          countLabel={labels.photos_count(view.visibleKeys.length)}
          selectAllLabel={labels.photos_select_all}
          deselectAllLabel={labels.photos_deselect_all}
          onToggle={() => toggleSelectAll(view.visibleKeys)}
        />
      ) : null}

      <FlatList
        data={view.visibleGroups}
        keyExtractor={group => group.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={(
          <PhotosEmptyState
            query={searchText}
            missingOnly={interactions.missingOnly}
            hasError={error}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          view.visibleGroups.length === 0 && styles.emptyContent,
        ]}
        keyboardShouldPersistTaps="handled"
      />

      {selectMode ? (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          deleteLabel={labels.photos_bulk_delete(selectedIds.size)}
          cancelLabel={labels.cancel}
          onDelete={deleteFlow.openDeleteConfirm}
          onCancel={exitSelectMode}
        />
      ) : null}

      <PhotosScreenModals
        confirm={deleteFlow.confirm}
        busy={deleteFlow.busy}
        selectedCount={selectedIds.size}
        missingCount={view.missingUris.length}
        onConfirmCancel={deleteFlow.closeConfirm}
        onConfirmDelete={() => { void deleteFlow.acceptDelete(); }}
        ownersFor={interactions.ownersFor}
        onCloseOwners={interactions.closeOwners}
        onOpenTransaction={interactions.openOwnerTransaction}
        viewer={interactions.viewer}
        onCloseViewer={interactions.closeViewer}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: SPACING.xxxl,
  },
  emptyContent: {
    flexGrow: 1,
  },
});
