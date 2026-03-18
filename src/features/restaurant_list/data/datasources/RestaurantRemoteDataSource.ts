import {IHttpClient} from '../../../../core/network/IHttpClient';
import {ApiEndpoints} from '../../../../core/network/ApiEndpoints';
import {PaginatedRestaurantsModel, RestaurantModel} from '../models/RestaurantModel';
import {RestaurantSearchParams} from '../../domain/entities/Restaurant';

/**
 * RestaurantRemoteDataSource — fetches restaurant data from the API.
 *
 * This class ONLY deals with HTTP calls and raw model types.
 * It throws AppExceptions (not Failures) — the repository catches them.
 * It has NO knowledge of caching, business rules, or UI.
 */
export class RestaurantRemoteDataSource {
  constructor(private readonly httpClient: IHttpClient) {}

  async getRestaurants(params: RestaurantSearchParams): Promise<PaginatedRestaurantsModel> {
    const response = await this.httpClient.get<PaginatedRestaurantsModel>(
      ApiEndpoints.restaurants.list,
      {
        params: {
          page: params.page ?? 1,
          page_size: params.pageSize ?? 20,
          cuisine_type: params.filter?.cuisineType,
          min_rating: params.filter?.minRating,
          max_delivery_fee: params.filter?.maxDeliveryFee,
          price_range: params.filter?.priceRange,
          is_open: params.filter?.isOpenNow,
        },
      },
    );
    return response.data;
  }

  async getRestaurantById(id: string): Promise<RestaurantModel> {
    const response = await this.httpClient.get<RestaurantModel>(
      ApiEndpoints.restaurants.detail(id),
    );
    return response.data;
  }

  async searchRestaurants(
    query: string,
    params?: RestaurantSearchParams,
  ): Promise<PaginatedRestaurantsModel> {
    const response = await this.httpClient.get<PaginatedRestaurantsModel>(
      ApiEndpoints.restaurants.search,
      {
        params: {
          q: query,
          page: params?.page ?? 1,
          page_size: params?.pageSize ?? 20,
        },
      },
    );
    return response.data;
  }

  async getCuisineTypes(): Promise<string[]> {
    const response = await this.httpClient.get<{cuisine_types: string[]}>('/cuisine-types');
    return response.data.cuisine_types;
  }
}
