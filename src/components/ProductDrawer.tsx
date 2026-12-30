import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Heart,
  Lamp,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';
import {
  checkPincodeDelivery,
  computeVariantPricing,
  getCuratedPairing,
  getProductVariants,
  getSeedReviewsForProduct,
  LIGHTING_MODES,
  summarizeRatings,
  type LightingMode,
  type PincodeEstimate,
  type ProductReviewEntry,
} from '../utils/productOptions';

export interface SelectedVariantPayload {
  variantLabel: string;
  unitPrice: number;
  compareAtPrice?: number;
}

interface ProductDrawerProps {
  product: Product | null;
  allProducts: Product[];
  relatedProducts: Product[];
  isWishlisted: boolean;
  customReviews: ProductReviewEntry[];
  onAddReview: (productId: string, review: ProductReviewEntry) => void;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    sourceRect?: DOMRect,
    variant?: SelectedVariantPayload
  ) => void;
  onAddBundle: (primary: Product, partner: Product, sourceRect?: DOMRect) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

const PINCODE_STORAGE_KEY = 'dd_pincode_v1';

function loadSavedPincode(): string {
  try {
    return window.localStorage.getItem(PINCODE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function ProductDrawer({
  product,
  allProducts,
  relatedProducts,
  isWishlisted,
  customReviews,
  onAddReview,
  onClose,
  onAddToCart,
  onAddBundle,
  onToggleWishlist,
  onSelectProduct,
}: ProductDrawerProps) {
  const [qty, setQty] = useState(1);
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [selectedFinishId, setSelectedFinishId] = useState('');
  const [lightingId, setLightingId] = useState<LightingMode['id']>('daylight');
  const [zoomed, setZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const [pincode, setPincode] = useState<string>(() => loadSavedPincode());
  const [pincodeResult, setPincodeResult] = useState<PincodeEstimate | null>(null);

  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const [openSection, setOpenSection] = useState<'specs' | 'care' | 'shipping'>('specs');
  const [imgFailed, setImgFailed] = useState(false);

  // Review composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewError, setReviewError] = useState('');

  const tabsRef = useRef<HTMLDivElement>(null);

  const variants = useMemo(
    () => (product ? getProductVariants(product) : { sizes: [], finishes: [] }),
    [product]
  );

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setImgFailed(false);
    setZoomed(false);
    setLightboxOpen(false);
    setZoomOrigin({ x: 50, y: 50 });
    setLightingId('daylight');
    setActiveTab('details');
    setOpenSection('specs');
    setComposerOpen(false);
    setReviewError('');
    setSelectedSizeId(variants.sizes[0]?.id ?? '');
    setSelectedFinishId(variants.finishes[0]?.id ?? '');
    const savedPin = loadSavedPincode();
    if (savedPin) {
      setPincode(savedPin);
      setPincodeResult(checkPincodeDelivery(savedPin, product.price));
    } else {
      setPincodeResult(null);
    }
  }, [product?.id]);

  // Close lightbox before closing the drawer on Escape
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxOpen]);

  const selectedSize =
    variants.sizes.find((s) => s.id === selectedSizeId) ?? variants.sizes[0];
  const selectedFinish =
    variants.finishes.find((f) => f.id === selectedFinishId) ?? variants.finishes[0];

  const pricing = useMemo(() => {
    if (!product) {
      return { unitPrice: 0, compareAtPrice: undefined, savings: 0, dimensions: '', variantLabel: '' };
    }
    return computeVariantPricing(product, selectedSize, selectedFinish);
  }, [product, selectedSize, selectedFinish]);

  // Keep shipping eligibility synced when variant price changes
  useEffect(() => {
    if (pincodeResult?.valid && pincode.trim().length === 6) {
      setPincodeResult(checkPincodeDelivery(pincode, pricing.unitPrice));
    }
  }, [pricing.unitPrice]);

  const allReviews = useMemo(() => {
    if (!product) return [];
    return [...customReviews, ...getSeedReviewsForProduct(product)];
  }, [product, customReviews]);

  const ratingSummary = useMemo(() => summarizeRatings(allReviews), [allReviews]);

  const curatedPairing = useMemo(
    () => (product ? getCuratedPairing(product, allProducts) : null),
    [product, allProducts]
  );

  if (!product) return null;

  const displayCategory =
    product.category === 'Planners (Pots)' ? 'Planters & Vases' : product.category;
  const activeLighting =
    LIGHTING_MODES.find((m) => m.id === lightingId) ?? LIGHTING_MODES[0];

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkPincodeDelivery(pincode, pricing.unitPrice);
    setPincodeResult(res);
    if (res.valid) {
      try {
        window.localStorage.setItem(PINCODE_STORAGE_KEY, pincode.replace(/\D/g, ''));
      } catch {}
    }
  };

  const handleJumpToReviews = () => {
    setActiveTab('reviews');
    window.setTimeout(() => {
      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewAuthor.trim().length < 2) {
      setReviewError('Please enter your name.');
      return;
    }
    if (reviewBody.trim().length < 8) {
      setReviewError('Please share a short impression (at least 8 characters).');
      return;
    }
    const entry: ProductReviewEntry = {
      id: `local-${Date.now()}`,
      author: reviewAuthor.trim(),
      rating: reviewRating,
      title: reviewTitle.trim() || 'Thoughtful craft & finish',
      body: reviewBody.trim(),
      dateLabel: new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
      verified: true,
    };
    onAddReview(product.id, entry);
    setReviewAuthor('');
    setReviewTitle('');
    setReviewBody('');
    setReviewRating(5);
    setReviewError('');
    setComposerOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      {/* Frosted Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close product details"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default"
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-[560px] h-full glass-drawer flex flex-col animate-slide-in-right">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#181715]/10 bg-white/40 shrink-0">
          <p className="text-[11.5px] uppercase tracking-[0.14em] text-[#8E6B32] font-semibold">
            {displayCategory}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-2 -mr-2 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Interactive Image Gallery with Pan-Zoom & Lighting Preview */}
          <div className="space-y-2.5">
            <div className="glass-card p-2">
              <div
                onMouseMove={handlePointerMove}
                onMouseLeave={() => {
                  if (zoomed) setZoomOrigin({ x: 50, y: 50 });
                }}
                onClick={() => !imgFailed && setZoomed((z) => !z)}
                className={`relative aspect-[4/4.05] w-full overflow-hidden bg-[#F1EDE5] ${
                  imgFailed ? '' : zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              >
                {imgFailed ? (
                  <div className="w-full h-full flex items-center justify-center p-8 text-center">
                    <span className="font-display text-2xl text-[#5C5850]">{product.name}</span>
                  </div>
                ) : (
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    style={{
                      filter: activeLighting.filter,
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      transform: zoomed ? 'scale(1.85)' : 'scale(1)',
                    }}
                    className="w-full h-full object-cover transition-[transform,filter] duration-300 ease-out"
                  />
                )}

                {!imgFailed && (
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Open full-screen artwork view"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxOpen(true);
                      }}
                      className="w-9 h-9 rounded-full bg-[#FAF8F3]/90 backdrop-blur-sm border border-[#E2DDD3] text-[#181715] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.45} />
                    </button>
                    <button
                      type="button"
                      aria-label={zoomed ? 'Exit image zoom' : 'Zoom product image'}
                      aria-pressed={zoomed}
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomed((z) => !z);
                      }}
                      className="w-9 h-9 rounded-full bg-[#FAF8F3]/90 backdrop-blur-sm border border-[#E2DDD3] text-[#181715] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                    >
                      {zoomed ? (
                        <ZoomOut className="w-4 h-4" strokeWidth={1.45} />
                      ) : (
                        <ZoomIn className="w-4 h-4" strokeWidth={1.45} />
                      )}
                    </button>
                  </div>
                )}

                {!imgFailed && lightingId !== 'daylight' && (
                  <span className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 bg-[#132223]/82 text-[#FAF8F3] text-[10.5px] tracking-[0.06em] uppercase">
                    {activeLighting.label}
                  </span>
                )}
              </div>
            </div>

            {/* Minimal Lighting Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div
                role="tablist"
                aria-label="Preview lighting"
                className="flex items-center gap-4"
              >
                {LIGHTING_MODES.map((mode) => {
                  const isSelected = lightingId === mode.id;
                  const Icon =
                    mode.id === 'daylight' ? Sun : mode.id === 'warm' ? Lamp : Sparkles;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setLightingId(mode.id)}
                      className={`inline-flex items-center gap-1.5 pb-1 text-[11.5px] font-medium border-b transition-colors cursor-pointer ${
                        isSelected
                          ? 'text-[#181715] border-[#8E6B32]'
                          : 'text-[#5C5850] border-transparent hover:text-[#181715]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
              {zoomed && (
                <span className="text-[11px] text-[#5C5850]">
                  Move cursor to pan
                </span>
              )}
            </div>
          </div>

          {/* Core Identity & Live Pricing */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <p className="text-xs text-[#5C5850]">
                {selectedFinish?.label ?? product.finish}
                <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
                <span className="text-[#1D3530] font-medium">
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </p>

              <button
                type="button"
                onClick={handleJumpToReviews}
                className="inline-flex items-center gap-1.5 text-xs text-[#181715] hover:text-[#8E6B32] transition-colors cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 text-[#8E6B32] fill-[#8E6B32]" />
                <span className="font-semibold tabular-nums">{ratingSummary.average.toFixed(1)}</span>
                <span className="text-[#5C5850] underline underline-offset-4">
                  {ratingSummary.count} {ratingSummary.count === 1 ? 'review' : 'reviews'}
                </span>
              </button>
            </div>

            <h2 className="font-display text-3xl md:text-[2.15rem] leading-[1.08] font-medium text-[#181715] mb-3">
              {product.name}
            </h2>

            <div className="flex items-baseline gap-3 tabular-nums mb-4">
              <span
                data-testid="drawer-live-price"
                className="text-2xl font-semibold text-[#181715]"
              >
                {formatINR(pricing.unitPrice)}
              </span>
              {pricing.compareAtPrice && pricing.savings > 0 && (
                <>
                  <span className="text-sm text-[#5C5850] line-through">
                    {formatINR(pricing.compareAtPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#8E6B32]">
                    Save {formatINR(pricing.savings)}
                  </span>
                </>
              )}
            </div>

            <p className="text-[14px] leading-[1.68] text-[#5C5850] mb-5">
              {product.description}
            </p>

            {/* Size Selector */}
            {variants.sizes.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#181715]">Size</span>
                  <span className="text-[#5C5850]">{pricing.dimensions}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {variants.sizes.map((size) => {
                    const active = selectedSize?.id === size.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedSizeId(size.id)}
                        className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#132223] text-[#FAF8F3] border-[#132223]'
                            : 'bg-white text-[#181715] border-[#DCD6CA] hover:border-[#8E6B32]'
                        }`}
                      >
                        <span>{size.label}</span>
                        {size.priceDelta > 0 && (
                          <span
                            className={`ml-1.5 text-[11px] tabular-nums ${
                              active ? 'text-[#D8BC84]' : 'text-[#5C5850]'
                            }`}
                          >
                            +{formatINR(size.priceDelta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Finish Swatch Selector */}
            {variants.finishes.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#181715]">Finish</span>
                  <span className="text-[#5C5850]">
                    {selectedFinish?.label}
                    {selectedFinish && selectedFinish.priceDelta > 0
                      ? ` (+${formatINR(selectedFinish.priceDelta)})`
                      : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {variants.finishes.map((finish) => {
                    const active = selectedFinish?.id === finish.id;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Select ${finish.label} finish`}
                        onClick={() => setSelectedFinishId(finish.id)}
                        className={`inline-flex items-center gap-2 pl-2 pr-3 py-1.5 border text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1D3530] bg-white text-[#181715] font-medium'
                            : 'border-[#DCD6CA] bg-white/60 text-[#5C5850] hover:border-[#8E6B32] hover:text-[#181715]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#181715]/20 shrink-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]"
                          style={{
                            backgroundColor: finish.swatch,
                            backgroundImage:
                              'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.42), transparent 58%)',
                          }}
                        />
                        <span className="whitespace-nowrap">{finish.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Add to Bag */}
            <div className="flex items-stretch gap-3 mb-4">
              <div className="glass-input inline-flex items-center">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3.5 py-3 text-[#181715] hover:bg-white/70 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-medium tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3.5 py-3 text-[#181715] hover:bg-white/70 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={(e) =>
                  onAddToCart(product, qty, e.currentTarget.getBoundingClientRect(), {
                    variantLabel: pricing.variantLabel,
                    unitPrice: pricing.unitPrice,
                    compareAtPrice: pricing.compareAtPrice,
                  })
                }
                className="btn-primary flex-1 px-6 py-3.5 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#132223] transition-colors cursor-pointer"
              >
                Add to Bag · {formatINR(pricing.unitPrice * qty)}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isWishlisted}
                className="glass-input px-3.5 text-[#181715] hover:border-[#1D3530] transition-colors cursor-pointer"
              >
                <Heart
                  className="w-4 h-4"
                  fill={isWishlisted ? '#1D3530' : 'none'}
                  stroke={isWishlisted ? '#1D3530' : 'currentColor'}
                />
              </button>
            </div>

            {/* Pincode Delivery & COD Check */}
            <form
              onSubmit={handleCheckPincode}
              className="border border-[#E2DDD3] bg-white/80 p-4 space-y-2.5 mb-4"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="drawer-pincode"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#181715]"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#8E6B32]" />
                  <span>Delivery & COD Check</span>
                </label>
                {pincodeResult?.valid && (
                  <span className="text-[11px] font-medium text-[#1D3530]">
                    {pincodeResult.cityLabel}
                  </span>
                )}
              </div>

              <div className="flex items-end gap-3">
                <input
                  id="drawer-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN (e.g. 110095)"
                  value={pincode}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    setPincode(digits);
                    if (pincodeResult && !pincodeResult.valid) setPincodeResult(null);
                  }}
                  className="input-architectural flex-1 py-2 text-xs tabular-nums placeholder:text-[#5C5850]/65"
                />
                <button
                  type="submit"
                  className="btn-primary px-4 py-2 bg-[#132223] text-[#FAF8F3] text-xs font-semibold hover:bg-[#1D3530] transition-colors cursor-pointer"
                >
                  Check
                </button>
              </div>

              {pincodeResult && !pincodeResult.valid && (
                <p className="text-[11.5px] text-[#9E3A2B]">{pincodeResult.error}</p>
              )}

              {pincodeResult?.valid && (
                <div className="pt-1 space-y-1 text-[11.5px] text-[#5C5850]">
                  <p className="text-[#181715] font-medium">
                    Estimated delivery: <span className="text-[#1D3530]">{pincodeResult.dateRange}</span>{' '}
                    ({pincodeResult.windowLabel})
                  </p>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1 text-[#1D3530]">
                      <Check className="w-3 h-3" />
                      Cash on Delivery eligible
                    </span>
                    <span aria-hidden="true" className="opacity-35">·</span>
                    <span>{pincodeResult.shippingLabel}</span>
                  </p>
                  <p className="text-[11px] text-[#5C5850]/85">{pincodeResult.dispatchNote}</p>
                </div>
              )}
            </form>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-[#5C5850] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#1D3530]" />
                Free delivery over ₹4,999
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1D3530]" />
                7-day replacement guarantee
              </span>
            </div>
          </div>

          {/* Curated Pairing Bundle Card */}
          {curatedPairing && (
            <div className="border border-[#E2DDD3] bg-[#F6F2EA] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10.5px] uppercase tracking-[0.14em] font-semibold text-[#8E6B32]">
                    Complete the Corner · Save 10%
                  </p>
                  <p className="text-xs text-[#5C5850] mt-0.5">
                    {curatedPairing.pairingLabel}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-semibold text-[#181715]">
                    {formatINR(curatedPairing.bundlePrice)}
                  </p>
                  <p className="text-[11px] text-[#5C5850] line-through">
                    {formatINR(curatedPairing.combinedPrice)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-14 object-cover bg-[#F1EDE5] border border-[#E2DDD3]"
                  />
                  <span className="text-xs font-medium text-[#8E6B32]">+</span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(curatedPairing.partner)}
                    className="w-12 h-14 overflow-hidden bg-[#F1EDE5] border border-[#E2DDD3] cursor-pointer"
                  >
                    <img
                      src={curatedPairing.partner.image}
                      alt={curatedPairing.partner.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#181715] line-clamp-1">
                    {curatedPairing.partner.name}
                  </p>
                  <p className="text-[11px] text-[#1D3530] font-medium">
                    Save {formatINR(curatedPairing.bundleSavings)} together
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) =>
                    onAddBundle(
                      product,
                      curatedPairing.partner,
                      e.currentTarget.getBoundingClientRect()
                    )
                  }
                  className="px-3.5 py-2 bg-[#132223] text-[#FAF8F3] text-[11px] font-semibold tracking-wide hover:bg-[#1D3530] transition-colors shrink-0 cursor-pointer"
                >
                  Add Pair
                </button>
              </div>
            </div>
          )}

          {/* Tabbed Details & Per-Product Reviews */}
          <div ref={tabsRef} className="pt-2 scroll-mt-4">
            <div
              role="tablist"
              aria-label="Product information tabs"
              className="flex items-center gap-7 border-b border-[#E2DDD3] mb-4"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'details'}
                onClick={() => setActiveTab('details')}
                className={`pb-2.5 text-xs font-semibold tracking-[0.06em] uppercase border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'details'
                    ? 'border-[#132223] text-[#181715]'
                    : 'border-transparent text-[#5C5850] hover:text-[#181715]'
                }`}
              >
                Details & Care
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                onClick={() => setActiveTab('reviews')}
                className={`pb-2.5 text-xs font-semibold tracking-[0.06em] uppercase border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'reviews'
                    ? 'border-[#132223] text-[#181715]'
                    : 'border-transparent text-[#5C5850] hover:text-[#181715]'
                }`}
              >
                Reviews ({ratingSummary.count})
              </button>
            </div>

            {activeTab === 'details' ? (
              <div className="divide-y divide-[#E2DDD3] border-b border-[#E2DDD3]">
                {[
                  {
                    id: 'specs' as const,
                    title: 'Dimensions & Material',
                    body: `${product.material}. Selected size: ${pricing.dimensions}. Finish: ${
                      selectedFinish?.label ?? product.finish
                    }.`,
                  },
                  {
                    id: 'care' as const,
                    title: 'Care Guidance',
                    body: product.care,
                  },
                  {
                    id: 'shipping' as const,
                    title: 'Packaging & Delivery',
                    body: 'Protected in multi-layer cushioning and processed within 1–2 business days from our New Delhi studio. Standard shipping delivers in 4–6 business days across India.',
                  },
                ].map((item) => {
                  const isOpen = openSection === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenSection(isOpen ? 'specs' : item.id)}
                        className="w-full py-3.5 flex items-center justify-between text-left text-sm font-medium text-[#181715] cursor-pointer"
                      >
                        <span>{item.title}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#5C5850] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-4 text-sm leading-relaxed text-[#5C5850]">
                          {item.body}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-5">
                {/* Editorial Rating Summary */}
                <div className="border border-[#E2DDD3] bg-white/80 p-4 flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="sm:pr-5 sm:border-r border-[#E2DDD3] shrink-0 text-center sm:text-left">
                    <p className="font-display text-4xl leading-none text-[#181715] tabular-nums mb-1.5">
                      {ratingSummary.average.toFixed(1)}
                    </p>
                    <div className="flex items-center justify-center sm:justify-start gap-0.5 mb-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= Math.round(ratingSummary.average)
                              ? 'text-[#8E6B32] fill-[#8E6B32]'
                              : 'text-[#DCD6CA]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-[#5C5850]">
                      {ratingSummary.count} {ratingSummary.count === 1 ? 'review' : 'reviews'}
                    </p>
                  </div>

                  <div className="flex-1 space-y-1.5">
                    {ratingSummary.breakdown.map((row) => (
                      <div key={row.star} className="flex items-center gap-2.5 text-[11px] text-[#5C5850]">
                        <span className="w-6 tabular-nums">{row.star}★</span>
                        <div className="flex-1 h-1.5 bg-[#EFEAE0] overflow-hidden">
                          <div
                            className="h-full bg-[#8E6B32] transition-all duration-300"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="w-6 text-right tabular-nums">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Write a review toggle */}
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#181715]">Customer impressions</p>
                  <button
                    type="button"
                    onClick={() => setComposerOpen((v) => !v)}
                    className="text-xs font-medium text-[#1D3530] underline underline-offset-4 hover:text-[#8E6B32] transition-colors cursor-pointer"
                  >
                    {composerOpen ? 'Cancel' : 'Write a review'}
                  </button>
                </div>

                {composerOpen && (
                  <form
                    onSubmit={handleSubmitReview}
                    className="border border-[#E2DDD3] bg-white p-4 space-y-3 animate-fade-in"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#181715]">Rating:</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-label={`Rate ${n} out of 5`}
                          onClick={() => setReviewRating(n)}
                          className="p-0.5 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              n <= reviewRating
                                ? 'text-[#8E6B32] fill-[#8E6B32]'
                                : 'text-[#DCD6CA]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Your name"
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        className="input-architectural py-2 text-xs placeholder:text-[#5C5850]/65"
                      />
                      <input
                        type="text"
                        placeholder="Short headline (optional)"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        className="input-architectural py-2 text-xs placeholder:text-[#5C5850]/65"
                      />
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Share how this piece looks in your space..."
                      value={reviewBody}
                      onChange={(e) => setReviewBody(e.target.value)}
                      className="input-architectural w-full py-2 text-xs resize-none placeholder:text-[#5C5850]/65"
                    />

                    {reviewError && <p className="text-[11px] text-[#9E3A2B]">{reviewError}</p>}

                    <button
                      type="submit"
                      className="btn-primary px-5 py-2 bg-[#132223] text-[#FAF8F3] text-xs font-semibold hover:bg-[#1D3530] transition-colors cursor-pointer"
                    >
                      Post Review
                    </button>
                  </form>
                )}

                {/* Review List */}
                <ul className="divide-y divide-[#E2DDD3] border-t border-[#E2DDD3]">
                  {allReviews.map((rev) => (
                    <li key={rev.id} className="py-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3 h-3 ${
                                n <= rev.rating
                                  ? 'text-[#8E6B32] fill-[#8E6B32]'
                                  : 'text-[#DCD6CA]'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-[#5C5850]">{rev.dateLabel}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#181715]">{rev.title}</p>
                      <p className="text-[13px] leading-relaxed text-[#5C5850]">{rev.body}</p>
                      <p className="text-[11px] text-[#5C5850] pt-0.5">
                        <strong className="font-medium text-[#181715]">{rev.author}</strong>
                        {rev.verified && (
                          <>
                            <span className="mx-1.5 opacity-40" aria-hidden="true">·</span>
                            <span className="text-[#1D3530]">Verified buyer</span>
                          </>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* You May Also Like */}
          {relatedProducts.length > 0 && (
            <div className="pt-4 border-t border-[#E2DDD3]">
              <h3 className="font-display text-2xl font-medium text-[#181715] mb-4">
                You may also like
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {relatedProducts.slice(0, 3).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProduct(rel)}
                    className="group glass-card p-1.5 text-left cursor-pointer"
                  >
                    <div className="aspect-square overflow-hidden bg-[#F1EDE5] mb-2">
                      <img
                        src={rel.image}
                        alt={rel.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="text-xs font-medium text-[#181715] line-clamp-2 leading-snug px-0.5">
                      {rel.name}
                    </p>
                    <p className="text-xs text-[#5C5850] tabular-nums mt-0.5 px-0.5 pb-0.5">
                      {formatINR(rel.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Gallery Lightbox */}
      {lightboxOpen && !imgFailed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen view of ${product.name}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[70] bg-[#0E1819]/94 backdrop-blur-md flex flex-col items-center justify-center p-6 sm:p-10 animate-fade-in cursor-zoom-out"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            aria-label="Close full-screen view"
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center border border-[#FAF8F3]/28 text-[#FAF8F3] hover:bg-[#FAF8F3] hover:text-[#181715] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.4} />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[min(88vw,780px)] bg-[#FAF8F3] p-3 sm:p-4 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.7)] cursor-default"
          >
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              style={{ filter: activeLighting.filter }}
              className="block max-w-full max-h-[70vh] w-auto h-auto object-contain mx-auto"
            />
            <div className="pt-3 flex items-center justify-between gap-6 text-xs text-[#5C5850]">
              <p className="font-display text-lg text-[#181715] truncate">{product.name}</p>
              <p className="shrink-0 tabular-nums text-[#8E6B32] font-medium">
                {activeLighting.label}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
