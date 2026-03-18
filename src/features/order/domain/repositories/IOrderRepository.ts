import {Result} from '../../../../core/error/Result';
import {Order, PlaceOrderParams} from '../entities/Order';

export interface IOrderRepository {
  placeOrder(params: PlaceOrderParams): Promise<Result<Order>>;
  getOrderHistory(): Promise<Result<Order[]>>;
  getOrderById(id: string): Promise<Result<Order>>;
}
