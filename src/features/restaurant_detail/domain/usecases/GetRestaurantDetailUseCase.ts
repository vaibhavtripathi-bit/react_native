import {Result} from '../../../../core/error/Result';
import {Restaurant} from '../../../restaurant_list/domain/entities/Restaurant';
import {IRestaurantRepository} from '../../../restaurant_list/domain/repositories/IRestaurantRepository';

/**
 * GetRestaurantDetailUseCase — fetches full restaurant details including menu.
 *
 * Reuses IRestaurantRepository since restaurant detail is part of the same
 * data domain. The menu is embedded in the restaurant detail response.
 */
export class GetRestaurantDetailUseCase {
  constructor(private readonly repository: IRestaurantRepository) {}

  async execute(restaurantId: string): Promise<Result<Restaurant>> {
    return this.repository.getRestaurantById(restaurantId);
  }
}
