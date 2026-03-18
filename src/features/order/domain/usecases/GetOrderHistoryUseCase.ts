import {Result} from '../../../../core/error/Result';
import {Order} from '../entities/Order';
import {IOrderRepository} from '../repositories/IOrderRepository';

export class GetOrderHistoryUseCase {
  constructor(private readonly repository: IOrderRepository) {}
  async execute(): Promise<Result<Order[]>> {
    return this.repository.getOrderHistory();
  }
}
