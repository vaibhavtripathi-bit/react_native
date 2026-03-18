import {Result} from '../../../../core/error/Result';
import {ICartRepository} from '../repositories/ICartRepository';

export class ClearCartUseCase {
  constructor(private readonly repository: ICartRepository) {}
  async execute(): Promise<Result<void>> {
    return this.repository.clearCart();
  }
}
