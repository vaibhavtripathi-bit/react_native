import {Result, fail} from '../../../../core/error/Result';
import {ValidationFailure} from '../../../../core/error/Failures';
import {Order, PlaceOrderParams} from '../entities/Order';
import {IOrderRepository} from '../repositories/IOrderRepository';
import {ICartRepository} from '../../../cart/domain/repositories/ICartRepository';

/**
 * PlaceOrderUseCase — orchestrates placing an order and clearing the cart.
 *
 * Business rules:
 * 1. Cart must not be empty
 * 2. Total must meet minimum order amount (validated server-side too)
 * 3. On success, clear the cart
 */
export class PlaceOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly cartRepository: ICartRepository,
  ) {}

  async execute(params: PlaceOrderParams): Promise<Result<Order>> {
    if (params.items.length === 0) {
      return fail(new ValidationFailure('Cannot place an order with an empty cart.'));
    }

    if (!params.deliveryAddress.street || !params.deliveryAddress.city) {
      return fail(new ValidationFailure('Delivery address is required.', 'deliveryAddress'));
    }

    const orderResult = await this.orderRepository.placeOrder(params);

    if (orderResult.isSuccess()) {
      await this.cartRepository.clearCart();
    }

    return orderResult;
  }
}
