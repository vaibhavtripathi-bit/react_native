import {ICartRepository} from '../../domain/repositories/ICartRepository';
import {
  Cart,
  CartItem,
  EMPTY_CART,
  buildCartItem,
  calculateCartTotals,
} from '../../domain/entities/Cart';
import {MenuItem} from '../../../restaurant_detail/domain/entities/MenuItem';
import {Result, ok, fail} from '../../../../core/error/Result';
import {mapExceptionToFailure} from '../../../../core/error/ErrorHandler';
import {IStorageService} from '../../../../core/storage/IStorageService';
import {StorageKeys} from '../../../../core/storage/StorageKeys';

const TAX_RATE = 0.0875;

/**
 * CartRepositoryImpl — manages cart state in local storage.
 *
 * The cart is persisted to AsyncStorage so it survives app restarts.
 * All mutations recalculate totals before saving.
 *
 * Business rule: adding an item from a different restaurant clears the cart first.
 */
export class CartRepositoryImpl implements ICartRepository {
  constructor(private readonly storage: IStorageService) {}

  async getCart(): Promise<Result<Cart>> {
    try {
      const stored = await this.storage.get<Cart>(StorageKeys.cart);
      return ok(stored ?? EMPTY_CART);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async addItem(
    menuItem: MenuItem,
    restaurantId: string,
    restaurantName: string,
  ): Promise<Result<Cart>> {
    try {
      const cartResult = await this.getCart();
      if (cartResult.isFailure()) return cartResult;

      let cart = cartResult.getValue();

      // Clear cart if adding from a different restaurant
      if (cart.restaurantId && cart.restaurantId !== restaurantId) {
        cart = {...EMPTY_CART};
      }

      const existingIndex = cart.items.findIndex(i => i.id === menuItem.id);
      let updatedItems: CartItem[];

      if (existingIndex >= 0) {
        updatedItems = cart.items.map((item, idx) =>
          idx === existingIndex
            ? buildCartItem(item.menuItem, item.quantity + 1, item.selectedCustomizations)
            : item,
        );
      } else {
        updatedItems = [...cart.items, buildCartItem(menuItem, 1)];
      }

      const deliveryFee = cart.deliveryFee || 2.99;
      const totals = calculateCartTotals(updatedItems, deliveryFee, TAX_RATE);

      const updatedCart: Cart = {
        restaurantId,
        restaurantName,
        items: updatedItems,
        itemCount: updatedItems.reduce((s, i) => s + i.quantity, 0),
        ...totals,
      };

      await this.storage.set(StorageKeys.cart, updatedCart);
      return ok(updatedCart);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async removeItem(menuItemId: string): Promise<Result<Cart>> {
    try {
      const cartResult = await this.getCart();
      if (cartResult.isFailure()) return cartResult;

      const cart = cartResult.getValue();
      const updatedItems = cart.items.filter(i => i.id !== menuItemId);

      if (updatedItems.length === 0) {
        await this.storage.set(StorageKeys.cart, EMPTY_CART);
        return ok(EMPTY_CART);
      }

      const totals = calculateCartTotals(updatedItems, cart.deliveryFee, TAX_RATE);
      const updatedCart: Cart = {
        ...cart,
        items: updatedItems,
        itemCount: updatedItems.reduce((s, i) => s + i.quantity, 0),
        ...totals,
      };

      await this.storage.set(StorageKeys.cart, updatedCart);
      return ok(updatedCart);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async updateItemQuantity(menuItemId: string, quantity: number): Promise<Result<Cart>> {
    try {
      const cartResult = await this.getCart();
      if (cartResult.isFailure()) return cartResult;

      const cart = cartResult.getValue();
      const updatedItems = cart.items.map(item =>
        item.id === menuItemId
          ? buildCartItem(item.menuItem, quantity, item.selectedCustomizations)
          : item,
      );

      const totals = calculateCartTotals(updatedItems, cart.deliveryFee, TAX_RATE);
      const updatedCart: Cart = {
        ...cart,
        items: updatedItems,
        itemCount: updatedItems.reduce((s, i) => s + i.quantity, 0),
        ...totals,
      };

      await this.storage.set(StorageKeys.cart, updatedCart);
      return ok(updatedCart);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async clearCart(): Promise<Result<void>> {
    try {
      await this.storage.set(StorageKeys.cart, EMPTY_CART);
      return ok(undefined);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }
}
