/**
 * ServiceTokens — string constants used as DI keys.
 *
 * Centralizing tokens here prevents typo bugs and makes it easy
 * to see all registered services at a glance.
 */
export const ServiceTokens = {
  // Infrastructure
  HttpClient: 'IHttpClient',
  StorageService: 'IStorageService',
  SecureStorageService: 'ISecureStorageService',
  LoggerService: 'ILoggerService',
  AnalyticsService: 'IAnalyticsService',
  CrashReportingService: 'ICrashReportingService',
  ConnectivityService: 'IConnectivityService',
  NavigationService: 'INavigationService',

  // Repositories
  RestaurantRepository: 'IRestaurantRepository',
  CartRepository: 'ICartRepository',
  OrderRepository: 'IOrderRepository',

  // Use Cases — Restaurant
  GetRestaurantsUseCase: 'GetRestaurantsUseCase',
  SearchRestaurantsUseCase: 'SearchRestaurantsUseCase',
  GetRestaurantDetailUseCase: 'GetRestaurantDetailUseCase',

  // Use Cases — Cart
  GetCartUseCase: 'GetCartUseCase',
  AddToCartUseCase: 'AddToCartUseCase',
  RemoveFromCartUseCase: 'RemoveFromCartUseCase',
  UpdateCartItemUseCase: 'UpdateCartItemUseCase',
  ClearCartUseCase: 'ClearCartUseCase',

  // Use Cases — Order
  PlaceOrderUseCase: 'PlaceOrderUseCase',
  GetOrderHistoryUseCase: 'GetOrderHistoryUseCase',
} as const;

export type ServiceToken = (typeof ServiceTokens)[keyof typeof ServiceTokens];
