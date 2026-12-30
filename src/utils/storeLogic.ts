import type { CategoryKey, OccasionKey, Product } from '../data/catalog';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface FilterCriteria {
  category: CategoryKey;
  occasion: OccasionKey | null;
  minPrice?: number;
  maxPrice: number;
  onOfferOnly?: boolean;
  searchQuery: string;
  sortBy: SortOption;
}

export interface CartItem {
  productId: string;
  quantity: number;
  variantLabel?: string;
  unitPrice?: number;
  compareAtPrice?: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  savings: number;
  shippingFee: number;
  total: number;
  freeShippingUnlocked: boolean;
}

export interface CheckoutFormInput {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: 'upi' | 'card' | 'cod';
}

export interface ValidationErrors {
  [key: string]: string;
}

export const FREE_SHIPPING_THRESHOLD = 4999;
export const STANDARD_SHIPPING_FEE = 199;

export function formatINR(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

export function filterAndSortProducts(
  products: Product[],
  criteria: FilterCriteria
): Product[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (criteria.category !== 'All' && product.category !== criteria.category) {
      return false;
    }
    if (criteria.occasion && !product.occasions.includes(criteria.occasion)) {
      return false;
    }
    if (typeof criteria.minPrice === 'number' && product.price < criteria.minPrice) {
      return false;
    }
    if (product.price > criteria.maxPrice) {
      return false;
    }
    if (criteria.onOfferOnly && !(product.compareAtPrice && product.compareAtPrice > product.price)) {
      return false;
    }
    if (query.length > 0) {
      const haystack = `${product.name} ${product.category} ${product.material} ${product.finish} ${product.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  switch (criteria.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      break;
    case 'name-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        const scoreA = (a.trending ? 2 : 0) + (a.deal ? 1 : 0);
        const scoreB = (b.trending ? 2 : 0) + (b.deal ? 1 : 0);
        return scoreB - scoreA;
      });
      break;
  }

  return sorted;
}

export function calculateCartTotals(
  cart: CartItem[],
  products: Product[]
): CartTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let itemCount = 0;
  let subtotal = 0;
  let savings = 0;

  for (const item of cart) {
    if (item.quantity <= 0) continue;
    const product = productMap.get(item.productId);
    if (!product) continue;
    const unitPrice = item.unitPrice ?? product.price;
    const compareAt = item.compareAtPrice ?? product.compareAtPrice;
    itemCount += item.quantity;
    subtotal += unitPrice * item.quantity;
    if (compareAt && compareAt > unitPrice) {
      savings += (compareAt - unitPrice) * item.quantity;
    }
  }

  const freeShippingUnlocked = subtotal >= FREE_SHIPPING_THRESHOLD || itemCount === 0;
  const shippingFee = freeShippingUnlocked ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;

  return {
    itemCount,
    subtotal,
    savings,
    shippingFee,
    total,
    freeShippingUnlocked,
  };
}

export function applyCouponDiscount(
  subtotal: number,
  code: string
): { valid: boolean; discount: number; label: string; error?: string } {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discount: 0, label: '', error: 'Enter a coupon code.' };
  }
  if (normalized === 'DREAMY10') {
    const discount = Math.round(subtotal * 0.1);
    return { valid: true, discount, label: 'DREAMY10 (10% off)' };
  }
  if (normalized === 'WELCOME500') {
    if (subtotal < 4999) {
      return {
        valid: false,
        discount: 0,
        label: '',
        error: 'WELCOME500 applies on orders of ₹4,999 or above.',
      };
    }
    return { valid: true, discount: 500, label: 'WELCOME500 (₹500 off)' };
  }
  return { valid: false, discount: 0, label: '', error: 'Invalid coupon code.' };
}

export function getCartItemKey(item: Pick<CartItem, 'productId' | 'variantLabel'>): string {
  return item.variantLabel ? `${item.productId}::${item.variantLabel}` : item.productId;
}

export function upsertCartItem(
  cart: CartItem[],
  productId: string,
  delta: number,
  variant?: { variantLabel?: string; unitPrice?: number; compareAtPrice?: number }
): CartItem[] {
  const targetKey = getCartItemKey({ productId, variantLabel: variant?.variantLabel });
  const existing = cart.find((item) => getCartItemKey(item) === targetKey);
  if (!existing) {
    if (delta <= 0) return cart;
    const newItem: CartItem = { productId, quantity: Math.min(delta, 20) };
    if (variant?.variantLabel) newItem.variantLabel = variant.variantLabel;
    if (typeof variant?.unitPrice === 'number') newItem.unitPrice = variant.unitPrice;
    if (typeof variant?.compareAtPrice === 'number') newItem.compareAtPrice = variant.compareAtPrice;
    return [...cart, newItem];
  }
  const nextQty = existing.quantity + delta;
  if (nextQty <= 0) {
    return cart.filter((item) => getCartItemKey(item) !== targetKey);
  }
  return cart.map((item) =>
    getCartItemKey(item) === targetKey
      ? { ...item, quantity: Math.min(nextQty, 20) }
      : item
  );
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
}

export function validateCheckoutForm(input: CheckoutFormInput): ValidationErrors {
  const errors: ValidationErrors = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!isValidIndianPhone(input.phone)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }
  if (input.email.trim().length > 0 && !isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (input.address.trim().length < 8) {
    errors.address = 'Please enter your complete delivery address.';
  }
  if (input.city.trim().length < 2) {
    errors.city = 'Enter your city.';
  }
  if (!/^\d{6}$/.test(input.pincode.trim())) {
    errors.pincode = 'Enter a valid 6-digit PIN code.';
  }
  return errors;
}

export function generateOrderNumber(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `DD-${suffix}`;
}
