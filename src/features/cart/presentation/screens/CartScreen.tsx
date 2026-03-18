import React, {useEffect, useCallback} from 'react';
import {View, FlatList, StyleSheet, ListRenderItem} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {getCartStore} from '../store/cartStoreInstance';
import {CartItem} from '../../domain/entities/Cart';
import {CartItemRow} from '../components/CartItemRow';
import {AppText} from '../../../../core/widgets/AppText';
import {AppButton} from '../../../../core/widgets/AppButton';
import {EmptyView} from '../../../../core/widgets/EmptyView';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {formatCurrency} from '../../../../core/utils/FormatUtils';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * CartScreen — displays cart items, totals, and checkout CTA.
 */
export default function CartScreen() {
  const navigation = useNavigation<NavigationProp>();
  const store = getCartStore();
  const {cart, loadCart, addItem, removeItem, updateQuantity, clearCart} = store();

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleIncrement = useCallback(
    (id: string) => {
      const item = cart.items.find(i => i.id === id);
      if (item) updateQuantity(id, item.quantity + 1);
    },
    [cart.items, updateQuantity],
  );

  const handleDecrement = useCallback(
    (id: string) => {
      const item = cart.items.find(i => i.id === id);
      if (item) updateQuantity(id, item.quantity - 1);
    },
    [cart.items, updateQuantity],
  );

  const renderItem: ListRenderItem<CartItem> = useCallback(
    ({item}) => (
      <CartItemRow
        item={item}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemove={removeItem}
      />
    ),
    [handleIncrement, handleDecrement, removeItem],
  );

  if (cart.items.length === 0) {
    return (
      <View style={styles.screen}>
        <EmptyView
          title="Your cart is empty"
          message="Add items from a restaurant to get started."
          icon="🛒"
          actionLabel="Browse Restaurants"
          onAction={() => navigation.navigate(Routes.MainTabs)}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <AppText variant="h2">Your Order</AppText>
        <AppText variant="bodySmall" color={AppColors.textSecondary}>
          from {cart.restaurantName}
        </AppText>
      </View>

      <FlatList
        data={cart.items}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />

      {/* Order Summary */}
      <View style={styles.summary}>
        <SummaryRow label="Subtotal" value={formatCurrency(cart.subtotal)} />
        <SummaryRow label="Delivery Fee" value={formatCurrency(cart.deliveryFee)} />
        <SummaryRow label="Tax" value={formatCurrency(cart.tax)} />
        <View style={styles.divider} />
        <SummaryRow
          label="Total"
          value={formatCurrency(cart.total)}
          bold
        />

        <AppButton
          label={`Checkout · ${formatCurrency(cart.total)}`}
          onPress={() => navigation.navigate(Routes.Checkout)}
          variant="primary"
          fullWidth
          size="lg"
          style={styles.checkoutButton}
          accessibilityLabel={`Proceed to checkout, total ${formatCurrency(cart.total)}`}
        />
      </View>
    </View>
  );
}

function SummaryRow({label, value, bold = false}: {label: string; value: string; bold?: boolean}) {
  return (
    <View style={styles.summaryRow}>
      <AppText variant={bold ? 'h4' : 'bodyMedium'} color={bold ? AppColors.textPrimary : AppColors.textSecondary}>
        {label}
      </AppText>
      <AppText variant={bold ? 'h4' : 'bodyMedium'} color={bold ? AppColors.primary : AppColors.textPrimary}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  header: {
    padding: AppSpacing.lg,
    backgroundColor: AppColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  listContent: {
    paddingBottom: AppSpacing.sm,
  },
  summary: {
    backgroundColor: AppColors.surface,
    padding: AppSpacing.lg,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    gap: AppSpacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.divider,
    marginVertical: AppSpacing.xs,
  },
  checkoutButton: {
    marginTop: AppSpacing.sm,
  },
});
