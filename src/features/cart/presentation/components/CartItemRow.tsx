import React, {memo} from 'react';
import {View, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {CartItem} from '../../domain/entities/Cart';
import {AppText} from '../../../../core/widgets/AppText';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {formatCurrency} from '../../../../core/utils/FormatUtils';

interface CartItemRowProps {
  item: CartItem;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
}

/**
 * CartItemRow — displays a single cart item with quantity controls.
 *
 * Quantity stepper: decrement to 0 removes the item entirely.
 */
export const CartItemRow: React.FC<CartItemRowProps> = memo(
  ({item, onIncrement, onDecrement, onRemove}) => {
    return (
      <View style={styles.row}>
        {item.menuItem.imageUrl ? (
          <Image source={{uri: item.menuItem.imageUrl}} style={styles.image} resizeMode="cover" />
        ) : null}

        <View style={styles.details}>
          <AppText variant="h4" numberOfLines={1}>
            {item.menuItem.name}
          </AppText>

          {item.selectedCustomizations.length > 0 && (
            <AppText variant="caption" color={AppColors.textSecondary} numberOfLines={1}>
              {item.selectedCustomizations.map(c => c.optionName).join(', ')}
            </AppText>
          )}

          <AppText variant="labelLarge" color={AppColors.primary}>
            {formatCurrency(item.subtotal)}
          </AppText>
        </View>

        <View style={styles.quantityControl}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => (item.quantity === 1 ? onRemove(item.id) : onDecrement(item.id))}
            accessibilityLabel={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
            accessibilityRole="button">
            <AppText variant="h3" color={AppColors.primary}>
              {item.quantity === 1 ? '🗑' : '−'}
            </AppText>
          </TouchableOpacity>

          <AppText variant="labelLarge" style={styles.quantity}>
            {item.quantity}
          </AppText>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => onIncrement(item.id)}
            accessibilityLabel="Increase quantity"
            accessibilityRole="button">
            <AppText variant="h3" color={AppColors.primary}>
              +
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

CartItemRow.displayName = 'CartItemRow';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    paddingHorizontal: AppSpacing.lg,
    paddingVertical: AppSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
    gap: AppSpacing.md,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: AppRadius.sm,
  },
  details: {
    flex: 1,
    gap: AppSpacing.xxs,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.sm,
  },
  quantityButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AppRadius.full,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  quantity: {
    minWidth: 24,
    textAlign: 'center',
  },
});
