import {useCallback} from 'react';
import {getCartStore} from '../store/cartStoreInstance';
import {MenuItem} from '../../../restaurant_detail/domain/entities/MenuItem';
import {Restaurant} from '../../../restaurant_list/domain/entities/Restaurant';

/**
 * useCartActions — exposes cart mutation actions and item quantity lookup.
 *
 * Used by RestaurantDetailScreen to add items and show current quantities.
 * Separating actions from state prevents unnecessary re-renders.
 */
export function useCartActions() {
  const store = getCartStore();
  const {addItem, removeItem, updateQuantity, cart} = store();

  const getItemQuantity = useCallback(
    (menuItemId: string): number => {
      const item = cart.items.find(i => i.id === menuItemId);
      return item?.quantity ?? 0;
    },
    [cart.items],
  );

  return {
    addItem,
    removeItem,
    updateQuantity,
    getItemQuantity,
  };
}
