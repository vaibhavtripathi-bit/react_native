import {getCartStore} from '../store/cartStoreInstance';

/**
 * useCartItemCount — returns the total number of items in the cart.
 *
 * Used by the tab bar badge. Subscribes only to itemCount to avoid
 * re-rendering the tab bar on every cart mutation.
 */
export function useCartItemCount(): number {
  const store = getCartStore();
  return store(state => state.cart.itemCount);
}
