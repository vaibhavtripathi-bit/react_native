import {RestaurantMenu, MenuItem} from '../../domain/entities/MenuItem';

/**
 * MenuMockDataSource — provides mock menu data keyed by restaurant ID.
 */

function makeItem(
  id: string,
  restaurantId: string,
  name: string,
  description: string,
  price: number,
  category: string,
  imageUrl: string,
  extras: Partial<MenuItem> = {},
): MenuItem {
  return {
    id,
    restaurantId,
    name,
    description,
    price,
    imageUrl,
    category,
    isAvailable: true,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    allergens: [],
    customizations: [],
    ...extras,
  };
}

const MOCK_MENUS: Record<string, RestaurantMenu> = {
  '1': {
    restaurantId: '1',
    categories: [
      {
        name: 'Starters',
        items: [
          makeItem('1-s1', '1', 'Bruschetta', 'Toasted bread with tomatoes and basil', 8.99, 'Starters',
            'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400',
            {isVegetarian: true}),
          makeItem('1-s2', '1', 'Calamari Fritti', 'Crispy fried squid with marinara', 12.99, 'Starters',
            'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400'),
        ],
      },
      {
        name: 'Pasta',
        items: [
          makeItem('1-p1', '1', 'Spaghetti Carbonara', 'Classic Roman pasta with egg, pecorino, and guanciale', 18.99, 'Pasta',
            'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400'),
          makeItem('1-p2', '1', 'Penne Arrabbiata', 'Spicy tomato sauce with garlic and chili', 16.99, 'Pasta',
            'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400',
            {isVegetarian: true, isVegan: true}),
          makeItem('1-p3', '1', 'Fettuccine Alfredo', 'Creamy butter and parmesan sauce', 17.99, 'Pasta',
            'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=400',
            {isVegetarian: true}),
        ],
      },
      {
        name: 'Mains',
        items: [
          makeItem('1-m1', '1', 'Osso Buco', 'Braised veal shanks with gremolata and risotto', 32.99, 'Mains',
            'https://images.unsplash.com/photo-1544025162-d76694265947?w=400'),
          makeItem('1-m2', '1', 'Branzino al Forno', 'Oven-baked sea bass with lemon and herbs', 28.99, 'Mains',
            'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400',
            {isGlutenFree: true}),
        ],
      },
    ],
  },
  '2': {
    restaurantId: '2',
    categories: [
      {
        name: 'Sushi Rolls',
        items: [
          makeItem('2-r1', '2', 'California Roll', 'Crab, avocado, cucumber (8 pcs)', 12.99, 'Sushi Rolls',
            'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400'),
          makeItem('2-r2', '2', 'Spicy Tuna Roll', 'Tuna, spicy mayo, cucumber (8 pcs)', 14.99, 'Sushi Rolls',
            'https://images.unsplash.com/photo-1617196034099-5b4f7b8b1f3f?w=400'),
          makeItem('2-r3', '2', 'Dragon Roll', 'Shrimp tempura topped with avocado (8 pcs)', 16.99, 'Sushi Rolls',
            'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400'),
        ],
      },
      {
        name: 'Ramen',
        items: [
          makeItem('2-n1', '2', 'Tonkotsu Ramen', 'Rich pork bone broth with chashu and soft egg', 16.99, 'Ramen',
            'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400'),
          makeItem('2-n2', '2', 'Miso Ramen', 'Hearty miso broth with corn and butter', 15.99, 'Ramen',
            'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400'),
        ],
      },
    ],
  },
  '3': {
    restaurantId: '3',
    categories: [
      {
        name: 'Burgers',
        items: [
          makeItem('3-b1', '3', 'Classic Smash Burger', 'Double smashed patty, American cheese, pickles', 14.99, 'Burgers',
            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
            {customizations: [{id: 'c1', name: 'Add-ons', required: false, options: [
              {id: 'o1', name: 'Extra Patty', additionalPrice: 4.00},
              {id: 'o2', name: 'Bacon', additionalPrice: 2.00},
              {id: 'o3', name: 'Avocado', additionalPrice: 1.50},
            ]}]}),
          makeItem('3-b2', '3', 'BBQ Bacon Burger', 'Smoky BBQ sauce, crispy bacon, onion rings', 16.99, 'Burgers',
            'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400'),
          makeItem('3-b3', '3', 'Veggie Burger', 'Black bean patty with roasted peppers', 13.99, 'Burgers',
            'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400',
            {isVegetarian: true, isVegan: true}),
        ],
      },
      {
        name: 'Sides',
        items: [
          makeItem('3-s1', '3', 'Truffle Fries', 'Crispy fries with truffle oil and parmesan', 6.99, 'Sides',
            'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
            {isVegetarian: true}),
          makeItem('3-s2', '3', 'Onion Rings', 'Beer-battered crispy onion rings', 5.99, 'Sides',
            'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400',
            {isVegetarian: true}),
        ],
      },
    ],
  },
};

export class MenuMockDataSource {
  async getMenu(restaurantId: string): Promise<RestaurantMenu> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return MOCK_MENUS[restaurantId] ?? {restaurantId, categories: []};
  }
}
