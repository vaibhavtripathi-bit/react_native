/**
 * StorageKeys — all AsyncStorage key constants.
 *
 * Centralizing keys prevents collisions and makes it easy to audit
 * what is stored locally. Prefix by feature for namespacing.
 */
export const StorageKeys = {
  // Cache
  restaurantList: 'cache:restaurant_list',
  restaurantListTimestamp: 'cache:restaurant_list_ts',
  restaurantDetail: (id: string) => `cache:restaurant_detail:${id}`,
  restaurantDetailTimestamp: (id: string) => `cache:restaurant_detail_ts:${id}`,

  // Cart
  cart: 'cart:items',

  // Orders
  orderHistory: 'orders:history',

  // User Preferences
  selectedLanguage: 'prefs:language',
  selectedTheme: 'prefs:theme',
  onboardingComplete: 'prefs:onboarding_complete',
} as const;

/**
 * SecureStorageKeys — keys for react-native-keychain.
 */
export const SecureStorageKeys = {
  authToken: 'auth:token',
  refreshToken: 'auth:refresh_token',
  userId: 'auth:user_id',
} as const;
