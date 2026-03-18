import {useEffect, useMemo, useRef} from 'react';
import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {createRestaurantListStore} from '../store/restaurantListStore';
import {GetRestaurantsUseCase} from '../../domain/usecases/GetRestaurantsUseCase';
import {SearchRestaurantsUseCase} from '../../domain/usecases/SearchRestaurantsUseCase';

/**
 * useRestaurantList — the primary hook for the Restaurant List screen.
 *
 * Creates the Zustand store with injected use cases on first render.
 * The store is memoized so it's not recreated on re-renders.
 * Triggers initial data load on mount.
 */
export function useRestaurantList() {
  const storeRef = useRef<ReturnType<typeof createRestaurantListStore> | null>(null);

  if (!storeRef.current) {
    const getRestaurantsUseCase = serviceLocator.resolve<GetRestaurantsUseCase>(
      ServiceTokens.GetRestaurantsUseCase,
    );
    const searchRestaurantsUseCase = serviceLocator.resolve<SearchRestaurantsUseCase>(
      ServiceTokens.SearchRestaurantsUseCase,
    );
    storeRef.current = createRestaurantListStore(getRestaurantsUseCase, searchRestaurantsUseCase);
  }

  const store = storeRef.current;
  const state = store();

  useEffect(() => {
    if (state.status === 'idle') {
      state.loadRestaurants();
    }
  }, [state]);

  return state;
}
