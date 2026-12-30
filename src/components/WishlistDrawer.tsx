import { useState } from 'react';
import { Heart, Plus, Trash2, X } from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onClearAll: () => void;
  onMoveToCart: (product: Product, sourceRect?: DOMRect) => void;
  onSelectProduct: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  onClose,
  onRemove,
  onClearAll,
  onMoveToCart,
  onSelectProduct,
}: WishlistDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close wishlist"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full max-w-[440px] h-full glass-drawer flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#181715]/10 bg-white/35 shrink-0">
          <h2 className="font-display text-2xl font-medium text-[#181715]">
            Your Wishlist ({products.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist panel"
            className="p-2 -mr-2 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {products.length > 0 && (
          <div className="px-6 py-2.5 bg-white/40 text-xs text-[#5C5850] border-b border-[#181715]/10 flex items-center justify-between">
            <span>Saved pieces</span>
            {!confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-[#181715] font-medium hover:text-[#9E3A2B] underline underline-offset-4 cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>
        )}

        {confirmClear && products.length > 0 && (
          <div className="mx-6 mt-4 glass-card p-4 space-y-3 animate-fade-in">
            <p className="text-xs font-medium text-[#181715]">
              Clear your wishlist? This will remove all saved items.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 py-2 text-xs font-medium border border-[#181715]/15 bg-white/60 text-[#181715] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="flex-1 py-2 text-xs font-medium bg-[#181715] text-[#FAF8F3] cursor-pointer"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {products.length === 0 ? (
            <div className="py-24 text-center space-y-3">
              <Heart className="w-9 h-9 mx-auto text-[#8E6B32]/55" strokeWidth={1.2} />
              <p className="font-display text-3xl text-[#181715]">No saved pieces</p>
              <p className="text-sm text-[#5C5850] max-w-[24ch] mx-auto">
                Tap the heart on any piece to keep it here.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {products.map((product) => (
                <li key={product.id} className="glass-card p-3 flex gap-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="w-20 h-24 bg-[#F1EDE5] shrink-0 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sans text-sm font-medium text-[#181715] line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="p-1 text-[#5C5850] hover:text-[#181715] shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold tabular-nums text-[#181715] mt-1">
                        {formatINR(product.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => onMoveToCart(product, e.currentTarget.getBoundingClientRect())}
                      className="btn-primary mt-3 self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1D3530] text-[#FAF8F3] text-xs font-medium hover:bg-[#132223] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Move to Bag</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
