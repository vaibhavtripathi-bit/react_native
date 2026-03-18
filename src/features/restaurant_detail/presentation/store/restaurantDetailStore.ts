import {create} from 'zustand';
import {immer} from 'zustand/middleware/immer';
import {Restaurant} from '../../../restaurant_list/domain/entities/Restaurant';
import {RestaurantMenu} from '../../domain/entities/MenuItem';
import {Failure} from '../../../../core/error/Failures';
import {GetRestaurantDetailUseCase} from '../../domain/usecases/GetRestaurantDetailUseCase';
import {MenuMockDataSource} from '../../data/datasources/MenuMockDataSource';

type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';

interface RestaurantDetailState {
  restaurant: Restaurant | null;
  menu: RestaurantMenu | null;
  status: LoadingStatus;
  failure: Failure | null;
  activeCategory: string | null;

  loadDetail: (restaurantId: string) => Promise<void>;
  setActiveCategory: (category: string) => void;
}

export function createRestaurantDetailStore(
  getRestaurantDetailUseCase: GetRestaurantDetailUseCase,
) {
  const menuDataSource = new MenuMockDataSource();

  return create<RestaurantDetailState>()(
    immer((set, _get) => ({
      restaurant: null,
      menu: null,
      status: 'idle',
      failure: null,
      activeCategory: null,

      loadDetail: async (restaurantId: string) => {
        set(state => {
          state.status = 'loading';
          state.failure = null;
        });

        const [restaurantResult, menu] = await Promise.allSettled([
          getRestaurantDetailUseCase.execute(restaurantId),
          menuDataSource.getMenu(restaurantId),
        ]);

        if (restaurantResult.status === 'fulfilled' && restaurantResult.value.isSuccess()) {
          const restaurant = restaurantResult.value.getValue();
          const menuData = menu.status === 'fulfilled' ? menu.value : null;

          set(state => {
            state.restaurant = restaurant;
            state.menu = menuData;
            state.activeCategory = menuData?.categories[0]?.name ?? null;
            state.status = 'success';
          });
        } else {
          const failure =
            restaurantResult.status === 'fulfilled' && restaurantResult.value.isFailure()
              ? restaurantResult.value.getFailure()
              : null;

          set(state => {
            state.failure = failure;
            state.status = 'error';
          });
        }
      },

      setActiveCategory: (category: string) => {
        set(state => {
          state.activeCategory = category;
        });
      },
    })),
  );
}
