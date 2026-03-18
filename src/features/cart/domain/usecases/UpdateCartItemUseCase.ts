import {Result} from '../../../../core/error/Result';
import {Cart} from '../entities/Cart';
import {ICartRepository} from '../repositories/ICartRepository';

export class UpdateCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}
  async execute(menuItemId: string, quantity: number): Promise<Result<Cart>> {
    if (quantity <= 0) return this.repository.removeItem(menuItemId);
    return this.repository.updateItemQuantity(menuItemId, quantity);
  }
}
