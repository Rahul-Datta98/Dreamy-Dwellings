import { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { POPULAR_SEARCHES, type Product } from '../data/catalog';
import { filterAndSortProducts, formatINR } from '../utils/storeLogic';

interface SearchOverlayProps {
  open: boolean;
  query: string;
  products: Product[];
  onQueryChange: (q: string) => void;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenGiftFinder?: () => void;
}

export function SearchOverlay({
  open,
  query,
  products,
  onQueryChange,
  onClose,
  onSelectProduct,
  onOpenGiftFinder,
}: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const matches = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: 'All',
        occasion: null,
        maxPrice: Infinity,
        searchQuery: query,
        sortBy: 'featured',
      }),
    [products, query]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search collection"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close search overlay"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full glass-dropdown animate-slide-in-top">
        <div className="max-w-[1160px] mx-auto px-4 md:px-10 py-6 md:py-8">
          <div className="flex items-center gap-4 border-b border-[#181715]/30 pb-3">
            <Search className="w-5 h-5 text-[#8E6B32] shrink-0" strokeWidth={1.35} />
            <label htmlFor="global-search-input" className="sr-only">
              Search Dreamy Dwellings products
            </label>
            <input
              id="global-search-input"
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search vases, Buddha sculptures, wall art, palms..."
              className="flex-1 bg-transparent text-lg md:text-xl font-display text-[#181715] placeholder:text-[#5C5850]/60 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="text-xs text-[#5C5850] hover:text-[#181715] cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="p-1.5 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.35} />
            </button>
          </div>

          {/* Popular Searches from live site */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 text-xs text-[#5C5850]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-semibold text-[#8E6B32]">Popular:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onQueryChange(term)}
                  className="link-underline text-[#181715] font-medium cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
            {onOpenGiftFinder && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenGiftFinder();
                }}
                className="link-underline inline-flex items-center gap-1 text-[#1D3530] hover:text-[#8E6B32] font-semibold shrink-0 cursor-pointer"
              >
                <span>Gift Finder</span>
                <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Instant Results Grid */}
          <div className="max-h-[55vh] overflow-y-auto pt-2">
            {matches.length === 0 ? (
              <div className="py-12 text-center space-y-1.5">
                <p className="font-display text-2xl text-[#181715]">No matching pieces</p>
                <p className="text-sm text-[#5C5850]">
                  Try “Buddha”, “Vase”, or “Wall Art”.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-2">
                {matches.slice(0, 8).map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="group glass-card flex items-center gap-3.5 p-2.5 hover:-translate-y-0.5 transition-all text-left cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-16 object-cover bg-[#F1EDE5] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-[#5C5850] truncate">
                        {product.category === 'Planners (Pots)'
                          ? 'Planters & Vases'
                          : product.category}
                      </p>
                      <p className="text-sm font-medium text-[#181715] line-clamp-1">
                        {product.name}
                      </p>
                      <p className="text-xs font-semibold tabular-nums text-[#181715] mt-0.5 inline-flex items-center gap-1">
                        {formatINR(product.price)}
                        <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
