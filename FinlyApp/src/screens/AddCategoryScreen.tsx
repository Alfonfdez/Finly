import { useLayoutEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { COUNTER_STYLE, LIMIT_TEXT_STYLE } from '../components/componentStyles';
import CharCounter from '../components/form/CharCounter';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useAddCategoryScreen } from '../hooks/useAddCategoryScreen';
import { ICONS } from '../constants/icons';
import { t } from '../i18n';
import HeaderSearchButton from '../components/HeaderSearchButton';
import HeaderSpacer from '../components/HeaderSpacer';
import ScreenSearchBar from '../components/ScreenSearchBar';
import CategoryGrid from '../components/CategoryGrid';
import EmptyState from '../components/EmptyState';
import SortRow from '../components/SortRow';
import SortToggle from '../components/SortToggle';
import { categorySortFields } from '../utils/sortFields';
import type { RootStackParamList, NavigationProp } from '../constants/types';
import { MAX_CATEGORIES_PER_TYPE, ROUTES } from '../constants/types';
import { isAndroid } from '../utils/platform';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

type AddCategoryRouteProp = RouteProp<RootStackParamList, 'AddCategory'>;

export default function AddCategoryScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const fs = useFontSize();
  const navigation = useNavigation<NavigationProp<'AddCategory'>>();
  const route = useRoute<AddCategoryRouteProp>();

  const type = route.params.type;

  const {
    usage,
    filteredCategories,
    canSearch,
    searchActive,
    searchText,
    setSearchText,
    closeSearch,
    toggleSearch,
    typeCount,
    atCategoryLimit,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    handleSelectCategory,
  } = useAddCategoryScreen({ type, navigation });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: canSearch
        ? () => <HeaderSearchButton active={searchActive} onPress={toggleSearch} />
        : isAndroid ? () => <HeaderSpacer /> : undefined,
    });
  }, [canSearch, navigation, searchActive, toggleSearch]);

  return (
    <ScreenShell>
      <View style={styles.header}>
        <ScreenSearchBar
          visible={canSearch && searchActive}
          placeholder={labels.add_cat_search}
          value={searchText}
          onChangeText={setSearchText}
          onClose={closeSearch}
          style={styles.searchBarWrap}
        />

        <CharCounter value={typeCount} maxLength={MAX_CATEGORIES_PER_TYPE} style={COUNTER_STYLE}>
          {labels.categories_counter(typeCount, MAX_CATEGORIES_PER_TYPE)}
        </CharCounter>
      </View>

      <SortRow bordered>
        <SortToggle
          fields={categorySortFields(labels)}
          sortBy={sortBy}
          direction={sortDirection}
          onToggleSort={handleToggleSort}
          onToggleDirection={handleToggleDirection}
        />
      </SortRow>

      <View style={styles.content}>
        {filteredCategories.length === 0 ? (
          <EmptyState icon={ICONS.search} message={labels.add_cat_no_results} />
        ) : (
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            <CategoryGrid
              categories={filteredCategories}
              counts={usage}
              selectedCategory={null}
              onSelect={handleSelectCategory}
              onAddMore={() => navigation.navigate(ROUTES.createCategory, { type, fromTransaction: true })}
              showAddMore={!atCategoryLimit}
              addMoreLabel={labels.add_cat_create}
              hideTitle
            />
            {atCategoryLimit && (
              <Text style={[LIMIT_TEXT_STYLE, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
                {labels.create_cat_error_limit(MAX_CATEGORIES_PER_TYPE)}
              </Text>
            )}
          </ScrollView>
        )}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  searchBarWrap: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.lg,
  },
});
