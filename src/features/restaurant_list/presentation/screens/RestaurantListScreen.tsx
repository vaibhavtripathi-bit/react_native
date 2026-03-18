import React, {useCallback, useRef} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  ListRenderItem,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Restaurant} from '../../domain/entities/Restaurant';
import {RestaurantCard} from '../components/RestaurantCard';
import {SearchBar} from '../components/SearchBar';
import {FilterChips} from '../components/FilterChips';
import {useRestaurantList} from '../hooks/useRestaurantList';
import {LoadingView} from '../../../../core/widgets/LoadingView';
import {ErrorView} from '../../../../core/widgets/ErrorView';
import {EmptyView} from '../../../../core/widgets/EmptyView';
import {AppText} from '../../../../core/widgets/AppText';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing} from '../../../../core/theme/AppSpacing';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CUISINE_CHIPS = [
  {id: 'Italian', label: 'Italian', icon: '🍝'},
  {id: 'Japanese', label: 'Japanese', icon: '🍣'},
  {id: 'American', label: 'American', icon: '🍔'},
  {id: 'Indian', label: 'Indian', icon: '🍛'},
  {id: 'Mexican', label: 'Mexican', icon: '🌮'},
  {id: 'Vegan', label: 'Vegan', icon: '🥗'},
];

/**
 * RestaurantListScreen — the main browse screen.
 *
 * Architecture notes:
 * - All state lives in useRestaurantList (Zustand store via hook)
 * - This screen is a "dumb" view: it renders state and dispatches actions
 * - FlatList with keyExtractor and getItemLayout for performance
 * - Pull-to-refresh and infinite scroll pagination
 */
export default function RestaurantListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const {
    restaurants,
    status,
    failure,
    searchQuery,
    activeFilter,
    loadRestaurants,
    refreshRestaurants,
    loadMoreRestaurants,
    searchRestaurants,
    applyFilter,
    clearSearch,
  } = useRestaurantList();

  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearchChange = useCallback(
    (text: string) => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      if (!text.trim()) {
        clearSearch();
        return;
      }
      searchDebounceRef.current = setTimeout(() => {
        searchRestaurants(text);
      }, 400);
    },
    [searchRestaurants, clearSearch],
  );

  const handleRestaurantPress = useCallback(
    (restaurant: Restaurant) => {
      navigation.navigate(Routes.RestaurantDetail, {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
      });
    },
    [navigation],
  );

  const handleFilterSelect = useCallback(
    (cuisineId: string | null) => {
      applyFilter(cuisineId ? {cuisineType: cuisineId} : null);
    },
    [applyFilter],
  );

  const renderItem: ListRenderItem<Restaurant> = useCallback(
    ({item}) => <RestaurantCard restaurant={item} onPress={handleRestaurantPress} />,
    [handleRestaurantPress],
  );

  const keyExtractor = useCallback((item: Restaurant) => item.id, []);

  const renderFooter = () => {
    if (status !== 'loadingMore') return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={AppColors.primary} />
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <SearchBar
        value={searchQuery}
        onChangeText={handleSearchChange}
        onSubmit={searchRestaurants}
        onClear={clearSearch}
      />
      <FilterChips
        chips={CUISINE_CHIPS}
        selectedId={activeFilter?.cuisineType ?? null}
        onSelect={handleFilterSelect}
      />
      <View style={styles.resultsHeader}>
        <AppText variant="h3">
          {activeFilter?.cuisineType
            ? `${activeFilter.cuisineType} Restaurants`
            : searchQuery
            ? `Results for "${searchQuery}"`
            : 'All Restaurants'}
        </AppText>
        {restaurants.length > 0 && (
          <AppText variant="bodySmall" color={AppColors.textSecondary}>
            {restaurants.length} places
          </AppText>
        )}
      </View>
    </View>
  );

  if (status === 'loading') {
    return (
      <View style={styles.screen}>
        {renderHeader()}
        <LoadingView message="Finding restaurants near you..." />
      </View>
    );
  }

  if (status === 'error' && restaurants.length === 0) {
    return (
      <View style={styles.screen}>
        {renderHeader()}
        <ErrorView failure={failure ?? undefined} onRetry={loadRestaurants} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={restaurants}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <EmptyView
            title="No restaurants found"
            message={
              searchQuery
                ? `No results for "${searchQuery}". Try a different search.`
                : 'No restaurants available right now.'
            }
            icon="🍽️"
            actionLabel={searchQuery ? 'Clear Search' : undefined}
            onAction={searchQuery ? clearSearch : undefined}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={status === 'refreshing'}
            onRefresh={refreshRestaurants}
            tintColor={AppColors.primary}
            colors={[AppColors.primary]}
          />
        }
        onEndReached={loadMoreRestaurants}
        onEndReachedThreshold={0.3}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  listContent: {
    paddingBottom: AppSpacing.xxl,
    flexGrow: 1,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: AppSpacing.lg,
    paddingTop: AppSpacing.md,
    paddingBottom: AppSpacing.sm,
  },
  footer: {
    padding: AppSpacing.lg,
    alignItems: 'center',
  },
});
