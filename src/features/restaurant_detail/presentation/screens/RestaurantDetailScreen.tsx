import React, {useEffect, useRef, useMemo} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  SectionList,
  SectionListData,
} from 'react-native';
import {useRoute, RouteProp, useNavigation} from '@react-navigation/native';
import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {GetRestaurantDetailUseCase} from '../../domain/usecases/GetRestaurantDetailUseCase';
import {createRestaurantDetailStore} from '../store/restaurantDetailStore';
import {MenuItem, MenuCategory} from '../../domain/entities/MenuItem';
import {MenuItemCard} from '../components/MenuItemCard';
import {LoadingView} from '../../../../core/widgets/LoadingView';
import {ErrorView} from '../../../../core/widgets/ErrorView';
import {AppText} from '../../../../core/widgets/AppText';
import {AppButton} from '../../../../core/widgets/AppButton';
import {RatingStars} from '../../../../core/widgets/RatingStars';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {RootStackParamList, Routes} from '../../../../core/navigation/Routes';
import {formatCurrency, formatDeliveryTime} from '../../../../core/utils/FormatUtils';
import {useCartActions} from '../../../cart/presentation/hooks/useCartActions';

type RouteProps = RouteProp<RootStackParamList, typeof Routes.RestaurantDetail>;

/**
 * RestaurantDetailScreen — shows restaurant info, menu, and add-to-cart actions.
 *
 * Uses SectionList for the menu (each category is a section header).
 * Cart actions are injected via useCartActions hook.
 */
export default function RestaurantDetailScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation();
  const {restaurantId, restaurantName} = route.params;

  const storeRef = useRef<ReturnType<typeof createRestaurantDetailStore> | null>(null);
  if (!storeRef.current) {
    const useCase = serviceLocator.resolve<GetRestaurantDetailUseCase>(
      ServiceTokens.GetRestaurantDetailUseCase,
    );
    storeRef.current = createRestaurantDetailStore(useCase);
  }

  const {restaurant, menu, status, failure, loadDetail} = storeRef.current();
  const {addItem, getItemQuantity} = useCartActions();

  useEffect(() => {
    loadDetail(restaurantId);
  }, [restaurantId, loadDetail]);

  useEffect(() => {
    if (restaurantName) {
      navigation.setOptions({title: restaurantName});
    }
  }, [restaurantName, navigation]);

  const sections: SectionListData<MenuItem, {title: string; data: MenuItem[]}>[] = useMemo(() => {
    if (!menu) return [];
    return menu.categories.map((cat: MenuCategory) => ({
      title: cat.name,
      data: cat.items,
    }));
  }, [menu]);

  if (status === 'loading') {
    return <LoadingView message="Loading menu..." fullScreen />;
  }

  if (status === 'error' || !restaurant) {
    return <ErrorView failure={failure ?? undefined} onRetry={() => loadDetail(restaurantId)} />;
  }

  const deliveryTime = formatDeliveryTime(restaurant.deliveryTimeMin, restaurant.deliveryTimeMax);

  return (
    <View style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <MenuItemCard
            item={item}
            onAddToCart={menuItem => addItem(menuItem, restaurant)}
            cartQuantity={getItemQuantity(item.id)}
          />
        )}
        renderSectionHeader={({section}) => (
          <View style={styles.sectionHeader}>
            <AppText variant="h3">{section.title}</AppText>
          </View>
        )}
        ListHeaderComponent={
          <RestaurantHeader
            restaurant={restaurant}
            deliveryTime={deliveryTime}
          />
        }
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

function RestaurantHeader({
  restaurant,
  deliveryTime,
}: {
  restaurant: NonNullable<ReturnType<typeof createRestaurantDetailStore> extends ((...args: unknown[]) => infer R) ? R : never>['restaurant'];
  deliveryTime: string;
}) {
  if (!restaurant) return null;

  return (
    <View>
      <Image source={{uri: restaurant.imageUrl}} style={styles.heroImage} resizeMode="cover" />

      <View style={styles.restaurantInfo}>
        <AppText variant="displayMedium">{restaurant.name}</AppText>
        <AppText variant="bodyMedium" color={AppColors.textSecondary} style={styles.cuisine}>
          {restaurant.cuisineType.join(' · ')} · {restaurant.priceRange}
        </AppText>

        <RatingStars
          rating={restaurant.rating}
          reviewCount={restaurant.reviewCount}
          size="md"
        />

        <AppText variant="bodyMedium" color={AppColors.textSecondary} style={styles.description}>
          {restaurant.description}
        </AppText>

        <View style={styles.metaCards}>
          <MetaCard icon="🕐" label="Delivery Time" value={deliveryTime} />
          <MetaCard
            icon="💰"
            label="Delivery Fee"
            value={restaurant.deliveryFee === 0 ? 'Free' : formatCurrency(restaurant.deliveryFee)}
          />
          <MetaCard
            icon="🛒"
            label="Min Order"
            value={formatCurrency(restaurant.minimumOrder)}
          />
        </View>

        {!restaurant.isOpen && (
          <View style={styles.closedBanner}>
            <AppText variant="labelMedium" color={AppColors.error} align="center">
              🔴 This restaurant is currently closed
            </AppText>
          </View>
        )}
      </View>
    </View>
  );
}

function MetaCard({icon, label, value}: {icon: string; label: string; value: string}) {
  return (
    <View style={styles.metaCard}>
      <AppText style={styles.metaIcon}>{icon}</AppText>
      <AppText variant="caption" color={AppColors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="labelMedium">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  listContent: {
    paddingBottom: AppSpacing.huge,
  },
  heroImage: {
    width: '100%',
    height: 240,
  },
  restaurantInfo: {
    padding: AppSpacing.lg,
    backgroundColor: AppColors.surface,
    gap: AppSpacing.sm,
    marginBottom: AppSpacing.sm,
  },
  cuisine: {
    marginTop: AppSpacing.xxs,
  },
  description: {
    lineHeight: 22,
  },
  metaCards: {
    flexDirection: 'row',
    gap: AppSpacing.sm,
    marginTop: AppSpacing.sm,
  },
  metaCard: {
    flex: 1,
    backgroundColor: AppColors.background,
    borderRadius: AppRadius.md,
    padding: AppSpacing.sm,
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  metaIcon: {
    fontSize: 20,
  },
  closedBanner: {
    backgroundColor: AppColors.errorLight,
    borderRadius: AppRadius.md,
    padding: AppSpacing.sm,
    marginTop: AppSpacing.sm,
  },
  sectionHeader: {
    backgroundColor: AppColors.background,
    paddingHorizontal: AppSpacing.lg,
    paddingVertical: AppSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
});
