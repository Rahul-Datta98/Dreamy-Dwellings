import type { Product } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';

interface RecentlyViewedStripProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onClearHistory: () => void;
}

export function RecentlyViewedStrip({
  products,
  onSelectProduct,
  onClearHistory,
}: RecentlyViewedStripProps) {
  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="bg-[#FAF8F3] border-t border-[#E2DDD3] print:hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12 md:py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#8E6B32] font-medium mb-1">
              Recently Viewed
            </p>
            <h2
              id="recently-viewed-heading"
              className="font-display text-2xl md:text-3xl font-normal text-[#181715]"
            >
              Pick up where you <em className="italic font-normal">left off</em>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs text-[#5C5850] hover:text-[#181715] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.slice(0, 6).map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className="group text-left flex flex-col gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F1EDE5] shadow-[inset_0_0_0_1px_rgba(24,23,21,0.05)]">
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover photo-editorial transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-[#8E6B32] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                />
              </div>
              <p className="text-xs font-medium text-[#181715] line-clamp-1 group-hover:text-[#1D3530] transition-colors">
                {product.name}
              </p>
              <p className="text-xs text-[#5C5850] tabular-nums">
                {formatINR(product.price)}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
