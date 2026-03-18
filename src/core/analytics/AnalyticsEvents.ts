/**
 * AnalyticsEvents — all analytics event name constants.
 *
 * Using constants prevents typos and makes it easy to audit
 * what events are tracked across the app.
 */
export const AnalyticsEvents = {
  // Restaurant List
  restaurantListViewed: 'restaurant_list_viewed',
  restaurantSearched: 'restaurant_searched',
  restaurantFiltered: 'restaurant_filtered',
  restaurantCardTapped: 'restaurant_card_tapped',

  // Restaurant Detail
  restaurantDetailViewed: 'restaurant_detail_viewed',
  menuItemViewed: 'menu_item_viewed',
  menuItemAddedToCart: 'menu_item_added_to_cart',

  // Cart
  cartViewed: 'cart_viewed',
  cartItemRemoved: 'cart_item_removed',
  cartItemQuantityChanged: 'cart_item_quantity_changed',
  cartCleared: 'cart_cleared',
  checkoutStarted: 'checkout_started',

  // Order
  orderPlaced: 'order_placed',
  orderConfirmed: 'order_confirmed',
  orderFailed: 'order_failed',
  orderHistoryViewed: 'order_history_viewed',
  orderDetailViewed: 'order_detail_viewed',
} as const;

export type AnalyticsEvent = (typeof AnalyticsEvents)[keyof typeof AnalyticsEvents];
