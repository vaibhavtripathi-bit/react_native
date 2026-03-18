import {Result} from '../../../../core/error/Result';
import {Cart} from '../entities/Cart';
import {ICartRepository} from '../repositories/ICartRepository';

export class RemoveFromCartUseCase {
  constructor(private readonly repository: ICartRepository) {}
  async execute(menuItemId: string): Promise<Result<Cart>> {
    return this.repository.removeItem(menuItemId);
  }
}
