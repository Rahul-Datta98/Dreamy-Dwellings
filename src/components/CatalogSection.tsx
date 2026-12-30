import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import type { CategoryKey, OccasionKey, Product } from '../data/catalog';
import { CATEGORY_ITEMS } from '../data/catalog';
import type { SortOption } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';
import type { SelectedVariantPayload } from './ProductDrawer';
import { useReveal } from '../hooks/useReveal';

export type PriceRangeKey = 'all' | 'under-2500' | '2500-5000' | 'over-5000';

export const PRICE_RANGE_OPTIONS: { key: PriceRangeKey; label: string; min?: number; max: number }[] = [
  { key: 'all', label: 'All prices', max: Infinity },
  { key: 'under-2500', label: 'Under ₹2,500', min: 0, max: 2499 },
  { key: '2500-5000', label: '₹2,500–₹5,000', min: 2500, max: 5000 },
  { key: 'over-5000', label: '₹5,000+', min: 5001, max: Infinity },
];

interface CatalogSectionProps {
  products: Product[];
  activeCategory: CategoryKey;
  activeOccasion: OccasionKey | null;
  priceRange: PriceRangeKey;
  onOfferOnly: boolean;
  sortBy: SortOption;
  wishlistIds: Set<string>;
  onCategoryChange: (cat: CategoryKey) => void;
  onClearOccasion: () => void;
  onPriceRangeChange: (range: PriceRangeKey) => void;
  onToggleOfferOnly: () => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    sourceRect?: DOMRect,
    variant?: SelectedVariantPayload
  ) => void;
  onToggleWishlist: (productId: string) => void;
}

const INITIAL_LIMIT = 8;

/**
 * Interleaves categories round-robin on the default "All / Featured" view
 * so the opening 8-card gallery immediately showcases every craft discipline.
 */
function interleaveByCategory(items: Product[]): Product[] {
  const buckets = new Map<string, Product[]>();
  const order = ['Figures', 'Paintings', 'Plants', 'Planners (Pots)', 'Flower Sticks'];
  for (const key of order) buckets.set(key, []);
  for (const p of items) {
    if (!buckets.has(p.category)) buckets.set(p.category, []);
    buckets.get(p.category)!.push(p);
  }
  const result: Product[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const [, list] of buckets) {
      if (list.length > 0) {
        result.push(list.shift()!);
        added = true;
      }
    }
  }
  return result;
}

export function CatalogSection({
  products,
  activeCategory,
  activeOccasion,
  priceRange,
  onOfferOnly,
  sortBy,
  wishlistIds,
  onCategoryChange,
  onClearOccasion,
  onPriceRangeChange,
  onToggleOfferOnly,
  onSortChange,
  onResetFilters,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: CatalogSectionProps) {
  const { ref, visible } = useReveal(0.05);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [activeCategory, activeOccasion, priceRange, onOfferOnly, sortBy]);

  const orderedProducts = useMemo(() => {
    if (
      activeCategory === 'All' &&
      !activeOccasion &&
      priceRange === 'all' &&
      !onOfferOnly &&
      sortBy === 'featured'
    ) {
      return interleaveByCategory(products);
    }
    return products;
  }, [products, activeCategory, activeOccasion, priceRange, onOfferOnly, sortBy]);

  const canExpand = orderedProducts.length > INITIAL_LIMIT;
  const displayedProducts =
    canExpand && !expanded ? orderedProducts.slice(0, INITIAL_LIMIT) : orderedProducts;

  return (
    <section
      id="discover-collection"
      ref={ref}
      aria-labelledby="discover-heading"
      className={`max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24 border-t border-[#E2DDD3] scroll-mt-24 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-2 flex items-center gap-2.5">
            <span className="h-px w-5 bg-[#8E6B32]/70" aria-hidden="true" />
            <span>02 · Collection</span>
          </p>
          <h2
            id="discover-heading"
            className="font-display text-[clamp(2.2rem,3.6vw,3.2rem)] leading-[1.03] font-normal text-[#181715]"
          >
            Signature <em className="italic font-normal">Pieces</em>
          </h2>
        </div>
        <p className="text-[14px] leading-[1.6] text-[#5C5850] max-w-sm">
          Sculptural accents, lifelike botanicals, and gallery wall art for calm interiors.
        </p>
      </div>

      {/* Clean single hairline filter rail (zero boxed cards or dead price tiers) */}
      <div className="border-y border-[#E2DDD3] py-3.5 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
        >
          {CATEGORY_ITEMS.map((item) => {
            const isActive = activeCategory === item.key && !activeOccasion;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  if (activeOccasion) onClearOccasion();
                  onCategoryChange(item.key);
                }}
                data-active={isActive}
                className={`link-underline py-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-[#181715]' : 'text-[#5C5850] hover:text-[#181715]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 shrink-0">
          {activeOccasion && (
            <div className="flex items-center gap-2 text-xs text-[#181715]">
              <span>
                Occasion: <strong className="font-semibold">{activeOccasion}</strong>
              </span>
              <button
                type="button"
                onClick={onClearOccasion}
                aria-label={`Clear ${activeOccasion} filter`}
                className="inline-flex items-center gap-1 text-[#5C5850] hover:text-[#181715] underline underline-offset-4 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}

          {/* Tiered Price Range selector */}
          <div className="relative flex items-center">
            <label htmlFor="catalog-price-range" className="sr-only">
              Filter by price range
            </label>
            <select
              id="catalog-price-range"
              value={priceRange}
              onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeKey)}
              className="appearance-none bg-transparent pr-5 py-1 text-xs font-medium text-[#181715] outline-none cursor-pointer focus-visible:underline"
            >
              {PRICE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none w-3.5 h-3.5 text-[#5C5850] absolute right-0" />
          </div>

          {/* Quiet On Offer toggle */}
          <button
            type="button"
            aria-pressed={onOfferOnly}
            onClick={onToggleOfferOnly}
            className={`py-1 text-xs font-medium border-b transition-colors whitespace-nowrap cursor-pointer ${
              onOfferOnly
                ? 'border-[#8E6B32] text-[#8E6B32]'
                : 'border-transparent text-[#5C5850] hover:text-[#181715]'
            }`}
          >
            On Offer
          </button>

          <span className="text-xs text-[#5C5850] tabular-nums">
            {orderedProducts.length} {orderedProducts.length === 1 ? 'piece' : 'pieces'}
          </span>

          <div className="relative flex items-center">
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="appearance-none bg-transparent pr-5 py-1 text-xs font-medium text-[#181715] outline-none cursor-pointer focus-visible:underline"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
            <ChevronDown className="pointer-events-none w-3.5 h-3.5 text-[#5C5850] absolute right-0" />
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {orderedProducts.length === 0 ? (
        <div className="py-20 px-6 text-center border border-[#E2DDD3] bg-[#FFFFFF]">
          <h3 className="font-display text-3xl text-[#181715] mb-3">
            No pieces match that filter
          </h3>
          <p className="text-sm text-[#5C5850] max-w-md mx-auto mb-7">
            Reset the active filter to browse the complete Dreamy Dwellings collection.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-primary px-7 py-3 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#142521] transition-colors cursor-pointer"
          >
            Show all pieces
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-11">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.has(product.id)}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>

          {canExpand && (
            <div className="mt-14 flex justify-center">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="btn-primary px-10 py-3.5 border border-[#181715] text-[#181715] text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#132223] hover:text-[#FAF8F3] hover:border-[#132223] cursor-pointer"
              >
                {expanded
                  ? 'Show fewer'
                  : `View all ${orderedProducts.length} pieces`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
