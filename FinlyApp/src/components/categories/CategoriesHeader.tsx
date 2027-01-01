import { View, StyleSheet } from 'react-native';
import { t } from '../../i18n';
import CharCounter from '../form/CharCounter';
import { COUNTER_STYLE } from '../componentStyles';
import ScreenSearchBar from '../ScreenSearchBar';
import TabBar, { typeTabs } from '../TabBar';
import { MAX_CATEGORIES_PER_TYPE, type TransactionType } from '../../constants/types';
import { SPACING } from '../../constants/spacing';

interface Props {
  activeType: TransactionType;
  onTypeChange: (type: TransactionType) => void;
  searchActive: boolean;
  searchText: string;
  onChangeSearchText: (text: string) => void;
  onCloseSearch: () => void;
  selectMode: boolean;
  typeCount: number;
}

export default function CategoriesHeader({
  activeType,
  onTypeChange,
  searchActive,
  searchText,
  onChangeSearchText,
  onCloseSearch,
  selectMode,
  typeCount,
}: Props) {
  const labels = t();

  return (
    <View style={styles.header}>
      <TabBar
        tabs={typeTabs(labels)}
        active={activeType}
        onChange={onTypeChange}
      />

      <ScreenSearchBar
        visible={searchActive}
        placeholder={labels.add_cat_search}
        value={searchText}
        onChangeText={onChangeSearchText}
        onClose={onCloseSearch}
        style={styles.searchBarWrap}
      />

      {!selectMode && (
        <CharCounter value={typeCount} maxLength={MAX_CATEGORIES_PER_TYPE} style={COUNTER_STYLE}>
          {labels.categories_counter(typeCount, MAX_CATEGORIES_PER_TYPE)}
        </CharCounter>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg,
  },
  searchBarWrap: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
});
