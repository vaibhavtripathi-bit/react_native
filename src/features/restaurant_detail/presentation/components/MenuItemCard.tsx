import React, {memo} from 'react';
import {View, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {MenuItem} from '../../domain/entities/MenuItem';
import {AppText} from '../../../../core/widgets/AppText';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius, AppShadow} from '../../../../core/theme/AppSpacing';
import {formatCurrency} from '../../../../core/utils/FormatUtils';

interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
  cartQuantity: number;
}

/**
 * MenuItemCard — displays a single menu item with add-to-cart action.
 *
 * Shows dietary badges (V, VG, GF) for accessibility and dietary needs.
 * Cart quantity badge shows how many of this item are already in the cart.
 */
export const MenuItemCard: React.FC<MenuItemCardProps> = memo(
  ({item, onAddToCart, cartQuantity}) => {
    return (
      <View style={[styles.card, !item.isAvailable && styles.unavailable]}>
        <View style={styles.content}>
          <View style={styles.info}>
            <View style={styles.nameRow}>
              <AppText variant="h4" style={styles.name} numberOfLines={2}>
                {item.name}
              </AppText>
              <View style={styles.badges}>
                {item.isVegan && <DietBadge label="VG" color={AppColors.success} />}
                {item.isVegetarian && !item.isVegan && (
                  <DietBadge label="V" color={AppColors.secondary} />
                )}
                {item.isGlutenFree && <DietBadge label="GF" color={AppColors.warning} />}
              </View>
            </View>

            <AppText variant="bodySmall" color={AppColors.textSecondary} numberOfLines={2} style={styles.description}>
              {item.description}
            </AppText>

            {item.calories && (
              <AppText variant="caption" color={AppColors.textTertiary}>
                {item.calories} cal
              </AppText>
            )}

            <View style={styles.priceRow}>
              <AppText variant="h4" color={AppColors.primary}>
                {formatCurrency(item.price)}
              </AppText>

              {item.isAvailable ? (
                <TouchableOpacity
                  style={[styles.addButton, cartQuantity > 0 && styles.addButtonActive]}
                  onPress={() => onAddToCart(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${item.name} to cart${cartQuantity > 0 ? `, ${cartQuantity} already in cart` : ''}`}>
                  {cartQuantity > 0 ? (
                    <AppText variant="labelMedium" color={AppColors.textOnPrimary}>
                      {cartQuantity} +
                    </AppText>
                  ) : (
                    <AppText variant="labelMedium" color={AppColors.primary}>
                      + Add
                    </AppText>
                  )}
                </TouchableOpacity>
              ) : (
                <AppText variant="caption" color={AppColors.textDisabled}>
                  Unavailable
                </AppText>
              )}
            </View>
          </View>

          {item.imageUrl ? (
            <Image source={{uri: item.imageUrl}} style={styles.image} resizeMode="cover" />
          ) : null}
        </View>
      </View>
    );
  },
);

MenuItemCard.displayName = 'MenuItemCard';

const DietBadge: React.FC<{label: string; color: string}> = ({label, color}) => (
  <View style={[styles.badge, {borderColor: color}]}>
    <AppText variant="caption" color={color} style={styles.badgeText}>
      {label}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.surface,
    marginHorizontal: AppSpacing.lg,
    marginBottom: AppSpacing.sm,
    borderRadius: AppRadius.md,
    ...AppShadow.sm,
  },
  unavailable: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    padding: AppSpacing.md,
    gap: AppSpacing.md,
  },
  info: {
    flex: 1,
    gap: AppSpacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: AppSpacing.sm,
  },
  name: {
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    gap: AppSpacing.xxs,
  },
  badge: {
    borderWidth: 1,
    borderRadius: AppRadius.xs,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  description: {
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: AppSpacing.xs,
  },
  addButton: {
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.xs,
    borderRadius: AppRadius.full,
    borderWidth: 1.5,
    borderColor: AppColors.primary,
    minWidth: 64,
    alignItems: 'center',
  },
  addButtonActive: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: AppRadius.md,
  },
});
