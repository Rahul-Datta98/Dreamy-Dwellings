import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog.ts';
import { recommendGifts } from './giftFinder.ts';
import { buildWhatsAppOrderShareUrl, type OrderRecord } from './ordersLogic.ts';

describe('giftFinder & WhatsApp order sharing', () => {
  it('ranks space and occasion matches within the chosen budget', () => {
    const result = recommendGifts(PRODUCTS, {
      space: 'entry',
      occasion: 'Wedding',
      budget: '2500-5000',
    });
    assert.equal(result.relaxedBudget, false);
    assert.ok(result.matches.length > 0 && result.matches.length <= 6);
    assert.ok(
      result.matches.every((m) => m.product.price >= 2500 && m.product.price <= 5000)
    );
    assert.ok(result.matches[0].reason.length > 0);
  });

  it('returns compact under-2500 picks for study desks', () => {
    const result = recommendGifts(PRODUCTS, {
      space: 'study',
      occasion: 'Any',
      budget: 'under-2500',
    });
    assert.equal(result.relaxedBudget, false);
    assert.ok(result.matches.length > 0);
    assert.ok(result.matches.every((m) => m.product.price < 2500));
  });

  it('gracefully falls back when a synthetic catalog has no items in budget', () => {
    const expensiveOnly = PRODUCTS.filter((p) => p.price > 5000);
    const result = recommendGifts(expensiveOnly, {
      space: 'living',
      occasion: 'Congratulations',
      budget: 'under-2500',
    });
    assert.equal(result.relaxedBudget, true);
    assert.ok(result.matches.length > 0);
    // Closest priced piece should appear first
    for (let i = 1; i < result.matches.length; i++) {
      assert.ok(result.matches[i].product.price >= result.matches[i - 1].product.price);
    }
  });

  it('encodes an authentic WhatsApp order summary share URL including gift note', () => {
    const sampleOrder: OrderRecord = {
      orderId: 'DD-4821',
      trackingId: 'DDIN482189',
      createdAt: '2026-12-30T10:00:00.000Z',
      items: [
        {
          productId: 'aura-spiral-vase',
          quantity: 2,
          name: 'Aura Spiral Vase',
          image: '/img.webp',
          variantLabel: 'Classic · Satin Ivory Ceramic',
          resolvedUnitPrice: 2499,
        },
      ],
      itemCount: 2,
      subtotal: 4998,
      savings: 0,
      discount: 500,
      couponCode: 'DREAMY10',
      shippingFee: 0,
      total: 4498,
      paymentMethod: 'Cash on Delivery',
      addressTag: 'Home',
      shippingAddress: {
        fullName: 'Aarav Sharma',
        phone: '9876543210',
        email: 'aarav@example.com',
        address: '12 Palm Ave',
        city: 'New Delhi',
        pincode: '110095',
      },
      giftWrap: true,
      giftMessage: 'Warm wishes for your new home',
      giftSender: 'Riya',
    };

    const url = buildWhatsAppOrderShareUrl(sampleOrder);
    assert.ok(url.startsWith('https://wa.me/?text='));
    const decoded = decodeURIComponent(url.replace('https://wa.me/?text=', ''));
    assert.match(decoded, /Order #DD-4821/);
    assert.match(decoded, /DDIN482189/);
    assert.match(decoded, /2× Aura Spiral Vase/);
    assert.match(decoded, /Warm wishes for your new home/);
    assert.match(decoded, /Riya/);
  });
});
