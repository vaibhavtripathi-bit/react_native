import {IStorageService} from '../../../../core/storage/IStorageService';
import {StorageKeys} from '../../../../core/storage/StorageKeys';
import {PaginatedRestaurantsModel, RestaurantModel} from '../models/RestaurantModel';
import {isCacheValid, nowTimestamp} from '../../../../core/utils/CacheUtils';

/**
 * RestaurantLocalDataSource — manages the local cache for restaurant data.
 *
 * Implements cache-first strategy: data is saved after every successful API call
 * and served when offline or when cache is still valid (TTL not expired).
 */
export class RestaurantLocalDataSource {
  constructor(private readonly storage: IStorageService) {}

  async getCachedRestaurants(ttlSeconds: number): Promise<PaginatedRestaurantsModel | null> {
    const timestamp = await this.storage.get<number>(StorageKeys.restaurantListTimestamp);
    if (!isCacheValid(timestamp, ttlSeconds)) return null;
    return this.storage.get<PaginatedRestaurantsModel>(StorageKeys.restaurantList);
  }

  async cacheRestaurants(data: PaginatedRestaurantsModel): Promise<void> {
    await this.storage.set(StorageKeys.restaurantList, data);
    await this.storage.set(StorageKeys.restaurantListTimestamp, nowTimestamp());
  }

  async getCachedRestaurantById(
    id: string,
    ttlSeconds: number,
  ): Promise<RestaurantModel | null> {
    const timestamp = await this.storage.get<number>(StorageKeys.restaurantDetailTimestamp(id));
    if (!isCacheValid(timestamp, ttlSeconds)) return null;
    return this.storage.get<RestaurantModel>(StorageKeys.restaurantDetail(id));
  }

  async cacheRestaurantById(id: string, data: RestaurantModel): Promise<void> {
    await this.storage.set(StorageKeys.restaurantDetail(id), data);
    await this.storage.set(StorageKeys.restaurantDetailTimestamp(id), nowTimestamp());
  }
}
