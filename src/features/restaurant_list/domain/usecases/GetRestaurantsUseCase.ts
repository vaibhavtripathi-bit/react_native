import {Result} from '../../../../core/error/Result';
import {PaginatedRestaurants, RestaurantSearchParams} from '../entities/Restaurant';
import {IRestaurantRepository} from '../repositories/IRestaurantRepository';

/**
 * GetRestaurantsUseCase — retrieves a paginated list of restaurants.
 *
 * Use cases encapsulate a single business operation.
 * They orchestrate repositories but contain NO UI or data-source logic.
 *
 * Why a use case instead of calling the repository directly?
 * - Single place to add business rules (e.g., "don't show closed restaurants after 10pm")
 * - Independently testable without UI or network
 * - Clear intent: the name describes exactly what the operation does
 */
export class GetRestaurantsUseCase {
  constructor(private readonly repository: IRestaurantRepository) {}

  async execute(params: RestaurantSearchParams = {}): Promise<Result<PaginatedRestaurants>> {
    return this.repository.getRestaurants({
      page: 1,
      pageSize: 20,
      ...params,
    });
  }
}
