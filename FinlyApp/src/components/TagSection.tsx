import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { Tag } from '../database/types';
import { HIT_SLOP_LARGE } from './componentStyles';
import FormSectionHeader from './form/FormSectionHeader';
import TagSectionChips from './tags/TagSectionChips';
import TagCreateModal from './tags/TagCreateModal';
import { useTagSection } from '../hooks/useTagSection';

interface Props {
  tags: Tag[];
  selectedTags: number[];
  onToggle: (id: number) => void;
  onCreate: (name: string) => Promise<boolean>;
}

export default function TagSection({ tags, selectedTags, onToggle, onCreate }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();
  const {
    search,
    setSearch,
    showSearch,
    filteredTags,
    modalVisible,
    newTag,
    error,
    handleNameChange,
    handleCreate,
    handleCancel,
    toggleSearch,
    clearSearch,
    openModal,
    isDisabled,
    atTagLimit,
  } = useTagSection({ tags, onCreate });

  return (
    <View style={styles.container}>
      <FormSectionHeader
        title={labels.add_tags}
        icon={ICONS.tag}
        right={
          <TouchableOpacity
            onPress={toggleSearch}
            accessibilityRole="button"
            accessibilityLabel={labels.add_tag_search}
            hitSlop={HIT_SLOP_LARGE}
          >
            <Ionicons name={ICONS.search} size={ICON_SIZES.control} color={c.primary} accessible={false} />
          </TouchableOpacity>
        }
      />

      <TagSectionChips
        filteredTags={filteredTags}
        selectedTags={selectedTags}
        showSearch={showSearch}
        search={search}
        atTagLimit={atTagLimit}
        onSearchChange={setSearch}
        onSearchClear={clearSearch}
        onToggle={onToggle}
        onOpenModal={openModal}
      />

      <TagCreateModal
        visible={modalVisible}
        newTag={newTag}
        error={error}
        isDisabled={isDisabled}
        onNameChange={handleNameChange}
        onCreate={handleCreate}
        onCancel={handleCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
});
