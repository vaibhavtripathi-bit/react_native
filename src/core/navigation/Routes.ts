/**
 * Routes — all screen name constants and their parameter types.
 *
 * Centralizing routes prevents string typos and enables type-safe navigation.
 * Each screen's params are typed so TypeScript catches missing/wrong params at compile time.
 */

export const Routes = {
  // Root
  Splash: 'Splash',

  // Main Tab Navigator
  MainTabs: 'MainTabs',
  RestaurantListTab: 'RestaurantListTab',
  CartTab: 'CartTab',
  OrderHistoryTab: 'OrderHistoryTab',

  // Restaurant Stack
  RestaurantList: 'RestaurantList',
  RestaurantDetail: 'RestaurantDetail',

  // Cart Stack
  Cart: 'Cart',
  Checkout: 'Checkout',

  // Order Stack
  OrderConfirmation: 'OrderConfirmation',
  OrderHistory: 'OrderHistory',
  OrderDetail: 'OrderDetail',
} as const;

export type RouteName = (typeof Routes)[keyof typeof Routes];

/**
 * Type-safe parameter map for each screen.
 * Screens with no params use undefined.
 */
export type RootStackParamList = {
  [Routes.Splash]: undefined;
  [Routes.MainTabs]: undefined;
  [Routes.RestaurantList]: undefined;
  [Routes.RestaurantDetail]: {restaurantId: string; restaurantName: string};
  [Routes.Cart]: undefined;
  [Routes.Checkout]: undefined;
  [Routes.OrderConfirmation]: {orderId: string};
  [Routes.OrderHistory]: undefined;
  [Routes.OrderDetail]: {orderId: string};
};

export type MainTabParamList = {
  [Routes.RestaurantListTab]: undefined;
  [Routes.CartTab]: undefined;
  [Routes.OrderHistoryTab]: undefined;
};
