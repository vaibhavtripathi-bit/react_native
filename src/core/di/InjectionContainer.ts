import {serviceLocator} from './ServiceLocator';
import {ServiceTokens} from './ServiceTokens';
import {appConfig} from '../config/AppConfig';

/**
 * InjectionContainer — the single place where all dependencies are wired.
 *
 * Call initializeDependencies() once at app startup (in index.js before rendering).
 * Order matters: infrastructure first, then repositories, then use cases.
 *
 * To swap an implementation (e.g., replace mock HTTP with real Axios):
 * change only this file — nothing else in the codebase needs to change.
 */
export async function initializeDependencies(): Promise<void> {
  await registerInfrastructure();
  registerRepositories();
  registerUseCases();
}

async function registerInfrastructure(): Promise<void> {
  // Logger — registered first so everything else can use it
  const {ConsoleLoggerService} = await import('../logging/ConsoleLoggerService');
  serviceLocator.register(ServiceTokens.LoggerService, () => new ConsoleLoggerService(appConfig));

  // Analytics
  const {NoOpAnalyticsService} = await import('../analytics/NoOpAnalyticsService');
  serviceLocator.register(
    ServiceTokens.AnalyticsService,
    () => new NoOpAnalyticsService(serviceLocator.resolve(ServiceTokens.LoggerService)),
  );

  // Crash Reporting
  const {NoOpCrashReportingService} = await import('../analytics/NoOpCrashReportingService');
  serviceLocator.register(
    ServiceTokens.CrashReportingService,
    () => new NoOpCrashReportingService(),
  );

  // Storage
  const {AsyncStorageService} = await import('../storage/AsyncStorageService');
  serviceLocator.register(ServiceTokens.StorageService, () => new AsyncStorageService());

  const {KeychainStorageService} = await import('../storage/KeychainStorageService');
  serviceLocator.register(ServiceTokens.SecureStorageService, () => new KeychainStorageService());

  // Connectivity
  const {NetInfoConnectivityService} = await import('../network/NetInfoConnectivityService');
  serviceLocator.register(
    ServiceTokens.ConnectivityService,
    () => new NetInfoConnectivityService(),
  );

  // HTTP Client
  const {AxiosHttpClient} = await import('../network/AxiosHttpClient');
  serviceLocator.register(
    ServiceTokens.HttpClient,
    () =>
      new AxiosHttpClient(
        appConfig,
        serviceLocator.resolve(ServiceTokens.LoggerService),
        serviceLocator.resolve(ServiceTokens.ConnectivityService),
      ),
  );
}

function registerRepositories(): void {
  // Repositories are registered lazily — imported inline to avoid circular deps
  serviceLocator.register(ServiceTokens.RestaurantRepository, () => {
    const {RestaurantRepositoryImpl} = require('../../features/restaurant_list/data/repositories/RestaurantRepositoryImpl');
    return new RestaurantRepositoryImpl(
      serviceLocator.resolve(ServiceTokens.HttpClient),
      serviceLocator.resolve(ServiceTokens.StorageService),
      serviceLocator.resolve(ServiceTokens.ConnectivityService),
      appConfig,
    );
  });

  serviceLocator.register(ServiceTokens.CartRepository, () => {
    const {CartRepositoryImpl} = require('../../features/cart/data/repositories/CartRepositoryImpl');
    return new CartRepositoryImpl(serviceLocator.resolve(ServiceTokens.StorageService));
  });

  serviceLocator.register(ServiceTokens.OrderRepository, () => {
    const {OrderRepositoryImpl} = require('../../features/order/data/repositories/OrderRepositoryImpl');
    return new OrderRepositoryImpl(
      serviceLocator.resolve(ServiceTokens.HttpClient),
      serviceLocator.resolve(ServiceTokens.StorageService),
    );
  });
}

function registerUseCases(): void {
  serviceLocator.register(ServiceTokens.GetRestaurantsUseCase, () => {
    const {GetRestaurantsUseCase} = require('../../features/restaurant_list/domain/usecases/GetRestaurantsUseCase');
    return new GetRestaurantsUseCase(serviceLocator.resolve(ServiceTokens.RestaurantRepository));
  });

  serviceLocator.register(ServiceTokens.SearchRestaurantsUseCase, () => {
    const {SearchRestaurantsUseCase} = require('../../features/restaurant_list/domain/usecases/SearchRestaurantsUseCase');
    return new SearchRestaurantsUseCase(serviceLocator.resolve(ServiceTokens.RestaurantRepository));
  });

  serviceLocator.register(ServiceTokens.GetRestaurantDetailUseCase, () => {
    const {GetRestaurantDetailUseCase} = require('../../features/restaurant_detail/domain/usecases/GetRestaurantDetailUseCase');
    return new GetRestaurantDetailUseCase(
      serviceLocator.resolve(ServiceTokens.RestaurantRepository),
    );
  });

  serviceLocator.register(ServiceTokens.GetCartUseCase, () => {
    const {GetCartUseCase} = require('../../features/cart/domain/usecases/GetCartUseCase');
    return new GetCartUseCase(serviceLocator.resolve(ServiceTokens.CartRepository));
  });

  serviceLocator.register(ServiceTokens.AddToCartUseCase, () => {
    const {AddToCartUseCase} = require('../../features/cart/domain/usecases/AddToCartUseCase');
    return new AddToCartUseCase(serviceLocator.resolve(ServiceTokens.CartRepository));
  });

  serviceLocator.register(ServiceTokens.RemoveFromCartUseCase, () => {
    const {RemoveFromCartUseCase} = require('../../features/cart/domain/usecases/RemoveFromCartUseCase');
    return new RemoveFromCartUseCase(serviceLocator.resolve(ServiceTokens.CartRepository));
  });

  serviceLocator.register(ServiceTokens.UpdateCartItemUseCase, () => {
    const {UpdateCartItemUseCase} = require('../../features/cart/domain/usecases/UpdateCartItemUseCase');
    return new UpdateCartItemUseCase(serviceLocator.resolve(ServiceTokens.CartRepository));
  });

  serviceLocator.register(ServiceTokens.ClearCartUseCase, () => {
    const {ClearCartUseCase} = require('../../features/cart/domain/usecases/ClearCartUseCase');
    return new ClearCartUseCase(serviceLocator.resolve(ServiceTokens.CartRepository));
  });

  serviceLocator.register(ServiceTokens.PlaceOrderUseCase, () => {
    const {PlaceOrderUseCase} = require('../../features/order/domain/usecases/PlaceOrderUseCase');
    return new PlaceOrderUseCase(
      serviceLocator.resolve(ServiceTokens.OrderRepository),
      serviceLocator.resolve(ServiceTokens.CartRepository),
    );
  });

  serviceLocator.register(ServiceTokens.GetOrderHistoryUseCase, () => {
    const {GetOrderHistoryUseCase} = require('../../features/order/domain/usecases/GetOrderHistoryUseCase');
    return new GetOrderHistoryUseCase(serviceLocator.resolve(ServiceTokens.OrderRepository));
  });
}
