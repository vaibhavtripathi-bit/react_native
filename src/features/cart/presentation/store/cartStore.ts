import {create} from 'zustand';
import {immer} from 'zustand/middleware/immer';
import {Cart, EMPTY_CART} from '../../domain/entities/Cart';
import {Failure} from '../../../../core/error/Failures';
import {MenuItem} from '../../../restaurant_detail/domain/entities/MenuItem';
import {Restaurant} from '../../../restaurant_list/domain/entities/Restaurant';

interface CartState {
  cart: Cart;
  status: 'idle' | 'loading' | 'success' | 'error';
  failure: Failure | null;

  loadCart: () => Promise<void>;
  addItem: (menuItem: MenuItem, restaurant: Restaurant) => Promise<void>;
  removeItem: (menuItemId: string) => Promise<void>;
  updateQuantity: (menuItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

/**
 * cartStore — global singleton cart store.
 *
 * Unlike feature-scoped stores, the cart is global because:
 * - The cart badge in the tab bar needs the item count
 * - Restaurant detail screen needs to know what's already in the cart
 * - Multiple screens read/write the cart simultaneously
 *
 * Use cases are injected via the factory function.
 */
export function createCartStore(useCases: {
  getCart: {execute: () => Promise<import('../../../../core/error/Result').Result<Cart>>};
  addToCart: {execute: (params: {menuItem: MenuItem; restaurant: Restaurant}) => Promise<import('../../../../core/error/Result').Result<Cart>>};
  removeFromCart: {execute: (id: string) => Promise<import('../../../../core/error/Result').Result<Cart>>};
  updateCartItem: {execute: (id: string, qty: number) => Promise<import('../../../../core/error/Result').Result<Cart>>};
  clearCart: {execute: () => Promise<import('../../../../core/error/Result').Result<void>>};
}) {
  return create<CartState>()(
    immer((set, _get) => ({
      cart: EMPTY_CART,
      status: 'idle',
      failure: null,

      loadCart: async () => {
        const result = await useCases.getCart.execute();
        if (result.isSuccess()) {
          set(state => {
            state.cart = result.getValue();
            state.status = 'success';
          });
        }
      },

      addItem: async (menuItem: MenuItem, restaurant: Restaurant) => {
        const result = await useCases.addToCart.execute({menuItem, restaurant});
        if (result.isSuccess()) {
          set(state => {
            state.cart = result.getValue();
          });
        } else {
          set(state => {
            state.failure = result.getFailure();
          });
        }
      },

      removeItem: async (menuItemId: string) => {
        const result = await useCases.removeFromCart.execute(menuItemId);
        if (result.isSuccess()) {
          set(state => {
            state.cart = result.getValue();
          });
        }
      },

      updateQuantity: async (menuItemId: string, quantity: number) => {
        const result = await useCases.updateCartItem.execute(menuItemId, quantity);
        if (result.isSuccess()) {
          set(state => {
            state.cart = result.getValue();
          });
        }
      },

      clearCart: async () => {
        const result = await useCases.clearCart.execute();
        if (result.isSuccess()) {
          set(state => {
            state.cart = EMPTY_CART;
          });
        }
      },
    })),
  );
}

export type CartStore = ReturnType<typeof createCartStore>;
