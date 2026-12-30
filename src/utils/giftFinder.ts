import type { OccasionKey, Product } from '../data/catalog';

export type GiftSpaceKey = 'living' | 'entry' | 'study' | 'gifting';
export type GiftBudgetKey = 'any' | 'under-2500' | '2500-5000' | 'over-5000';

export interface GiftFinderCriteria {
  space: GiftSpaceKey;
  occasion: OccasionKey | 'Any';
  budget: GiftBudgetKey;
}

export interface GiftMatch {
  product: Product;
  score: number;
  reason: string;
}

export interface GiftRecommendationResult {
  matches: GiftMatch[];
  relaxedBudget: boolean;
}

export const GIFT_SPACE_OPTIONS: {
  key: GiftSpaceKey;
  label: string;
  hint: string;
  preferredCategories: Product['category'][];
  secondaryCategories: Product['category'][];
}[] = [
  {
    key: 'living',
    label: 'Living Room',
    hint: 'Wall art, greenery & vessels',
    preferredCategories: ['Paintings', 'Plants'],
    secondaryCategories: ['Planners (Pots)', 'Figures'],
  },
  {
    key: 'entry',
    label: 'Entry Console',
    hint: 'Sculptures, vases & stems',
    preferredCategories: ['Figures', 'Planners (Pots)'],
    secondaryCategories: ['Flower Sticks', 'Paintings'],
  },
  {
    key: 'study',
    label: 'Study & Desk',
    hint: 'Compact calm accents',
    preferredCategories: ['Figures', 'Flower Sticks'],
    secondaryCategories: ['Planners (Pots)'],
  },
  {
    key: 'gifting',
    label: 'Thoughtful Gift',
    hint: 'Keepsakes ready to wrap',
    preferredCategories: ['Planners (Pots)', 'Figures', 'Flower Sticks'],
    secondaryCategories: ['Paintings', 'Plants'],
  },
];

export const GIFT_OCCASION_OPTIONS: (OccasionKey | 'Any')[] = [
  'Any',
  'Wedding',
  'Congratulations',
  'Anniversary',
  'Gift Items',
];

export const GIFT_BUDGET_OPTIONS: {
  key: GiftBudgetKey;
  label: string;
  min: number;
  max: number;
}[] = [
  { key: 'any', label: 'Any Budget', min: 0, max: Infinity },
  { key: 'under-2500', label: 'Under ₹2,500', min: 0, max: 2500 },
  { key: '2500-5000', label: '₹2,500 – ₹5,000', min: 2500, max: 5000 },
  { key: 'over-5000', label: '₹5,000+', min: 5000, max: Infinity },
];

function matchesBudget(price: number, budget: GiftBudgetKey): boolean {
  const opt = GIFT_BUDGET_OPTIONS.find((b) => b.key === budget);
  if (!opt || budget === 'any') return true;
  if (budget === 'under-2500') return price < opt.max;
  if (budget === '2500-5000') return price >= opt.min && price <= opt.max;
  return price > opt.min;
}

function budgetDistance(price: number, budget: GiftBudgetKey): number {
  const opt = GIFT_BUDGET_OPTIONS.find((b) => b.key === budget);
  if (!opt || budget === 'any') return 0;
  if (budget === 'under-2500') return Math.max(0, price - opt.max);
  if (budget === '2500-5000') {
    if (price < opt.min) return opt.min - price;
    if (price > opt.max) return price - opt.max;
    return 0;
  }
  return Math.max(0, opt.min - price);
}

function buildMatchReason(
  product: Product,
  space: GiftSpaceKey,
  occasion: OccasionKey | 'Any',
  spaceHit: boolean,
  occasionHit: boolean
): string {
  const spaceLabel =
    space === 'living'
      ? 'living spaces'
      : space === 'entry'
      ? 'entry consoles'
      : space === 'study'
      ? 'calm desks'
      : 'gift wrapping';

  if (occasion !== 'Any' && occasionHit && spaceHit) {
    return `Suited for ${spaceLabel} · ${occasion} pick`;
  }
  if (occasion !== 'Any' && occasionHit) {
    return `Curated ${occasion} piece`;
  }
  if (spaceHit) {
    return product.deal
      ? `Ideal for ${spaceLabel} · Seasonal offer`
      : `Balanced for ${spaceLabel}`;
  }
  return product.trending ? 'Studio favourite' : product.finish;
}

export function recommendGifts(
  products: Product[],
  criteria: GiftFinderCriteria,
  limit = 6
): GiftRecommendationResult {
  const spaceConfig =
    GIFT_SPACE_OPTIONS.find((s) => s.key === criteria.space) ?? GIFT_SPACE_OPTIONS[0];
  const inStock = products.filter((p) => p.inStock);

  const scoreProduct = (product: Product): GiftMatch => {
    let score = 0;
    const primaryHit = spaceConfig.preferredCategories.includes(product.category);
    const secondaryHit = spaceConfig.secondaryCategories.includes(product.category);
    if (primaryHit) score += 4;
    else if (secondaryHit) score += 2;

    const occasionHit =
      criteria.occasion !== 'Any' && product.occasions.includes(criteria.occasion);
    if (occasionHit) score += 3.5;

    // Compact proportions subtly boost Study & Desk picks
    if (criteria.space === 'study' && product.price <= 3500) {
      score += 1.25;
    }

    if (product.trending) score += 1;
    if (product.deal) score += 0.5;

    return {
      product,
      score,
      reason: buildMatchReason(
        product,
        criteria.space,
        criteria.occasion,
        primaryHit || secondaryHit,
        occasionHit
      ),
    };
  };

  const budgetMatches = inStock.filter((p) => matchesBudget(p.price, criteria.budget));

  if (budgetMatches.length > 0) {
    const ranked = budgetMatches
      .map(scoreProduct)
      .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
      .slice(0, limit);
    return { matches: ranked, relaxedBudget: false };
  }

  // Graceful fallback when budget yields zero items
  const fallback = inStock
    .map((product) => ({
      ...scoreProduct(product),
      distance: budgetDistance(product.price, criteria.budget),
    }))
    .sort((a, b) => a.distance - b.distance || b.score - a.score)
    .slice(0, limit)
    .map(({ product, score, reason }) => ({ product, score, reason }));

  return { matches: fallback, relaxedBudget: true };
}
