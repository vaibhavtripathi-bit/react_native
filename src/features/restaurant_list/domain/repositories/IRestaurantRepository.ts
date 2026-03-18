import {Result} from '../../../../core/error/Result';
import {
  PaginatedRestaurants,
  Restaurant,
  RestaurantSearchParams,
} from '../entities/Restaurant';

/**
 * IRestaurantRepository — the domain-layer contract for restaurant data.
 *
 * The domain layer defines WHAT data it needs; the data layer decides HOW to get it.
 * This inversion (Dependency Inversion Principle) means the domain never imports
 * from the data layer — only the data layer imports from the domain.
 *
 * All methods return Result<T> — no exceptions cross this boundary.
 */
export interface IRestaurantRepository {
  getRestaurants(params: RestaurantSearchParams): Promise<Result<PaginatedRestaurants>>;
  getRestaurantById(id: string): Promise<Result<Restaurant>>;
  searchRestaurants(query: string, params?: RestaurantSearchParams): Promise<Result<PaginatedRestaurants>>;
  getCuisineTypes(): Promise<Result<string[]>>;
}
