import {Result} from '../../../../core/error/Result';
import {Cart} from '../entities/Cart';
import {ICartRepository} from '../repositories/ICartRepository';

export class GetCartUseCase {
  constructor(private readonly repository: ICartRepository) {}
  async execute(): Promise<Result<Cart>> {
    return this.repository.getCart();
  }
}
