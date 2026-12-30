import { View, StyleSheet } from 'react-native';
import { SPACING } from '../../constants/spacing';
import SearchBar from '../SearchBar';
import PhotoSummaryCard from './PhotoSummaryCard';
import MissingPhotosBanner from './MissingPhotosBanner';
import type { PhotoSummary } from '../../utils/photoLibrary';

interface Props {
  summary?: PhotoSummary;
  missingCount: number;
  missingOnly: boolean;
  onToggleMissing: () => void;
  onRemoveMissing: () => void;
  searchActive: boolean;
  query: string;
  onQueryChange: (text: string) => void;
  onCloseSearch: () => void;
  searchPlaceholder: string;
}

/** Photos screen header: summary card, missing-reference banner and search bar. */
export default function PhotosHeader({
  summary,
  missingCount,
  missingOnly,
  onToggleMissing,
  onRemoveMissing,
  searchActive,
  query,
  onQueryChange,
  onCloseSearch,
  searchPlaceholder,
}: Props) {
  return (
    <View style={styles.header}>
      <PhotoSummaryCard summary={summary} />

      {missingCount > 0 ? (
        <MissingPhotosBanner
          missingCount={missingCount}
          missingOnly={missingOnly}
          onToggleFilter={onToggleMissing}
          onRemove={onRemoveMissing}
        />
      ) : null}

      {searchActive ? (
        <SearchBar
          placeholder={searchPlaceholder}
          value={query}
          onChangeText={onQueryChange}
          onClose={onCloseSearch}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
});
