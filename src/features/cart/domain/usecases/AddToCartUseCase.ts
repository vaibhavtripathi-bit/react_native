import {Result} from '../../../../core/error/Result';
import {Cart} from '../entities/Cart';
import {ICartRepository} from '../repositories/ICartRepository';
import {MenuItem} from '../../../restaurant_detail/domain/entities/MenuItem';
import {Restaurant} from '../../../restaurant_list/domain/entities/Restaurant';

export interface AddToCartParams {
  menuItem: MenuItem;
  restaurant: Restaurant;
}

/**
 * AddToCartUseCase — adds a menu item to the cart.
 *
 * Business rule: if the cart already has items from a different restaurant,
 * the repository will handle the conflict (clear and start fresh, or reject).
 */
export class AddToCartUseCase {
  constructor(private readonly repository: ICartRepository) {}

  async execute(params: AddToCartParams): Promise<Result<Cart>> {
    return this.repository.addItem(
      params.menuItem,
      params.restaurant.id,
      params.restaurant.name,
    );
  }
}
