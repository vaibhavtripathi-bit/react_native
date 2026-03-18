import {IRestaurantRepository} from '../../domain/repositories/IRestaurantRepository';
import {
  PaginatedRestaurants,
  Restaurant,
  RestaurantSearchParams,
} from '../../domain/entities/Restaurant';
import {Result, ok, fail} from '../../../../core/error/Result';
import {mapExceptionToFailure} from '../../../../core/error/ErrorHandler';
import {NetworkFailure} from '../../../../core/error/Failures';
import {IHttpClient} from '../../../../core/network/IHttpClient';
import {IStorageService} from '../../../../core/storage/IStorageService';
import {IConnectivityService} from '../../../../core/network/IConnectivityService';
import {IAppConfig} from '../../../../core/config/AppConfig';
import {RestaurantRemoteDataSource} from '../datasources/RestaurantRemoteDataSource';
import {RestaurantLocalDataSource} from '../datasources/RestaurantLocalDataSource';
import {RestaurantMockDataSource} from '../datasources/RestaurantMockDataSource';
import {
  restaurantModelToDomain,
  PaginatedRestaurantsModel,
} from '../models/RestaurantModel';

/**
 * RestaurantRepositoryImpl — the concrete repository implementation.
 *
 * Responsibilities:
 * 1. Decide whether to fetch from network or cache (offline-first strategy)
 * 2. Convert data-layer models to domain entities
 * 3. Catch exceptions and convert them to typed Failures
 * 4. Cache successful network responses
 *
 * This is the ONLY class that knows about both the network and the cache.
 * The domain layer only sees IRestaurantRepository.
 */
export class RestaurantRepositoryImpl implements IRestaurantRepository {
  private readonly remote: RestaurantRemoteDataSource | RestaurantMockDataSource;
  private readonly local: RestaurantLocalDataSource;

  constructor(
    httpClient: IHttpClient,
    storage: IStorageService,
    private readonly connectivity: IConnectivityService,
    private readonly config: IAppConfig,
  ) {
    // Use mock data source in development to avoid needing a real backend
    this.remote =
      config.environment.toString() === 'development'
        ? new RestaurantMockDataSource()
        : new RestaurantRemoteDataSource(httpClient);

    this.local = new RestaurantLocalDataSource(storage);
  }

  async getRestaurants(params: RestaurantSearchParams): Promise<Result<PaginatedRestaurants>> {
    try {
      const isConnected = await this.connectivity.isConnected();

      if (!isConnected) {
        const cached = await this.local.getCachedRestaurants(
          this.config.cache.restaurantListTTLSeconds * 10,
        );
        if (cached) return ok(this.mapPaginatedModel(cached));
        return fail(new NetworkFailure('No internet connection and no cached data available.'));
      }

      const cached = await this.local.getCachedRestaurants(
        this.config.cache.restaurantListTTLSeconds,
      );
      if (cached && !params.filter && !params.query) {
        return ok(this.mapPaginatedModel(cached));
      }

      const model = await this.remote.getRestaurants(params);
      await this.local.cacheRestaurants(model);
      return ok(this.mapPaginatedModel(model));
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async getRestaurantById(id: string): Promise<Result<Restaurant>> {
    try {
      const isConnected = await this.connectivity.isConnected();

      if (!isConnected) {
        const cached = await this.local.getCachedRestaurantById(
          id,
          this.config.cache.restaurantDetailTTLSeconds * 10,
        );
        if (cached) return ok(restaurantModelToDomain(cached));
        return fail(new NetworkFailure('No internet connection and no cached data available.'));
      }

      const cached = await this.local.getCachedRestaurantById(
        id,
        this.config.cache.restaurantDetailTTLSeconds,
      );
      if (cached) return ok(restaurantModelToDomain(cached));

      const model = await this.remote.getRestaurantById(id);
      await this.local.cacheRestaurantById(id, model);
      return ok(restaurantModelToDomain(model));
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async searchRestaurants(
    query: string,
    params?: RestaurantSearchParams,
  ): Promise<Result<PaginatedRestaurants>> {
    try {
      const model = await this.remote.searchRestaurants(query, params);
      return ok(this.mapPaginatedModel(model));
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  async getCuisineTypes(): Promise<Result<string[]>> {
    try {
      const types = await this.remote.getCuisineTypes();
      return ok(types);
    } catch (error) {
      return fail(mapExceptionToFailure(error));
    }
  }

  private mapPaginatedModel(model: PaginatedRestaurantsModel): PaginatedRestaurants {
    return {
      items: model.items.map(restaurantModelToDomain),
      totalCount: model.total_count,
      page: model.page,
      pageSize: model.page_size,
      hasNextPage: model.has_next_page,
    };
  }
}
