import {Result} from '../../../../core/error/Result';
import {Cart, CartItem} from '../entities/Cart';
import {MenuItem} from '../../../restaurant_detail/domain/entities/MenuItem';

export interface ICartRepository {
  getCart(): Promise<Result<Cart>>;
  addItem(menuItem: MenuItem, restaurantId: string, restaurantName: string): Promise<Result<Cart>>;
  removeItem(menuItemId: string): Promise<Result<Cart>>;
  updateItemQuantity(menuItemId: string, quantity: number): Promise<Result<Cart>>;
  clearCart(): Promise<Result<void>>;
}
