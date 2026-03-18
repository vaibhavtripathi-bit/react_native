/**
 * ApiEndpoints — all API path constants in one place.
 *
 * Never hardcode URL strings in data sources.
 * Using constants here makes refactoring and API versioning easy.
 */
export const ApiEndpoints = {
  restaurants: {
    list: '/restaurants',
    detail: (id: string) => `/restaurants/${id}`,
    search: '/restaurants/search',
    menu: (id: string) => `/restaurants/${id}/menu`,
  },
  orders: {
    place: '/orders',
    history: '/orders/history',
    detail: (id: string) => `/orders/${id}`,
    cancel: (id: string) => `/orders/${id}/cancel`,
  },
  user: {
    profile: '/user/profile',
    addresses: '/user/addresses',
  },
} as const;
