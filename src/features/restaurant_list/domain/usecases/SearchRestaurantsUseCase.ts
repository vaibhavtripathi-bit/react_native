import {Result} from '../../../../core/error/Result';
import {ValidationFailure} from '../../../../core/error/Failures';
import {fail} from '../../../../core/error/Result';
import {PaginatedRestaurants} from '../entities/Restaurant';
import {IRestaurantRepository} from '../repositories/IRestaurantRepository';

export interface SearchParams {
  query: string;
  page?: number;
  pageSize?: number;
}

/**
 * SearchRestaurantsUseCase — searches restaurants by name or cuisine.
 *
 * Business rule: query must be at least 2 characters.
 * This validation lives in the use case (domain layer), not the UI.
 */
export class SearchRestaurantsUseCase {
  constructor(private readonly repository: IRestaurantRepository) {}

  async execute(params: SearchParams): Promise<Result<PaginatedRestaurants>> {
    if (params.query.trim().length < 2) {
      return fail(new ValidationFailure('Search query must be at least 2 characters.', 'query'));
    }

    return this.repository.searchRestaurants(params.query.trim(), {
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 20,
    });
  }
}
