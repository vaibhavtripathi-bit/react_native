import {Restaurant, RestaurantAddress, PriceRange} from '../../domain/entities/Restaurant';

/**
 * RestaurantModel — the data transfer object (DTO) for API responses.
 *
 * The model mirrors the API JSON structure exactly.
 * It is converted to the domain entity (Restaurant) via toDomain().
 *
 * Why separate model and entity?
 * - API field names (snake_case) differ from domain names (camelCase)
 * - API may include fields the domain doesn't need
 * - Domain entity is stable; model can change with API versions
 */
export interface RestaurantModel {
  id: string;
  name: string;
  description: string;
  cuisine_types: string[];
  rating: number;
  review_count: number;
  delivery_time_min: number;
  delivery_time_max: number;
  delivery_fee: number;
  minimum_order: number;
  image_url: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip_code: string;
    latitude: number;
    longitude: number;
  };
  is_open: boolean;
  is_featured: boolean;
  tags: string[];
  price_range: string;
}

export interface PaginatedRestaurantsModel {
  items: RestaurantModel[];
  total_count: number;
  page: number;
  page_size: number;
  has_next_page: boolean;
}

export function restaurantModelToDomain(model: RestaurantModel): Restaurant {
  return {
    id: model.id,
    name: model.name,
    description: model.description,
    cuisineType: model.cuisine_types,
    rating: model.rating,
    reviewCount: model.review_count,
    deliveryTimeMin: model.delivery_time_min,
    deliveryTimeMax: model.delivery_time_max,
    deliveryFee: model.delivery_fee,
    minimumOrder: model.minimum_order,
    imageUrl: model.image_url,
    address: {
      street: model.address.street,
      city: model.address.city,
      state: model.address.state,
      zipCode: model.address.zip_code,
      latitude: model.address.latitude,
      longitude: model.address.longitude,
    } as RestaurantAddress,
    isOpen: model.is_open,
    isFeatured: model.is_featured,
    tags: model.tags,
    priceRange: (model.price_range as PriceRange) ?? '$',
  };
}
