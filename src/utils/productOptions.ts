import type { Product } from '../data/catalog';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './storeLogic';

export interface SizeOption {
  id: string;
  label: string;
  dimensions: string;
  priceDelta: number;
}

export interface FinishOption {
  id: string;
  label: string;
  swatch: string;
  priceDelta: number;
}

export interface LightingMode {
  id: 'daylight' | 'warm' | 'gallery';
  label: string;
  filter: string;
  hint: string;
}

export interface PincodeEstimate {
  valid: boolean;
  error?: string;
  cityLabel?: string;
  windowLabel?: string;
  dateRange?: string;
  codAvailable?: boolean;
  shippingLabel?: string;
  dispatchNote?: string;
}

export interface ProductReviewEntry {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  dateLabel: string;
  verified: boolean;
}

export const LIGHTING_MODES: LightingMode[] = [
  {
    id: 'daylight',
    label: 'Daylight',
    filter: 'none',
    hint: 'Natural sunlit plaster',
  },
  {
    id: 'warm',
    label: 'Warm Lamp',
    filter: 'sepia(0.16) saturate(1.12) brightness(0.96) contrast(1.03)',
    hint: 'Evening 2700K glow',
  },
  {
    id: 'gallery',
    label: 'Gallery Matte',
    filter: 'contrast(1.06) saturate(0.92) brightness(1.02)',
    hint: 'Cool museum track light',
  },
];

export function getProductVariants(product: Product): {
  sizes: SizeOption[];
  finishes: FinishOption[];
} {
  switch (product.category) {
    case 'Paintings':
      return {
        sizes: [
          { id: 'classic', label: 'Classic', dimensions: product.dimensions, priceDelta: 0 },
          { id: 'large', label: 'Large', dimensions: '95 × 120 cm (Framed)', priceDelta: 2200 },
          { id: 'gallery', label: 'Gallery XL', dimensions: '120 × 150 cm (Framed)', priceDelta: 4500 },
        ],
        finishes: [
          { id: 'champagne', label: 'Champagne Frame', swatch: '#C9AD76', priceDelta: 0 },
          { id: 'obsidian', label: 'Matte Obsidian', swatch: '#181715', priceDelta: 300 },
          { id: 'walnut', label: 'Smoked Walnut', swatch: '#5B402D', priceDelta: 450 },
        ],
      };

    case 'Plants':
      return {
        sizes: [
          { id: 'standard', label: 'Standard', dimensions: product.dimensions, priceDelta: 0 },
          { id: 'tall', label: 'Statement Tall', dimensions: '155 cm H × 78 cm Spread', priceDelta: 1800 },
        ],
        finishes: [
          { id: 'nursery', label: 'Weighted Matte Base', swatch: '#2E2D2A', priceDelta: 0 },
          { id: 'fluted-ivory', label: 'Fluted Ivory Planter', swatch: '#EFEAE0', priceDelta: 1200 },
          { id: 'obsidian-pot', label: 'Obsidian Stone Pot', swatch: '#132223', priceDelta: 1400 },
        ],
      };

    case 'Figures':
      return {
        sizes: [
          { id: 'standard', label: 'Standard', dimensions: product.dimensions, priceDelta: 0 },
          { id: 'grand', label: 'Grand Sanctuary', dimensions: '48 cm H (Weighted Base)', priceDelta: 1900 },
        ],
        finishes: [
          { id: 'original', label: product.finish, swatch: '#B7924F', priceDelta: 0 },
          { id: 'antique-brass', label: 'Antique Patina', swatch: '#7A5D31', priceDelta: 400 },
        ],
      };

    case 'Flower Sticks':
      return {
        sizes: [
          { id: 'single', label: 'Set of 3 Stems', dimensions: product.dimensions, priceDelta: 0 },
          { id: 'bouquet', label: 'Full Bunch (6)', dimensions: `${product.dimensions} · Full Volume`, priceDelta: 950 },
        ],
        finishes: [
          { id: 'natural', label: product.finish, swatch: '#D7AFA8', priceDelta: 0 },
          { id: 'wrapped', label: 'Linen Ribbon Tie', swatch: '#E7DFD2', priceDelta: 150 },
        ],
      };

    case 'Planners (Pots)':
    default:
      return {
        sizes: [
          { id: 'classic', label: 'Classic', dimensions: product.dimensions, priceDelta: 0 },
          { id: 'tall', label: 'Tall Console', dimensions: '42 cm H × 20 cm Dia', priceDelta: 1100 },
        ],
        finishes: [
          { id: 'original', label: product.finish, swatch: '#C8B9A2', priceDelta: 0 },
          { id: 'brass-rim', label: 'Brushed Brass Rim', swatch: '#8E6B32', priceDelta: 350 },
        ],
      };
  }
}

export function computeVariantPricing(
  product: Product,
  size?: SizeOption,
  finish?: FinishOption
): {
  unitPrice: number;
  compareAtPrice?: number;
  savings: number;
  dimensions: string;
  variantLabel: string;
} {
  const delta = (size?.priceDelta ?? 0) + (finish?.priceDelta ?? 0);
  const unitPrice = product.price + delta;
  const compareAtPrice = product.compareAtPrice
    ? product.compareAtPrice + delta
    : undefined;
  const savings = compareAtPrice && compareAtPrice > unitPrice ? compareAtPrice - unitPrice : 0;
  const dimensions = size?.dimensions ?? product.dimensions;
  const labelParts = [size?.label, finish?.label].filter(Boolean);
  return {
    unitPrice,
    compareAtPrice,
    savings,
    dimensions,
    variantLabel: labelParts.join(' · '),
  };
}

const REGION_MAP: Record<string, { city: string; minDays: number; maxDays: number }> = {
  '11': { city: 'Delhi NCR', minDays: 2, maxDays: 3 },
  '12': { city: 'Haryana & NCR', minDays: 2, maxDays: 4 },
  '20': { city: 'Noida / Western UP', minDays: 2, maxDays: 4 },
  '14': { city: 'Punjab', minDays: 3, maxDays: 5 },
  '16': { city: 'Chandigarh Tricity', minDays: 3, maxDays: 5 },
  '30': { city: 'Jaipur & Rajasthan', minDays: 3, maxDays: 5 },
  '38': { city: 'Ahmedabad & Gujarat', minDays: 4, maxDays: 6 },
  '40': { city: 'Mumbai Metro', minDays: 4, maxDays: 6 },
  '41': { city: 'Pune Region', minDays: 4, maxDays: 6 },
  '50': { city: 'Hyderabad', minDays: 4, maxDays: 6 },
  '56': { city: 'Bengaluru', minDays: 4, maxDays: 6 },
  '60': { city: 'Chennai', minDays: 5, maxDays: 7 },
  '70': { city: 'Kolkata', minDays: 4, maxDays: 6 },
};

function addBusinessDays(baseDate: Date, days: number): Date {
  const result = new Date(baseDate);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0) added++;
  }
  return result;
}

export function checkPincodeDelivery(
  pincode: string,
  unitPrice: number,
  now = new Date()
): PincodeEstimate {
  const cleaned = pincode.replace(/\D/g, '');
  if (!/^[1-8]\d{5}$/.test(cleaned)) {
    return {
      valid: false,
      error: 'Enter a valid 6-digit Indian PIN code (e.g., 110095).',
    };
  }

  const prefix = cleaned.slice(0, 2);
  const region = REGION_MAP[prefix] ?? { city: `PIN ${cleaned}`, minDays: 4, maxDays: 7 };

  const start = addBusinessDays(now, region.minDays);
  const end = addBusinessDays(now, region.maxDays);
  const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

  const isFree = unitPrice >= FREE_SHIPPING_THRESHOLD;

  return {
    valid: true,
    cityLabel: region.city,
    windowLabel: `${region.minDays}–${region.maxDays} business days`,
    dateRange: `${fmt.format(start)} – ${fmt.format(end)}`,
    codAvailable: true,
    shippingLabel: isFree ? 'Free shipping' : `₹${STANDARD_SHIPPING_FEE} shipping (free over ₹4,999)`,
    dispatchNote: 'Dispatched from Dilshad Garden, New Delhi',
  };
}

const CATEGORY_REVIEWS: Record<Product['category'], ProductReviewEntry[]> = {
  Figures: [
    {
      id: 'seed-fig-1',
      author: 'Ritu Verma',
      rating: 5,
      title: 'Refined finish & substantial weight',
      body: 'The antique patina looks serene beside brass diyas without feeling overly shiny. Arrived double-boxed with zero transit marks.',
      dateLabel: '18 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-fig-2',
      author: 'Sandeep Malhotra',
      rating: 5,
      title: 'Calm focal point for our foyer',
      body: 'Proportions are well balanced for an entry console table. Guests notice the sculpted detail immediately.',
      dateLabel: '04 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-fig-3',
      author: 'Neha Kapoor',
      rating: 4,
      title: 'Beautiful gift piece',
      body: 'Bought for a housewarming in Gurugram. Warm finish matches neutral marble and teak furniture effortlessly.',
      dateLabel: '22 Oct 2026',
      verified: true,
    },
  ],
  Paintings: [
    {
      id: 'seed-art-1',
      author: 'Meera Nair',
      rating: 5,
      title: 'Rich texture in shifting daylight',
      body: 'The canvas depth and subtle metallic highlights catch afternoon light beautifully. Frame corners are cleanly mitred.',
      dateLabel: '27 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-art-2',
      author: 'Arjun Khanna',
      rating: 5,
      title: 'Ready to hang right out of the box',
      body: 'Concealed hardware made mounting over our walnut credenza simple. Elevates the whole living room palette.',
      dateLabel: '09 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-art-3',
      author: 'Priya Sethi',
      rating: 5,
      title: 'Even calmer in person',
      body: 'Packaging was extraordinarily careful with corner guards. Colors sit quietly without overpowering the room.',
      dateLabel: '19 Oct 2026',
      verified: true,
    },
  ],
  Plants: [
    {
      id: 'seed-plt-1',
      author: 'Gazalpreet Kaur',
      rating: 5,
      title: 'Very lifelike foliage & shape',
      body: 'Easy to fan out the stems after unboxing. Looks completely natural in our shaded hallway corner.',
      dateLabel: '24 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-plt-2',
      author: 'Vikramaditya Rao',
      rating: 5,
      title: 'Worth upgrading to the fluted planter',
      body: 'Zero watering hassle and holds its posture well. Paired nicely beside our reading chair.',
      dateLabel: '11 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-plt-3',
      author: 'Kavita Joshi',
      rating: 4,
      title: 'Sturdy base and crisp color',
      body: 'No harsh plastic sheen like usual faux plants. Looks great under warm lamp light in the evening.',
      dateLabel: '28 Oct 2026',
      verified: true,
    },
  ],
  'Planners (Pots)': [
    {
      id: 'seed-pot-1',
      author: 'Shreya Bansal',
      rating: 5,
      title: 'Tactile ceramic glaze',
      body: 'The silhouette holds its own even without flowers. Feels thoughtfully finished from rim to base.',
      dateLabel: '21 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-pot-2',
      author: 'Rohan Arora',
      rating: 5,
      title: 'Packaged securely for transit',
      body: 'Was worried about ceramic shipping to Pune, but the multi-layer cushioning kept it completely spotless.',
      dateLabel: '07 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-pot-3',
      author: 'Ananya Deshmukh',
      rating: 4,
      title: 'Pairs smoothly with tall stems',
      body: 'Clean weight and balanced base so long blossom branches do not tip over.',
      dateLabel: '15 Oct 2026',
      verified: true,
    },
  ],
  'Flower Sticks': [
    {
      id: 'seed-flw-1',
      author: 'Tanvi Gupta',
      rating: 5,
      title: 'Soft realistic petals',
      body: 'Bent the wired stems gently to match our ivory floor vase and it looks freshly arranged every morning.',
      dateLabel: '19 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-flw-2',
      author: 'Harshpreet Gill',
      rating: 5,
      title: 'Gorgeous in a full bunch of 6',
      body: 'Subtle natural tones that do not look loud or synthetic. Guests genuinely asked if they were real.',
      dateLabel: '02 Nov 2026',
      verified: true,
    },
    {
      id: 'seed-flw-3',
      author: 'Pooja Bhatia',
      rating: 4,
      title: 'Simple seasonal refresh',
      body: 'Lightweight, easy to dust, and brings an immediate calm lift to our dining table.',
      dateLabel: '16 Oct 2026',
      verified: true,
    },
  ],
};

export function getSeedReviewsForProduct(product: Product): ProductReviewEntry[] {
  return CATEGORY_REVIEWS[product.category] ?? CATEGORY_REVIEWS['Planners (Pots)'];
}

export function summarizeRatings(reviews: ProductReviewEntry[]): {
  average: number;
  count: number;
  breakdown: { star: number; count: number; pct: number }[];
} {
  if (reviews.length === 0) {
    return {
      average: 0,
      count: 0,
      breakdown: [5, 4, 3, 2, 1].map((star) => ({ star, count: 0, pct: 0 })),
    };
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const average = Math.round((sum / reviews.length) * 10) / 10;
  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    return { star, count, pct: Math.round((count / reviews.length) * 100) };
  });
  return { average, count: reviews.length, breakdown };
}

const PAIRING_CATEGORY_MAP: Record<Product['category'], Product['category']> = {
  Plants: 'Planners (Pots)',
  'Planners (Pots)': 'Flower Sticks',
  'Flower Sticks': 'Planners (Pots)',
  Paintings: 'Figures',
  Figures: 'Planners (Pots)',
};

export interface CuratedPairing {
  partner: Product;
  combinedPrice: number;
  bundlePrice: number;
  bundleSavings: number;
  pairingLabel: string;
}

/**
 * Selects one thoughtful cross-category companion piece and calculates
 * a 10% pairing privilege for styling a complete corner together.
 */
export function getCuratedPairing(
  product: Product,
  allProducts: Product[]
): CuratedPairing | null {
  const targetCategory = PAIRING_CATEGORY_MAP[product.category];
  const candidates = allProducts.filter(
    (p) => p.category === targetCategory && p.id !== product.id && p.inStock
  );
  if (candidates.length === 0) return null;

  // Deterministic selection based on product id length so pairing never flickers
  const index =
    product.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    candidates.length;
  const partner = candidates[index];
  const combinedPrice = product.price + partner.price;
  const bundleSavings = Math.round(combinedPrice * 0.1);
  const bundlePrice = combinedPrice - bundleSavings;

  const pairingLabel =
    product.category === 'Plants'
      ? 'Style with a vessel'
      : product.category === 'Planners (Pots)'
      ? 'Finish with botanical stems'
      : product.category === 'Flower Sticks'
      ? 'Pair with a ceramic vase'
      : product.category === 'Paintings'
      ? 'Anchor with a sculpture'
      : 'Frame beside a vase';

  return {
    partner,
    combinedPrice,
    bundlePrice,
    bundleSavings,
    pairingLabel,
  };
}
