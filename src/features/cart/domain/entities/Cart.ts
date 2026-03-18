import {MenuItem} from '../../../restaurant_detail/domain/entities/MenuItem';
import {Restaurant} from '../../../restaurant_list/domain/entities/Restaurant';

/**
 * Cart — domain entity representing the user's current cart.
 *
 * Business rules enforced here:
 * - A cart can only contain items from ONE restaurant at a time
 * - Each CartItem tracks quantity and any customizations selected
 */
export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  selectedCustomizations: SelectedCustomization[];
  subtotal: number;
}

export interface SelectedCustomization {
  customizationId: string;
  optionId: string;
  optionName: string;
  additionalPrice: number;
}

export interface Cart {
  restaurantId: string | null;
  restaurantName: string | null;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  itemCount: number;
}

export const EMPTY_CART: Cart = {
  restaurantId: null,
  restaurantName: null,
  items: [],
  subtotal: 0,
  deliveryFee: 0,
  tax: 0,
  total: 0,
  itemCount: 0,
};

export function calculateCartTotals(
  items: CartItem[],
  deliveryFee: number,
  taxRate = 0.0875,
): Pick<Cart, 'subtotal' | 'deliveryFee' | 'tax' | 'total'> {
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = subtotal * taxRate;
  const total = subtotal + deliveryFee + tax;
  return {subtotal, deliveryFee, tax, total};
}

export function buildCartItem(
  menuItem: MenuItem,
  quantity: number,
  customizations: SelectedCustomization[] = [],
): CartItem {
  const customizationTotal = customizations.reduce((s, c) => s + c.additionalPrice, 0);
  const unitPrice = menuItem.price + customizationTotal;
  return {
    id: menuItem.id,
    menuItem,
    quantity,
    selectedCustomizations: customizations,
    subtotal: unitPrice * quantity,
  };
}
