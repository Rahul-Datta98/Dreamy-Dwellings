import { useMemo, useState } from 'react';
import { Gift, Plus, RotateCcw, X } from 'lucide-react';
import type { OccasionKey, Product } from '../data/catalog';
import {
  GIFT_BUDGET_OPTIONS,
  GIFT_OCCASION_OPTIONS,
  GIFT_SPACE_OPTIONS,
  recommendGifts,
  type GiftBudgetKey,
  type GiftSpaceKey,
} from '../utils/giftFinder';
import { formatINR } from '../utils/storeLogic';

interface GiftFinderDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceRect?: DOMRect) => void;
}

export function GiftFinderDrawer({
  open,
  products,
  onClose,
  onSelectProduct,
  onAddToCart,
}: GiftFinderDrawerProps) {
  const [space, setSpace] = useState<GiftSpaceKey>('gifting');
  const [occasion, setOccasion] = useState<OccasionKey | 'Any'>('Any');
  const [budget, setBudget] = useState<GiftBudgetKey>('any');

  const { matches, relaxedBudget } = useMemo(
    () => recommendGifts(products, { space, occasion, budget }, 6),
    [products, space, occasion, budget]
  );

  if (!open) return null;

  const isFiltered = space !== 'gifting' || occasion !== 'Any' || budget !== 'any';

  const handleReset = () => {
    setSpace('gifting');
    setOccasion('Any');
    setBudget('any');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Gift Finder"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close gift finder"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full max-w-[520px] h-full glass-drawer flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#181715]/10 bg-white/40 shrink-0">
          <div>
            <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium">
              Personal Curation
            </p>
            <h2 className="font-display text-2xl font-medium text-[#181715] leading-tight">
              Gift Finder
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gift finder drawer"
            className="p-2 -mr-2 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.35} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* 01 · Space */}
          <fieldset className="space-y-2.5">
            <legend className="text-[11px] uppercase tracking-[0.16em] text-[#5C5850] font-medium">
              01 · Room or Purpose
            </legend>
            <div className="grid grid-cols-2 gap-2.5">
              {GIFT_SPACE_OPTIONS.map((opt) => {
                const active = space === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSpace(opt.key)}
                    className={`p-3 text-left border transition-colors duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#132223] border-[#132223] text-[#FAF8F3]'
                        : 'bg-white border-[#E2DDD3] text-[#181715] hover:border-[#8E6B32]'
                    }`}
                  >
                    <p className="text-xs font-semibold leading-snug">{opt.label}</p>
                    <p
                      className={`text-[11px] mt-0.5 leading-snug ${
                        active ? 'text-[#FAF8F3]/75' : 'text-[#5C5850]'
                      }`}
                    >
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 02 · Occasion */}
          <fieldset className="space-y-2.5 pt-4 border-t border-[#E2DDD3]">
            <legend className="text-[11px] uppercase tracking-[0.16em] text-[#5C5850] font-medium">
              02 · Occasion
            </legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {GIFT_OCCASION_OPTIONS.map((opt) => {
                const active = occasion === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOccasion(opt)}
                    className={`pb-1 text-xs transition-colors border-b cursor-pointer ${
                      active
                        ? 'border-[#8E6B32] text-[#181715] font-semibold'
                        : 'border-transparent text-[#5C5850] hover:text-[#181715]'
                    }`}
                  >
                    {opt === 'Gift Items' ? 'Everyday Gift' : opt}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 03 · Budget */}
          <fieldset className="space-y-2.5 pt-4 border-t border-[#E2DDD3]">
            <legend className="text-[11px] uppercase tracking-[0.16em] text-[#5C5850] font-medium">
              03 · Budget
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GIFT_BUDGET_OPTIONS.map((opt) => {
                const active = budget === opt.key;
                const shortLabel =
                  opt.key === 'any'
                    ? 'Any'
                    : opt.key === '2500-5000'
                    ? '₹2.5k–₹5k'
                    : opt.label;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBudget(opt.key)}
                    className={`py-2 px-2.5 text-[11.5px] font-medium border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#1D3530] border-[#1D3530] text-[#FAF8F3]'
                        : 'bg-white border-[#E2DDD3] text-[#181715] hover:border-[#8E6B32]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Ranked Results */}
          <div className="pt-5 border-t border-[#E2DDD3] space-y-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-display text-xl text-[#181715]">
                Recommended Pieces{' '}
                <span className="font-sans text-xs font-normal text-[#5C5850] tabular-nums">
                  ({matches.length})
                </span>
              </p>
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11.5px] text-[#5C5850] hover:text-[#181715] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.35} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {relaxedBudget && (
              <p className="text-xs text-[#8E6B32] bg-white border border-[#E2DDD3] px-3 py-2">
                Showing pieces priced closest to your selected range.
              </p>
            )}

            <ul className="space-y-3">
              {matches.map(({ product, reason }) => (
                <li
                  key={product.id}
                  className="glass-card p-3 flex gap-3.5 items-stretch"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    aria-label={`View ${product.name}`}
                    className="w-20 h-24 bg-[#F1EDE5] shrink-0 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover photo-editorial hover:scale-[1.05] transition-transform duration-500"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#8E6B32] font-medium truncate">
                        {reason}
                      </p>
                      <h3 className="font-sans text-[13.5px] font-medium text-[#181715] leading-snug line-clamp-2 mt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-left hover:text-[#1D3530] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#EFEAE0]">
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-sm font-semibold text-[#181715]">
                          {formatINR(product.price)}
                        </span>
                        {product.compareAtPrice && (
                          <span className="text-[11px] text-[#5C5850] line-through">
                            {formatINR(product.compareAtPrice)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-[11.5px] text-[#5C5850] hover:text-[#181715] px-1.5 py-1 cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={(e) =>
                            onAddToCart(product, e.currentTarget.getBoundingClientRect())
                          }
                          className="btn-primary inline-flex items-center gap-1 px-3 py-1.5 bg-[#1D3530] text-[#FAF8F3] text-[11.5px] font-medium hover:bg-[#132223] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quiet Footer Note */}
        <div className="px-6 py-3.5 border-t border-[#181715]/10 bg-white/50 shrink-0 flex items-center gap-2.5 text-xs text-[#5C5850]">
          <Gift className="w-4 h-4 text-[#8E6B32] shrink-0" strokeWidth={1.3} />
          <span>Complimentary linen gift wrap & handwritten note at checkout.</span>
        </div>
      </div>
    </div>
  );
}
