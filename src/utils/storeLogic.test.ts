import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  filterAndSortProducts,
  formatINR,
  isValidEmail,
  isValidIndianPhone,
  upsertCartItem,
  validateCheckoutForm,
} from './storeLogic';
import { PRODUCTS } from '../data/catalog';

test('formatINR formats Indian rupee currency with commas', () => {
  assert.equal(formatINR(5000), '₹5,000');
  assert.equal(formatINR(12500, true), '₹12,500.00');
});

test('filterAndSortProducts filters by category and search query', () => {
  const plants = filterAndSortProducts(PRODUCTS, {
    category: 'Plants',
    occasion: null,
    maxPrice: Infinity,
    searchQuery: '',
    sortBy: 'featured',
  });
  assert.ok(plants.length > 0);
  assert.ok(plants.every((p) => p.category === 'Plants'));

  const searchResult = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    occasion: null,
    maxPrice: Infinity,
    searchQuery: 'ganesha',
    sortBy: 'name-asc',
  });
  assert.equal(searchResult.length, 1);
  assert.match(searchResult[0].name, /Ganesha/i);
});

test('filterAndSortProducts returns empty array when price tier excludes items', () => {
  const under500 = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    occasion: null,
    maxPrice: 500,
    searchQuery: '',
    sortBy: 'featured',
  });
  assert.equal(under500.length, 0);
});

test('filterAndSortProducts filters by occasion tag', () => {
  const wedding = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    occasion: 'Wedding',
    maxPrice: Infinity,
    searchQuery: '',
    sortBy: 'featured',
  });
  assert.ok(wedding.length > 0);
  assert.ok(wedding.every((p) => p.occasions.includes('Wedding')));
});

test('upsertCartItem adds, increments, caps at 20, and removes at zero', () => {
  let cart = upsertCartItem([], 'aura-spiral-vase', 1);
  assert.deepEqual(cart, [{ productId: 'aura-spiral-vase', quantity: 1 }]);

  cart = upsertCartItem(cart, 'aura-spiral-vase', 2);
  assert.equal(cart[0].quantity, 3);

  cart = upsertCartItem(cart, 'aura-spiral-vase', 30);
  assert.equal(cart[0].quantity, 20);

  cart = upsertCartItem(cart, 'aura-spiral-vase', -20);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals computes subtotal, savings, and free shipping accurately', () => {
  const emptyTotals = calculateCartTotals([], PRODUCTS);
  assert.equal(emptyTotals.total, 0);
  assert.equal(emptyTotals.itemCount, 0);

  // Black Cutwork Vase now has price 3999, compareAtPrice 5499 -> savings 1500 each
  const totals = calculateCartTotals(
    [{ productId: 'black-cutwork-vase', quantity: 2 }],
    PRODUCTS
  );
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.subtotal, 7998);
  assert.equal(totals.savings, 3000);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.total, 7998);
  assert.equal(totals.freeShippingUnlocked, true);

  // Variant pricing keeps distinct lines
  let vCart = upsertCartItem([], 'aura-spiral-vase', 1);
  vCart = upsertCartItem(vCart, 'aura-spiral-vase', 1, {
    variantLabel: 'Tall Console · Brushed Brass Rim',
    unitPrice: 3949,
  });
  assert.equal(vCart.length, 2);
  const vTotals = calculateCartTotals(vCart, PRODUCTS);
  assert.equal(vTotals.subtotal, 2499 + 3949);
});

test('email and Indian phone validators reject invalid inputs', () => {
  assert.equal(isValidEmail('support@dreamydwellings.in'), true);
  assert.equal(isValidEmail('bad-email'), false);
  assert.equal(isValidIndianPhone('9780310491'), true);
  assert.equal(isValidIndianPhone('+91 97803 10491'), true);
  assert.equal(isValidIndianPhone('12345'), false);
});

test('validateCheckoutForm catches missing fields and accepts valid input', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    phone: '999',
    email: 'invalid',
    address: 'short',
    city: '',
    pincode: '123',
    paymentMethod: 'cod',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.email);
  assert.ok(invalid.address);
  assert.ok(invalid.city);
  assert.ok(invalid.pincode);

  const valid = validateCheckoutForm({
    fullName: 'Rakesh Kumar',
    phone: '9780310491',
    email: 'rakesh@example.com',
    address: 'Taharpur Rd, GTB Enclave, Dilshad Garden',
    city: 'New Delhi',
    pincode: '110095',
    paymentMethod: 'cod',
  });
  assert.deepEqual(valid, {});
});
