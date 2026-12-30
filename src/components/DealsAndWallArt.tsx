import { ArrowRight } from 'lucide-react';
import type { CategoryKey, OccasionKey, Product } from '../data/catalog';
import { HERO_MEDIA, OCCASIONS } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';
import { useReveal } from '../hooks/useReveal';

interface DealsAndWallArtProps {
  dealProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onSelectOccasion: (occasion: OccasionKey) => void;
  onSelectCategory: (cat: CategoryKey) => void;
  onOpenGiftFinder?: () => void;
}

export function DealsAndWallArt({
  dealProducts,
  onSelectProduct,
  onSelectOccasion,
  onSelectCategory,
  onOpenGiftFinder,
}: DealsAndWallArtProps) {
  const dealsReveal = useReveal();
  const wallArtReveal = useReveal();
  const occasionReveal = useReveal();

  return (
    <>
      {/* 03 · Seasonal Offers — Precision Dual Split */}
      {dealProducts.length >= 2 && (
        <section
          ref={dealsReveal.ref}
          aria-labelledby="deals-heading"
          className={`max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24 border-t border-[#E2DDD3] reveal ${
            dealsReveal.visible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E2DDD3]">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-2 flex items-center gap-2.5">
                <span className="h-px w-5 bg-[#8E6B32]/70" aria-hidden="true" />
                <span>03 · Seasonal Offers</span>
              </p>
              <h2
                id="deals-heading"
                className="font-display text-[clamp(2.15rem,3.4vw,3.05rem)] leading-[1.03] font-normal text-[#181715]"
              >
                Deals of the <em className="italic font-normal">Day</em>
              </h2>
            </div>
            <p className="text-sm text-[#5C5850]">
              Select pieces at seasonal pricing
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {dealProducts.slice(0, 2).map((product) => {
              const saved =
                product.compareAtPrice && product.compareAtPrice > product.price
                  ? product.compareAtPrice - product.price
                  : 0;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="group bg-[#FFFFFF] border border-[#E7E2D8] grid grid-cols-1 sm:grid-cols-12 items-stretch overflow-hidden text-left hover:border-[#8E6B32]/55 transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
                >
                  <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#F1EDE5] relative">
                    <img
                      src={product.image}
                      alt={product.name}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
                    <div>
                      <p className="text-xs text-[#8E6B32] font-medium mb-2.5 tabular-nums">
                        {saved > 0 ? `Save ${formatINR(saved)}` : 'Special offer'}
                        <span className="mx-1.5 text-[#181715]/20" aria-hidden="true">·</span>
                        <span className="text-[#5C5850] font-normal">
                          {product.category === 'Planners (Pots)'
                            ? 'Planters & Vases'
                            : product.category}
                        </span>
                      </p>
                      <h3 className="font-display text-2xl md:text-[1.9rem] leading-[1.12] font-normal text-[#181715] mb-3">
                        {product.name}
                      </h3>
                      <p className="text-[13.5px] text-[#5C5850] leading-[1.62]">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#E7E2D8]">
                      <div className="flex items-baseline gap-2.5 tabular-nums">
                        <span className="text-lg font-semibold text-[#181715]">
                          {formatINR(product.price)}
                        </span>
                        {product.compareAtPrice && (
                          <span className="text-xs text-[#5C5850] line-through">
                            {formatINR(product.compareAtPrice)}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D3530] group-hover:text-[#8E6B32] transition-colors">
                        View piece
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 04 · Signature Wall Gallery — Deep Obsidian-Teal Full-Bleed Split */}
      <section
        ref={wallArtReveal.ref}
        aria-labelledby="wall-art-heading"
        className={`bg-[#132223] surface-grain-dark text-[#FAF8F3] reveal ${
          wallArtReveal.visible ? 'is-visible' : ''
        }`}
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 px-5 md:px-10 lg:px-14 py-16 lg:py-24 flex flex-col justify-center lg:border-r lg:border-[#D8BC84]/20">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-6 bg-[#D8BC84]" aria-hidden="true" />
              <p className="text-[11.5px] tracking-[0.16em] uppercase text-[#D8BC84] font-medium">
                04 · Wall Gallery
              </p>
            </div>
            <h2
              id="wall-art-heading"
              className="font-display text-[clamp(2.4rem,3.9vw,3.55rem)] leading-[1.04] font-normal text-[#FAF8F3] mb-5"
            >
              Best Selling <em className="italic font-normal">Wall Art</em>
            </h2>
            <p className="text-[15px] leading-[1.72] text-[#FAF8F3]/80 max-w-[42ch] mb-6">
              Textured teal, alabaster, and gold-leaf compositions framed to bring calm depth and
              warm light to living rooms, foyers, and reading corners.
            </p>
            <p className="text-xs text-[#D8BC84]/85 tracking-[0.04em] mb-9">
              Textured Canvas
              <span className="mx-2 opacity-40" aria-hidden="true">·</span>
              Brushed Champagne Frame
              <span className="mx-2 opacity-40" aria-hidden="true">·</span>
              Ready to Hang
            </p>
            <div>
              <button
                type="button"
                onClick={() => onSelectCategory('Paintings')}
                className="btn-primary group inline-flex items-center gap-3 px-7 py-3.5 bg-[#FAF8F3] text-[#181715] text-[13px] font-semibold tracking-[0.03em] hover:bg-white transition-colors cursor-pointer"
              >
                <span>Shop Wall Art</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[580px] overflow-hidden">
            <img
              src={HERO_MEDIA.wallArt}
              alt="Deep teal and antique gold abstract painting in minimalist living room"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-5 border border-[#D8BC84]/25"
            />
          </div>
        </div>
      </section>

      {/* 05 · Shop by Occasion — Borderless Editorial Strip */}
      <section
        ref={occasionReveal.ref}
        aria-labelledby="occasions-heading"
        className={`max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24 reveal ${
          occasionReveal.visible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E2DDD3]">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-2 flex items-center gap-2.5">
              <span className="h-px w-5 bg-[#8E6B32]/70" aria-hidden="true" />
              <span>05 · Gifting</span>
            </p>
            <h2
              id="occasions-heading"
              className="font-display text-[clamp(2.15rem,3.4vw,3.05rem)] leading-[1.03] font-normal text-[#181715]"
            >
              Gifts for the <em className="italic font-normal">Occasion</em>
            </h2>
          </div>
          <div className="flex flex-col sm:items-end gap-2">
            <p className="text-sm text-[#5C5850] max-w-xs sm:text-right">
              Complimentary linen gift wrapping at checkout.
            </p>
            {onOpenGiftFinder && (
              <button
                type="button"
                onClick={onOpenGiftFinder}
                className="link-underline inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D3530] hover:text-[#8E6B32] transition-colors cursor-pointer"
              >
                <span>Open Gift Finder</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {OCCASIONS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectOccasion(item.key)}
              className="group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#F1EDE5] mb-4">
                <img
                  src={item.image}
                  alt={`${item.title} gift decor collection`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 pb-1">
                <h3 className="font-display text-2xl font-normal text-[#181715] group-hover:text-[#1D3530] transition-colors">
                  {item.title}
                </h3>
                <ArrowRight className="w-4 h-4 text-[#5C5850] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#8E6B32]" />
              </div>
              <p className="text-[13px] text-[#5C5850] leading-snug pb-3 border-b border-[#E2DDD3] group-hover:border-[#8E6B32] transition-colors duration-300">
                {item.subtitle}
              </p>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
