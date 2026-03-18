import React, {memo} from 'react';
import {View, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {Restaurant} from '../../domain/entities/Restaurant';
import {AppText} from '../../../../core/widgets/AppText';
import {RatingStars} from '../../../../core/widgets/RatingStars';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius, AppShadow} from '../../../../core/theme/AppSpacing';
import {formatCurrency, formatDeliveryTime} from '../../../../core/utils/FormatUtils';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: (restaurant: Restaurant) => void;
}

/**
 * RestaurantCard — displays a single restaurant in the list.
 *
 * Wrapped in React.memo to prevent re-renders when other list items update.
 * Uses Image (not FastImage) for simplicity — swap with FastImage for production.
 *
 * Accessibility: the entire card is a single touchable with a descriptive label.
 */
export const RestaurantCard: React.FC<RestaurantCardProps> = memo(({restaurant, onPress}) => {
  const deliveryTime = formatDeliveryTime(restaurant.deliveryTimeMin, restaurant.deliveryTimeMax);
  const deliveryFee =
    restaurant.deliveryFee === 0 ? 'Free delivery' : `${formatCurrency(restaurant.deliveryFee)} delivery`;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(restaurant)}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${restaurant.name}, ${restaurant.cuisineType.join(', ')}, rated ${restaurant.rating} stars, ${deliveryTime} delivery`}>
      {/* Restaurant Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{uri: restaurant.imageUrl}}
          style={styles.image}
          resizeMode="cover"
          accessibilityElementsHidden
        />
        {!restaurant.isOpen && (
          <View style={styles.closedOverlay}>
            <AppText variant="labelMedium" color={AppColors.textOnPrimary}>
              Closed
            </AppText>
          </View>
        )}
        {restaurant.isFeatured && (
          <View style={styles.featuredBadge}>
            <AppText variant="caption" color={AppColors.textOnPrimary}>
              ⭐ Featured
            </AppText>
          </View>
        )}
      </View>

      {/* Restaurant Info */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <AppText variant="h4" style={styles.name} numberOfLines={1}>
            {restaurant.name}
          </AppText>
          <AppText variant="labelMedium" color={AppColors.textSecondary}>
            {restaurant.priceRange}
          </AppText>
        </View>

        <AppText variant="bodySmall" color={AppColors.textSecondary} numberOfLines={1} style={styles.cuisine}>
          {restaurant.cuisineType.join(' · ')}
        </AppText>

        <RatingStars
          rating={restaurant.rating}
          reviewCount={restaurant.reviewCount}
          size="sm"
        />

        <View style={styles.metaRow}>
          <AppText variant="caption" color={AppColors.textSecondary}>
            🕐 {deliveryTime}
          </AppText>
          <View style={styles.dot} />
          <AppText
            variant="caption"
            color={restaurant.deliveryFee === 0 ? AppColors.success : AppColors.textSecondary}>
            {deliveryFee}
          </AppText>
          <View style={styles.dot} />
          <AppText variant="caption" color={AppColors.textSecondary}>
            Min {formatCurrency(restaurant.minimumOrder)}
          </AppText>
        </View>

        {restaurant.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {restaurant.tags.slice(0, 3).map(tag => (
              <View key={tag} style={styles.tag}>
                <AppText variant="caption" color={AppColors.primary}>
                  {tag}
                </AppText>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

RestaurantCard.displayName = 'RestaurantCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.lg,
    marginHorizontal: AppSpacing.lg,
    marginBottom: AppSpacing.md,
    overflow: 'hidden',
    ...AppShadow.md,
  },
  imageContainer: {
    height: 180,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  closedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredBadge: {
    position: 'absolute',
    top: AppSpacing.sm,
    left: AppSpacing.sm,
    backgroundColor: AppColors.primary,
    paddingHorizontal: AppSpacing.sm,
    paddingVertical: AppSpacing.xxs,
    borderRadius: AppRadius.sm,
  },
  info: {
    padding: AppSpacing.md,
    gap: AppSpacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    flex: 1,
    marginRight: AppSpacing.sm,
  },
  cuisine: {
    marginBottom: AppSpacing.xxs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: AppSpacing.xs,
    marginTop: AppSpacing.xs,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: AppColors.textTertiary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: AppSpacing.xs,
    marginTop: AppSpacing.xs,
  },
  tag: {
    backgroundColor: AppColors.primaryLight + '20',
    paddingHorizontal: AppSpacing.sm,
    paddingVertical: AppSpacing.xxs,
    borderRadius: AppRadius.full,
    borderWidth: 1,
    borderColor: AppColors.primaryLight + '40',
  },
});
