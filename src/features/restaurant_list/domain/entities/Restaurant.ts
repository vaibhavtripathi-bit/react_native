/**
 * Restaurant — the core domain entity.
 *
 * This is a pure TypeScript interface with NO dependencies on any framework,
 * library, or data source. It represents the business concept of a restaurant.
 *
 * Domain entities are the most stable layer — they change only when
 * business rules change, never because of API or UI changes.
 */
export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisineType: string[];
  rating: number;
  reviewCount: number;
  deliveryTimeMin: number;
  deliveryTimeMax: number;
  deliveryFee: number;
  minimumOrder: number;
  imageUrl: string;
  address: RestaurantAddress;
  isOpen: boolean;
  isFeatured: boolean;
  tags: string[];
  priceRange: PriceRange;
}

export interface RestaurantAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
}

export type PriceRange = '$' | '$$' | '$$$' | '$$$$';

export interface RestaurantFilter {
  cuisineType?: string;
  maxDeliveryFee?: number;
  minRating?: number;
  priceRange?: PriceRange;
  isOpenNow?: boolean;
  maxDeliveryTime?: number;
}

export interface RestaurantSearchParams {
  query?: string;
  filter?: RestaurantFilter;
  page?: number;
  pageSize?: number;
}

export interface PaginatedRestaurants {
  items: Restaurant[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
