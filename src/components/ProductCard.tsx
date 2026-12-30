import { useMemo, useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';
import { computeVariantPricing, getProductVariants } from '../utils/productOptions';
import type { SelectedVariantPayload } from './ProductDrawer';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product) => void;
  onAddToCart: (
    product: Product,
    sourceRect?: DOMRect,
    variant?: SelectedVariantPayload
  ) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelect,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [justPopped, setJustPopped] = useState(false);
  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);

  const variants = useMemo(() => getProductVariants(product), [product]);
  const activeSize = variants.sizes[0];
  const activeFinish = variants.finishes[selectedFinishIdx] ?? variants.finishes[0];
  const pricing = useMemo(
    () => computeVariantPricing(product, activeSize, activeFinish),
    [product, activeSize, activeFinish]
  );

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product.id);
    setJustPopped(true);
    window.setTimeout(() => setJustPopped(false), 320);
  };

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const variantPayload: SelectedVariantPayload | undefined =
      selectedFinishIdx > 0
        ? {
            variantLabel: pricing.variantLabel,
            unitPrice: pricing.unitPrice,
            compareAtPrice: pricing.compareAtPrice,
          }
        : undefined;
    onAddToCart(product, e.currentTarget.getBoundingClientRect(), variantPayload);
  };

  return (
    <article className="group flex flex-col h-full">
      {/* Pure borderless gallery frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F1EDE5] mb-3.5 shadow-[inset_0_0_0_1px_rgba(24,23,21,0.05)]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`View details for ${product.name}`}
          className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
        >
          {imgFailed ? (
            <div className="w-full h-full bg-[#F1EDE5] flex items-center justify-center p-6 text-center">
              <span className="font-display text-lg text-[#5C5850]">{product.name}</span>
            </div>
          ) : (
            <img
              src={product.image}
              alt={product.name}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center photo-editorial transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
            />
          )}
        </button>

        {/* Razor-thin antique-brass top accent on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#8E6B32] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />

        {/* Quiet circular wishlist toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-[#FAF8F3]/88 backdrop-blur-sm text-[#181715] hover:bg-white transition-colors duration-200 cursor-pointer ${
            justPopped ? 'animate-heart-pop' : ''
          }`}
        >
          <Heart
            className="w-[15px] h-[15px]"
            strokeWidth={1.35}
            fill={isWishlisted ? '#1D3530' : 'none'}
            stroke={isWishlisted ? '#1D3530' : 'currentColor'}
          />
        </button>

        {/* Subtle Quick Add bar sliding up on hover */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="btn-primary w-full py-2.5 px-4 bg-[#132223]/94 backdrop-blur-sm text-[#FAF8F3] text-xs font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#1D3530] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.4} />
            <span>Quick Add</span>
          </button>
        </div>
      </div>

      {/* Crisp unboxed museum-style metadata */}
      <div className="flex flex-col flex-1 justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[10.5px] tracking-[0.1em] uppercase text-[#5C5850] truncate">
              {product.category === 'Planners (Pots)' ? 'Planters & Vases' : product.category}
              {product.deal && (
                <>
                  <span className="mx-1.5 opacity-35" aria-hidden="true">·</span>
                  <span className="text-[#8E6B32] font-semibold normal-case tracking-normal">
                    Offer
                  </span>
                </>
              )}
            </p>

            {/* Subtle tactile finish swatch dots */}
            {variants.finishes.length > 1 && (
              <div
                className="flex items-center gap-1.5 shrink-0"
                role="group"
                aria-label={`Finish options for ${product.name}`}
              >
                {variants.finishes.map((finish, idx) => {
                  const isActive = idx === selectedFinishIdx;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      title={finish.label}
                      aria-label={`${finish.label}${finish.priceDelta > 0 ? ` (+${formatINR(finish.priceDelta)})` : ''}`}
                      aria-pressed={isActive}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFinishIdx(idx);
                      }}
                      className={`w-2.5 h-2.5 rounded-full transition-transform duration-150 cursor-pointer border border-[#181715]/18 ${
                        isActive
                          ? 'ring-1 ring-[#8E6B32] ring-offset-[1.5px] ring-offset-[#FAF8F3] scale-105'
                          : 'opacity-75 hover:opacity-100 hover:scale-110'
                      }`}
                      style={{
                        backgroundImage: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.45), transparent 55%), linear-gradient(${finish.swatch}, ${finish.swatch})`,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <h3 className="font-sans text-[14.5px] font-medium text-[#181715] leading-[1.35] line-clamp-2">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="text-left hover:text-[#1D3530] transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>
        </div>

        <div className="mt-auto pt-2 border-t border-[#E7E2D8] flex items-center justify-between gap-2 tabular-nums">
          <div className="flex items-baseline gap-2">
            <span className="text-[14.5px] font-semibold text-[#181715]">
              {formatINR(pricing.unitPrice)}
            </span>
            {pricing.compareAtPrice && (
              <span className="text-[12px] text-[#5C5850] line-through">
                {formatINR(pricing.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-[11.5px] font-medium text-[#8E6B32] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
            {selectedFinishIdx > 0 ? activeFinish.label.split(' ')[0] : 'View →'}
          </span>
        </div>
      </div>
    </article>
  );
}
