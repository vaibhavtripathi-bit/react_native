import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {createCartStore, CartStore} from './cartStore';
import {GetCartUseCase} from '../../domain/usecases/GetCartUseCase';
import {AddToCartUseCase} from '../../domain/usecases/AddToCartUseCase';
import {RemoveFromCartUseCase} from '../../domain/usecases/RemoveFromCartUseCase';
import {UpdateCartItemUseCase} from '../../domain/usecases/UpdateCartItemUseCase';
import {ClearCartUseCase} from '../../domain/usecases/ClearCartUseCase';

/**
 * cartStoreInstance — the global singleton cart store.
 *
 * Created lazily on first access. All hooks that need cart state
 * import this instance directly.
 */
let _instance: CartStore | null = null;

export function getCartStore(): CartStore {
  if (!_instance) {
    _instance = createCartStore({
      getCart: serviceLocator.resolve<GetCartUseCase>(ServiceTokens.GetCartUseCase),
      addToCart: serviceLocator.resolve<AddToCartUseCase>(ServiceTokens.AddToCartUseCase),
      removeFromCart: serviceLocator.resolve<RemoveFromCartUseCase>(ServiceTokens.RemoveFromCartUseCase),
      updateCartItem: serviceLocator.resolve<UpdateCartItemUseCase>(ServiceTokens.UpdateCartItemUseCase),
      clearCart: serviceLocator.resolve<ClearCartUseCase>(ServiceTokens.ClearCartUseCase),
    });
  }
  return _instance;
}

export function resetCartStore(): void {
  _instance = null;
}
