import {IOrderRepository} from '../../domain/repositories/IOrderRepository';
import {Order, PlaceOrderParams, OrderStatus} from '../../domain/entities/Order';
import {Result, ok, fail} from '../../../../core/error/Result';
import {mapExceptionToFailure} from '../../../../core/error/ErrorHandler';
import {IHttpClient} from '../../../../core/network/IHttpClient';
import {IStorageService} from '../../../../core/storage/IStorageService';
import {StorageKeys} from '../../../../core/storage/StorageKeys';
import {ApiEndpoints} from '../../../../core/network/ApiEndpoints';

/**
 * OrderRepositoryImpl — places orders via API and caches order history locally.
 *
 * In development mode, simulates order placement with a mock response.
 */
export class OrderRepositoryImpl implements IOrderRepository {
  constructor(
    private readonly httpClient: IHttpClient,
    private readonly storage: IStorageService,
  ) {}

  async placeOrder(params: PlaceOrderParams): Promise<Result<Order>> {
    try {
      // Mock order placement for development
      await new Promise(resolve => setTimeout(resolve, 1500));

      const order: Order = {
        id: `ORD-${Date.now()}`,
        restaurantId: params.restaurantId,
        restaurantName: params.restaurantName,
        items: params.items,
        subtotal: params.subtotal,
        deliveryFee: params.deliveryFee,
        tax: params.tax,
        total: params.total,
        status: 'confirmed' as OrderStatus,
        deliveryAddress: params.deliveryAddress,
        estimatedDeliveryTime: 35,
        placedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Persist to local history
      const history = (await this.storage.get<Order[]>(StorageKeys.orderHistory)) ?? [];
      await this.storage.set(StorageKeys.orderHistory, [order, ...history]);

      return ok(order);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async getOrderHistory(): Promise<Result<Order[]>> {
    try {
      const history = (await this.storage.get<Order[]>(StorageKeys.orderHistory)) ?? [];
      return ok(history);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async getOrderById(id: string): Promise<Result<Order>> {
    try {
      const history = (await this.storage.get<Order[]>(StorageKeys.orderHistory)) ?? [];
      const order = history.find(o => o.id === id);
      if (!order) {
        return fail(mapExceptionToFailure(new Error(`Order ${id} not found`)));
      }
      return ok(order);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }
}
