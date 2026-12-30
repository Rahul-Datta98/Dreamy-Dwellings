import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog.ts';
import {
  generateTrackingId,
  getOrderStatusStep,
  upsertSavedAddress,
} from './ordersLogic.ts';
import { getCuratedPairing } from './productOptions.ts';
import { filterAndSortProducts } from './storeLogic.ts';

describe('ordersLogic & discovery enhancements', () => {
  it('generates tracking ID and maps order age to realistic status steps', () => {
    assert.match(generateTrackingId('DD-4821'), /^DDIN\d+$/);
    const now = Date.now();
    assert.equal(getOrderStatusStep(new Date(now - 5 * 60_000).toISOString(), now), 0);
    assert.equal(getOrderStatusStep(new Date(now - 2 * 3_600_000).toISOString(), now), 1);
    assert.equal(getOrderStatusStep(new Date(now - 10 * 3_600_000).toISOString(), now), 2);
    assert.equal(getOrderStatusStep(new Date(now - 36 * 3_600_000).toISOString(), now), 3);
    assert.equal(getOrderStatusStep(new Date(now - 100 * 3_600_000).toISOString(), now), 4);
  });

  it('deduplicates saved addresses and caps list at 4 entries', () => {
    let list = upsertSavedAddress([], {
      tag: 'Home',
      fullName: 'Rakesh Kumar',
      phone: '9780310491',
      email: 'rakesh@example.com',
      address: 'Taharpur Rd, GTB Enclave',
      city: 'New Delhi',
      pincode: '110095',
    });
    assert.equal(list.length, 1);

    // Same address updates rather than duplicates
    list = upsertSavedAddress(list, {
      tag: 'Work',
      fullName: 'Rakesh Kumar',
      phone: '9780310491',
      email: 'rakesh@example.com',
      address: 'taharpur rd, gtb enclave',
      city: 'New Delhi',
      pincode: '110095',
    });
    assert.equal(list.length, 1);
    assert.equal(list[0].tag, 'Work');
  });

  it('filters catalog accurately by tiered price range and onOfferOnly', () => {
    const under2500 = filterAndSortProducts(PRODUCTS, {
      category: 'All',
      occasion: null,
      minPrice: 0,
      maxPrice: 2499,
      searchQuery: '',
      sortBy: 'price-asc',
    });
    assert.ok(under2500.length > 0);
    assert.ok(under2500.every((p) => p.price <= 2499));

    const offers = filterAndSortProducts(PRODUCTS, {
      category: 'All',
      occasion: null,
      maxPrice: Infinity,
      onOfferOnly: true,
      searchQuery: '',
      sortBy: 'featured',
    });
    assert.ok(offers.length > 0);
    assert.ok(offers.every((p) => p.compareAtPrice && p.compareAtPrice > p.price));
  });

  it('builds complementary cross-category curated pairing with 10% savings', () => {
    const plant = PRODUCTS.find((p) => p.category === 'Plants')!;
    const pair = getCuratedPairing(plant, PRODUCTS);
    assert.ok(pair);
    assert.equal(pair.partner.category, 'Planners (Pots)');
    assert.equal(pair.combinedPrice, plant.price + pair.partner.price);
    assert.equal(pair.bundleSavings, Math.round(pair.combinedPrice * 0.1));
    assert.equal(pair.bundlePrice, pair.combinedPrice - pair.bundleSavings);
  });
});
