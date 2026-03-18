import {PaginatedRestaurantsModel, RestaurantModel} from '../models/RestaurantModel';
import {RestaurantSearchParams} from '../../domain/entities/Restaurant';

/**
 * RestaurantMockDataSource — returns hardcoded mock data for development/testing.
 *
 * Swap RestaurantRemoteDataSource with this in InjectionContainer to run
 * the app without a real backend. All mock data mirrors the real API shape.
 */

const MOCK_RESTAURANTS: RestaurantModel[] = [
  {
    id: '1',
    name: 'The Golden Fork',
    description: 'Award-winning Italian cuisine with fresh pasta made daily.',
    cuisine_types: ['Italian', 'Mediterranean'],
    rating: 4.8,
    review_count: 1243,
    delivery_time_min: 25,
    delivery_time_max: 40,
    delivery_fee: 2.99,
    minimum_order: 15.0,
    image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    address: {
      street: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zip_code: '94105',
      latitude: 37.7749,
      longitude: -122.4194,
    },
    is_open: true,
    is_featured: true,
    tags: ['Popular', 'Top Rated', 'Pasta'],
    price_range: '$$',
  },
  {
    id: '2',
    name: 'Sakura Garden',
    description: 'Authentic Japanese sushi and ramen in a tranquil setting.',
    cuisine_types: ['Japanese', 'Sushi'],
    rating: 4.6,
    review_count: 892,
    delivery_time_min: 30,
    delivery_time_max: 50,
    delivery_fee: 3.99,
    minimum_order: 20.0,
    image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800',
    address: {
      street: '456 Cherry Blossom Ave',
      city: 'San Francisco',
      state: 'CA',
      zip_code: '94108',
      latitude: 37.7751,
      longitude: -122.4183,
    },
    is_open: true,
    is_featured: false,
    tags: ['Sushi', 'Ramen', 'Healthy'],
    price_range: '$$$',
  },
  {
    id: '3',
    name: 'Burger Republic',
    description: 'Gourmet burgers crafted with locally sourced ingredients.',
    cuisine_types: ['American', 'Burgers'],
    rating: 4.4,
    review_count: 2156,
    delivery_time_min: 15,
    delivery_time_max: 30,
    delivery_fee: 1.99,
    minimum_order: 10.0,
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    address: {
      street: '789 Freedom Blvd',
      city: 'San Francisco',
      state: 'CA',
      zip_code: '94110',
      latitude: 37.7742,
      longitude: -122.4201,
    },
    is_open: true,
    is_featured: true,
    tags: ['Fast Delivery', 'Burgers', 'Comfort Food'],
    price_range: '$',
  },
  {
    id: '4',
    name: 'Spice Route',
    description: 'Authentic Indian curries and tandoor specialties.',
    cuisine_types: ['Indian', 'Curry'],
    rating: 4.7,
    review_count: 678,
    delivery_time_min: 35,
    delivery_time_max: 55,
    delivery_fee: 2.49,
    minimum_order: 18.0,
    image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
    address: {
      street: '321 Curry Lane',
      city: 'San Francisco',
      state: 'CA',
      zip_code: '94112',
      latitude: 37.7738,
      longitude: -122.4215,
    },
    is_open: false,
    is_featured: false,
    tags: ['Spicy', 'Vegetarian Options', 'Curry'],
    price_range: '$$',
  },
  {
    id: '5',
    name: 'Verde Kitchen',
    description: 'Plant-based meals that are as delicious as they are healthy.',
    cuisine_types: ['Vegan', 'Healthy', 'Salads'],
    rating: 4.5,
    review_count: 445,
    delivery_time_min: 20,
    delivery_time_max: 35,
    delivery_fee: 2.99,
    minimum_order: 12.0,
    image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
    address: {
      street: '567 Green St',
      city: 'San Francisco',
      state: 'CA',
      zip_code: '94107',
      latitude: 37.7756,
      longitude: -122.4178,
    },
    is_open: true,
    is_featured: false,
    tags: ['Vegan', 'Healthy', 'Gluten-Free Options'],
    price_range: '$$',
  },
  {
    id: '6',
    name: 'Taco Fiesta',
    description: 'Street-style Mexican tacos and burritos with bold flavors.',
    cuisine_types: ['Mexican', 'Tacos'],
    rating: 4.3,
    review_count: 1876,
    delivery_time_min: 20,
    delivery_time_max: 35,
    delivery_fee: 1.49,
    minimum_order: 8.0,
    image_url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800',
    address: {
      street: '890 Fiesta Rd',
      city: 'San Francisco',
      state: 'CA',
      zip_code: '94103',
      latitude: 37.7765,
      longitude: -122.4165,
    },
    is_open: true,
    is_featured: true,
    tags: ['Tacos', 'Budget Friendly', 'Quick Bites'],
    price_range: '$',
  },
];

export class RestaurantMockDataSource {
  async getRestaurants(params: RestaurantSearchParams): Promise<PaginatedRestaurantsModel> {
    await simulateDelay(600);
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const start = (page - 1) * pageSize;
    const items = MOCK_RESTAURANTS.slice(start, start + pageSize);

    return {
      items,
      total_count: MOCK_RESTAURANTS.length,
      page,
      page_size: pageSize,
      has_next_page: start + pageSize < MOCK_RESTAURANTS.length,
    };
  }

  async getRestaurantById(id: string): Promise<RestaurantModel> {
    await simulateDelay(400);
    const restaurant = MOCK_RESTAURANTS.find(r => r.id === id);
    if (!restaurant) throw new Error(`Restaurant ${id} not found`);
    return restaurant;
  }

  async searchRestaurants(
    query: string,
    params?: RestaurantSearchParams,
  ): Promise<PaginatedRestaurantsModel> {
    await simulateDelay(500);
    const lower = query.toLowerCase();
    const filtered = MOCK_RESTAURANTS.filter(
      r =>
        r.name.toLowerCase().includes(lower) ||
        r.cuisine_types.some(c => c.toLowerCase().includes(lower)) ||
        r.tags.some(t => t.toLowerCase().includes(lower)),
    );

    return {
      items: filtered,
      total_count: filtered.length,
      page: params?.page ?? 1,
      page_size: params?.pageSize ?? 20,
      has_next_page: false,
    };
  }

  async getCuisineTypes(): Promise<string[]> {
    await simulateDelay(200);
    return ['Italian', 'Japanese', 'American', 'Indian', 'Mexican', 'Vegan', 'Mediterranean'];
  }
}

function simulateDelay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
