import {create} from 'zustand';
import {immer} from 'zustand/middleware/immer';
import {Restaurant, RestaurantFilter, PaginatedRestaurants} from '../../domain/entities/Restaurant';
import {Failure} from '../../../../core/error/Failures';

/**
 * RestaurantListState — the complete state shape for the restaurant list feature.
 *
 * Using Zustand with Immer middleware:
 * - Zustand: minimal boilerplate, no Provider needed, React-first
 * - Immer: allows "mutating" state in reducers while keeping immutability
 *
 * State is split into: data, UI state, and actions.
 */

type LoadingStatus = 'idle' | 'loading' | 'refreshing' | 'loadingMore' | 'success' | 'error';

interface RestaurantListState {
  // Data
  restaurants: Restaurant[];
  cuisineTypes: string[];
  totalCount: number;
  currentPage: number;
  hasNextPage: boolean;

  // UI State
  status: LoadingStatus;
  failure: Failure | null;
  searchQuery: string;
  activeFilter: RestaurantFilter | null;
  isSearchMode: boolean;

  // Actions
  loadRestaurants: () => Promise<void>;
  refreshRestaurants: () => Promise<void>;
  loadMoreRestaurants: () => Promise<void>;
  searchRestaurants: (query: string) => Promise<void>;
  applyFilter: (filter: RestaurantFilter | null) => Promise<void>;
  clearSearch: () => void;
  loadCuisineTypes: () => Promise<void>;
}

/**
 * Factory function so the store can be created with injected use cases.
 * This makes the store fully testable by injecting mock use cases.
 */
export function createRestaurantListStore(
  getRestaurantsUseCase: {execute: (params?: object) => Promise<import('../../../../core/error/Result').Result<PaginatedRestaurants>>},
  searchRestaurantsUseCase: {execute: (params: {query: string; page?: number}) => Promise<import('../../../../core/error/Result').Result<PaginatedRestaurants>>},
) {
  return create<RestaurantListState>()(
    immer((set, get) => ({
      restaurants: [],
      cuisineTypes: [],
      totalCount: 0,
      currentPage: 1,
      hasNextPage: false,
      status: 'idle',
      failure: null,
      searchQuery: '',
      activeFilter: null,
      isSearchMode: false,

      loadRestaurants: async () => {
        set(state => {
          state.status = 'loading';
          state.failure = null;
        });

        const result = await getRestaurantsUseCase.execute({
          filter: get().activeFilter ?? undefined,
          page: 1,
        });

        if (result.isSuccess()) {
          const data = result.getValue();
          set(state => {
            state.restaurants = data.items;
            state.totalCount = data.totalCount;
            state.currentPage = 1;
            state.hasNextPage = data.hasNextPage;
            state.status = 'success';
          });
        } else {
          set(state => {
            state.failure = result.getFailure();
            state.status = 'error';
          });
        }
      },

      refreshRestaurants: async () => {
        set(state => {
          state.status = 'refreshing';
          state.failure = null;
        });

        const result = await getRestaurantsUseCase.execute({
          filter: get().activeFilter ?? undefined,
          page: 1,
        });

        if (result.isSuccess()) {
          const data = result.getValue();
          set(state => {
            state.restaurants = data.items;
            state.totalCount = data.totalCount;
            state.currentPage = 1;
            state.hasNextPage = data.hasNextPage;
            state.status = 'success';
          });
        } else {
          set(state => {
            state.failure = result.getFailure();
            state.status = 'error';
          });
        }
      },

      loadMoreRestaurants: async () => {
        const {hasNextPage, status, currentPage} = get();
        if (!hasNextPage || status === 'loadingMore') return;

        set(state => {
          state.status = 'loadingMore';
        });

        const nextPage = currentPage + 1;
        const result = await getRestaurantsUseCase.execute({
          filter: get().activeFilter ?? undefined,
          page: nextPage,
        });

        if (result.isSuccess()) {
          const data = result.getValue();
          set(state => {
            state.restaurants.push(...data.items);
            state.currentPage = nextPage;
            state.hasNextPage = data.hasNextPage;
            state.status = 'success';
          });
        } else {
          set(state => {
            state.status = 'success';
          });
        }
      },

      searchRestaurants: async (query: string) => {
        set(state => {
          state.searchQuery = query;
          state.isSearchMode = true;
          state.status = 'loading';
        });

        if (!query.trim()) {
          get().clearSearch();
          return;
        }

        const result = await searchRestaurantsUseCase.execute({query});

        if (result.isSuccess()) {
          const data = result.getValue();
          set(state => {
            state.restaurants = data.items;
            state.totalCount = data.totalCount;
            state.hasNextPage = false;
            state.status = 'success';
          });
        } else {
          set(state => {
            state.failure = result.getFailure();
            state.status = 'error';
          });
        }
      },

      applyFilter: async (filter: RestaurantFilter | null) => {
        set(state => {
          state.activeFilter = filter;
          state.isSearchMode = false;
          state.searchQuery = '';
        });
        await get().loadRestaurants();
      },

      clearSearch: () => {
        set(state => {
          state.searchQuery = '';
          state.isSearchMode = false;
          state.status = 'idle';
        });
        get().loadRestaurants();
      },

      loadCuisineTypes: async () => {
        // Cuisine types loaded separately — no loading state needed
      },
    })),
  );
}

export type RestaurantListStore = ReturnType<typeof createRestaurantListStore>;
