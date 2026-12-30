import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog.ts';
import {
  checkPincodeDelivery,
  computeVariantPricing,
  getProductVariants,
  getSeedReviewsForProduct,
  summarizeRatings,
} from './productOptions.ts';

describe('productOptions', () => {
  it('returns tiered prices across catalog categories', () => {
    const prices = new Set(PRODUCTS.map((p) => p.price));
    assert.ok(prices.size >= 10, `Expected varied prices, got ${prices.size}`);
    assert.ok(Math.min(...prices) < 1500);
    assert.ok(Math.max(...prices) > 7000);
  });

  it('builds category-specific sizes and computes live variant pricing', () => {
    const art = PRODUCTS.find((p) => p.category === 'Paintings')!;
    const { sizes, finishes } = getProductVariants(art);
    assert.equal(sizes.length, 3);
    assert.equal(finishes.length, 3);

    const large = computeVariantPricing(art, sizes[1], finishes[2]);
    assert.equal(large.unitPrice, art.price + sizes[1].priceDelta + finishes[2].priceDelta);
    assert.equal(large.variantLabel, `${sizes[1].label} · ${finishes[2].label}`);
  });

  it('validates Indian pincodes and estimates regional delivery window', () => {
    const bad = checkPincodeDelivery('999', 3000);
    assert.equal(bad.valid, false);
    assert.ok(bad.error);

    const delhi = checkPincodeDelivery('110095', 5200, new Date('2026-12-30T10:00:00Z'));
    assert.equal(delhi.valid, true);
    assert.equal(delhi.cityLabel, 'Delhi NCR');
    assert.equal(delhi.codAvailable, true);
    assert.equal(delhi.shippingLabel, 'Free shipping');

    const mumbai = checkPincodeDelivery('400001', 2500, new Date('2026-12-30T10:00:00Z'));
    assert.equal(mumbai.valid, true);
    assert.equal(mumbai.cityLabel, 'Mumbai Metro');
    assert.match(mumbai.shippingLabel ?? '', /₹199/);
  });

  it('summarizes seed reviews and rating breakdown accurately', () => {
    const plant = PRODUCTS.find((p) => p.category === 'Plants')!;
    const reviews = getSeedReviewsForProduct(plant);
    assert.ok(reviews.length >= 3);
    const summary = summarizeRatings(reviews);
    assert.ok(summary.average >= 4 && summary.average <= 5);
    assert.equal(summary.count, reviews.length);
    assert.equal(summary.breakdown.length, 5);
  });
});
