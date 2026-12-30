/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import {
  BRAND_INFO,
  PRODUCTS,
  type CategoryKey,
  type OccasionKey,
  type Product,
} from './data/catalog';
import {
  calculateCartTotals,
  filterAndSortProducts,
  upsertCartItem,
  type CartItem,
  type SortOption,
} from './utils/storeLogic';
import { Header } from './components/Header';
import { HeroSlideshow } from './components/HeroSlideshow';
import { EditorialBento } from './components/EditorialBento';
import { CatalogSection, PRICE_RANGE_OPTIONS, type PriceRangeKey } from './components/CatalogSection';
import { DealsAndWallArt } from './components/DealsAndWallArt';
import { CraftStoryBand } from './components/CraftStoryBand';
import { ReviewsSection } from './components/ReviewsSection';
import { RecentlyViewedStrip } from './components/RecentlyViewedStrip';
import { Footer, type InfoPageKey } from './components/Footer';
import { ProductDrawer, type SelectedVariantPayload } from './components/ProductDrawer';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { OrdersDrawer } from './components/OrdersDrawer';
import { GiftFinderDrawer } from './components/GiftFinderDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { InfoDrawer } from './components/InfoDrawer';
import { CartParticleLayer, launchCartParticles } from './components/CartParticleLayer';
import type { ProductReviewEntry } from './utils/productOptions';
import {
  upsertSavedAddress,
  type OrderRecord,
  type SavedAddress,
} from './utils/ordersLogic';

const CART_STORAGE_KEY = 'dd_cart_v1';
const WISHLIST_STORAGE_KEY = 'dd_wishlist_v1';
const REVIEWS_STORAGE_KEY = 'dd_reviews_v1';
const ORDERS_STORAGE_KEY = 'dd_orders_v1';
const ADDRESSES_STORAGE_KEY = 'dd_addresses_v1';
const RECENT_STORAGE_KEY = 'dd_recently_viewed_v1';

interface ToastState {
  message: string;
  showViewBag?: boolean;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => loadJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadJson<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<string, ProductReviewEntry[]>>(
    () => loadJson<Record<string, ProductReviewEntry[]>>(REVIEWS_STORAGE_KEY, {})
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    loadJson<SavedAddress[]>(ADDRESSES_STORAGE_KEY, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    loadJson<string[]>(RECENT_STORAGE_KEY, [])
  );

  // Filters & navigation
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('All');
  const [activeOccasion, setActiveOccasion] = useState<OccasionKey | null>(null);
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [onOfferOnly, setOnOfferOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');

  // Panels & Drawers
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [giftFinderOpen, setGiftFinderOpen] = useState(false);
  const [receiptOrderId, setReceiptOrderId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoPage, setInfoPage] = useState<InfoPageKey | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const openCartTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (openCartTimerRef.current !== null) {
        window.clearTimeout(openCartTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviewsByProduct));
    } catch {}
  }, [reviewsByProduct]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ADDRESSES_STORAGE_KEY, JSON.stringify(savedAddresses));
    } catch {}
  }, [savedAddresses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewedIds));
    } catch {}
  }, [recentlyViewedIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openCartTimerRef.current !== null) {
          window.clearTimeout(openCartTimerRef.current);
          openCartTimerRef.current = null;
        }
        setSelectedProduct(null);
        setCartOpen(false);
        setWishlistOpen(false);
        setOrdersOpen(false);
        setGiftFinderOpen(false);
        setReceiptOrderId(null);
        setSearchOpen(false);
        setInfoPage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (message: string, options?: { showViewBag?: boolean; duration?: number }) => {
    setToast({ message, showViewBag: options?.showViewBag });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
      toastTimerRef.current = null;
    }, options?.duration ?? (options?.showViewBag ? 4400 : 2800));
  };

  const handleAddReview = (productId: string, review: ProductReviewEntry) => {
    setReviewsByProduct((prev) => ({
      ...prev,
      [productId]: [review, ...(prev[productId] ?? [])],
    }));
    showToast('Thank you — your review has been posted');
  };

  const wishlistSet = useMemo(() => new Set(wishlist), [wishlist]);
  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistSet.has(p.id)),
    [wishlistSet]
  );

  const dealProducts = useMemo(() => PRODUCTS.filter((p) => p.deal), []);
  const drawerRecommendations = useMemo(() => PRODUCTS.slice(0, 3), []);

  const filteredProducts = useMemo(() => {
    const rangeObj =
      PRICE_RANGE_OPTIONS.find((r) => r.key === priceRange) ?? PRICE_RANGE_OPTIONS[0];
    return filterAndSortProducts(PRODUCTS, {
      category: activeCategory,
      occasion: activeOccasion,
      minPrice: rangeObj.min,
      maxPrice: rangeObj.max,
      onOfferOnly,
      searchQuery: '',
      sortBy,
    });
  }, [activeCategory, activeOccasion, priceRange, onOfferOnly, sortBy]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentlyViewedIds]
  );

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setRecentlyViewedIds((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 6)
    );
  };

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCat = PRODUCTS.filter(
      (p) => p.category === selectedProduct.category && p.id !== selectedProduct.id
    );
    return sameCat.length >= 3
      ? sameCat.slice(0, 3)
      : [...sameCat, ...PRODUCTS.filter((p) => p.id !== selectedProduct.id)].slice(0, 3);
  }, [selectedProduct]);

  const cartTotals = useMemo(() => calculateCartTotals(cart, PRODUCTS), [cart]);

  const handleAddToCart = (
    product: Product,
    qty = 1,
    sourceRect?: DOMRect,
    options?: {
      keepDrawerOpen?: boolean;
      stayOnPage?: boolean;
      variant?: SelectedVariantPayload;
    }
  ) => {
    const keepOpen = Boolean(options?.keepDrawerOpen);
    const stayOnPage = Boolean(options?.stayOnPage);

    if (!keepOpen && !stayOnPage) {
      setSelectedProduct(null);
      setWishlistOpen(false);
    }

    const commitItem = () => {
      setCart((prev) => upsertCartItem(prev, product.id, qty, options?.variant));
      showToast(`Added ${product.name} to your bag`, {
        showViewBag: stayOnPage,
      });
    };

    if (sourceRect) {
      launchCartParticles({
        sourceRect,
        image: product.image,
        targetSelector: keepOpen ? '[data-cart-drawer-target]' : '[data-cart-target]',
        onArrive: commitItem,
      });

      if (!keepOpen && !stayOnPage) {
        if (openCartTimerRef.current !== null) {
          window.clearTimeout(openCartTimerRef.current);
        }
        openCartTimerRef.current = window.setTimeout(() => {
          setCartOpen(true);
          openCartTimerRef.current = null;
        }, 880);
      }
    } else {
      commitItem();
      if (!keepOpen && !stayOnPage) setCartOpen(true);
    }
  };

  const handleUpdateQty = (productId: string, delta: number, variantLabel?: string) => {
    setCart((prev) => upsertCartItem(prev, productId, delta, { variantLabel }));
  };

  const handleAddBundle = (primary: Product, partner: Product, sourceRect?: DOMRect) => {
    setSelectedProduct(null);
    const primaryDiscounted = Math.round(primary.price * 0.9);
    const partnerDiscounted = Math.round(partner.price * 0.9);

    const commitPair = () => {
      setCart((prev) => {
        let next = upsertCartItem(prev, primary.id, 1, {
          variantLabel: 'Curated Pair (−10%)',
          unitPrice: primaryDiscounted,
          compareAtPrice: primary.compareAtPrice ?? primary.price,
        });
        next = upsertCartItem(next, partner.id, 1, {
          variantLabel: 'Curated Pair (−10%)',
          unitPrice: partnerDiscounted,
          compareAtPrice: partner.compareAtPrice ?? partner.price,
        });
        return next;
      });
      showToast('Added curated pair with 10% savings');
    };

    if (sourceRect) {
      launchCartParticles({
        sourceRect,
        image: partner.image,
        targetSelector: '[data-cart-target]',
        onArrive: commitPair,
      });
      if (openCartTimerRef.current !== null) {
        window.clearTimeout(openCartTimerRef.current);
      }
      openCartTimerRef.current = window.setTimeout(() => {
        setCartOpen(true);
        openCartTimerRef.current = null;
      }, 880);
    } else {
      commitPair();
      setCartOpen(true);
    }
  };

  const handleReorder = (order: OrderRecord, sourceRect?: DOMRect) => {
    setOrdersOpen(false);
    const commitReorder = () => {
      setCart((prev) => {
        let next = [...prev];
        for (const item of order.items) {
          next = upsertCartItem(next, item.productId, item.quantity, {
            variantLabel: item.variantLabel,
            unitPrice: item.unitPrice,
            compareAtPrice: item.compareAtPrice,
          });
        }
        return next;
      });
      showToast(`Reordered ${order.itemCount} ${order.itemCount === 1 ? 'piece' : 'pieces'} from #${order.orderId}`);
    };

    if (sourceRect) {
      launchCartParticles({
        sourceRect,
        image: order.items[0]?.image,
        targetSelector: '[data-cart-target]',
        onArrive: commitReorder,
      });
      if (openCartTimerRef.current !== null) {
        window.clearTimeout(openCartTimerRef.current);
      }
      openCartTimerRef.current = window.setTimeout(() => {
        setCartOpen(true);
        openCartTimerRef.current = null;
      }, 880);
    } else {
      commitReorder();
      setCartOpen(true);
    }
  };

  const handleToggleWishlist = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (product) {
        showToast(
          exists ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`
        );
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const scrollToCatalog = () => {
    window.setTimeout(() => {
      document
        .getElementById('discover-collection')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleExploreCategory = (cat: CategoryKey) => {
    setActiveCategory(cat);
    setActiveOccasion(null);
    scrollToCatalog();
  };

  const handleSelectOccasion = (occasion: OccasionKey) => {
    setActiveOccasion(occasion);
    setActiveCategory('All');
    scrollToCatalog();
  };

  const handleResetFilters = () => {
    setActiveCategory('All');
    setActiveOccasion(null);
    setPriceRange('all');
    setOnOfferOnly(false);
    setSortBy('featured');
  };

  const anyRightDrawerOpen = Boolean(
    selectedProduct || cartOpen || wishlistOpen || ordersOpen || giftFinderOpen || infoPage
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#181715]">
      <Header
        activeCategory={activeCategory}
        cartCount={cartTotals.itemCount}
        wishlistCount={wishlist.length}
        ordersCount={orders.length}
        onSelectCategory={handleExploreCategory}
        onSelectProduct={handleSelectProduct}
        onOpenGiftFinder={() => setGiftFinderOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => {
          setReceiptOrderId(null);
          setOrdersOpen(true);
        }}
        onOpenCart={() => setCartOpen(true)}
        onResetHome={handleResetFilters}
      />

      <main className="flex-1 relative z-0 isolate">
        <HeroSlideshow
          onExploreCategory={handleExploreCategory}
          onSelectProduct={handleSelectProduct}
        />

        <EditorialBento onSelectCategory={handleExploreCategory} />

        <CatalogSection
          products={filteredProducts}
          activeCategory={activeCategory}
          activeOccasion={activeOccasion}
          priceRange={priceRange}
          onOfferOnly={onOfferOnly}
          sortBy={sortBy}
          wishlistIds={wishlistSet}
          onCategoryChange={setActiveCategory}
          onClearOccasion={() => setActiveOccasion(null)}
          onPriceRangeChange={setPriceRange}
          onToggleOfferOnly={() => setOnOfferOnly((v) => !v)}
          onSortChange={setSortBy}
          onResetFilters={handleResetFilters}
          onSelectProduct={handleSelectProduct}
          onAddToCart={(p, rect, variant) =>
            handleAddToCart(p, 1, rect, { stayOnPage: true, variant })
          }
          onToggleWishlist={handleToggleWishlist}
        />

        <DealsAndWallArt
          dealProducts={dealProducts}
          onSelectProduct={handleSelectProduct}
          onSelectOccasion={handleSelectOccasion}
          onSelectCategory={handleExploreCategory}
          onOpenGiftFinder={() => setGiftFinderOpen(true)}
        />

        <CraftStoryBand
          onOpenAbout={() => setInfoPage('about')}
          onOpenGiftFinder={() => setGiftFinderOpen(true)}
        />

        <ReviewsSection />

        <RecentlyViewedStrip
          products={recentlyViewedProducts}
          onSelectProduct={handleSelectProduct}
          onClearHistory={() => setRecentlyViewedIds([])}
        />
      </main>

      <Footer
        onOpenInfo={(page) => setInfoPage(page)}
        onSelectWallArt={() => handleExploreCategory('Paintings')}
        onSelectCategory={handleExploreCategory}
        onOpenGiftFinder={() => setGiftFinderOpen(true)}
      />

      {/* Slide-over Drawers & Overlays */}
      <ProductDrawer
        product={selectedProduct}
        allProducts={PRODUCTS}
        relatedProducts={relatedProducts}
        isWishlisted={selectedProduct ? wishlistSet.has(selectedProduct.id) : false}
        customReviews={selectedProduct ? reviewsByProduct[selectedProduct.id] ?? [] : []}
        onAddReview={handleAddReview}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, qty, rect, variant) =>
          handleAddToCart(p, qty, rect, { variant })
        }
        onAddBundle={handleAddBundle}
        onToggleWishlist={handleToggleWishlist}
        onSelectProduct={handleSelectProduct}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={PRODUCTS}
        recommended={drawerRecommendations}
        savedAddresses={savedAddresses}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onAddToCart={(p, rect) => handleAddToCart(p, 1, rect, { keepDrawerOpen: true })}
        onClearCart={() => setCart([])}
        onDeleteAddress={(id) =>
          setSavedAddresses((prev) => prev.filter((a) => a.id !== id))
        }
        onOrderConfirmed={(orderRecord, addressPayload) => {
          setOrders((prev) => [orderRecord, ...prev]);
          setSavedAddresses((prev) => upsertSavedAddress(prev, addressPayload));
          showToast(`Order #${orderRecord.orderId} confirmed`);
        }}
        onOpenOrderReceipt={(orderId) => {
          setCartOpen(false);
          setReceiptOrderId(orderId);
          setOrdersOpen(true);
        }}
        onOpenOrders={() => {
          setCartOpen(false);
          setReceiptOrderId(null);
          setOrdersOpen(true);
        }}
      />

      <OrdersDrawer
        open={ordersOpen}
        orders={orders}
        initialReceiptOrderId={receiptOrderId}
        onClose={() => {
          setOrdersOpen(false);
          setReceiptOrderId(null);
        }}
        onReorder={handleReorder}
        onBrowseCollection={() => handleExploreCategory('All')}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onClearAll={() => {
          setWishlist([]);
          showToast('Wishlist cleared');
        }}
        onMoveToCart={(p, rect) => {
          handleAddToCart(p, 1, rect);
        }}
        onSelectProduct={(p) => {
          setWishlistOpen(false);
          handleSelectProduct(p);
        }}
      />

      <GiftFinderDrawer
        open={giftFinderOpen}
        products={PRODUCTS}
        onClose={() => setGiftFinderOpen(false)}
        onSelectProduct={handleSelectProduct}
        onAddToCart={(p, rect) => handleAddToCart(p, 1, rect, { stayOnPage: true })}
      />

      <SearchOverlay
        open={searchOpen}
        query={searchQuery}
        products={PRODUCTS}
        onQueryChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={handleSelectProduct}
        onOpenGiftFinder={() => setGiftFinderOpen(true)}
      />

      <InfoDrawer page={infoPage} onClose={() => setInfoPage(null)} />

      {/* Quiet Toast Feedback (auto-offsets clear of open right-side drawers on desktop) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 ${
            anyRightDrawerOpen ? 'md:left-[calc(50%-265px)]' : ''
          } z-[60] px-5 py-3 bg-[#132223] text-[#FAF8F3] text-xs font-medium flex items-center gap-3 shadow-xl border border-[#D8BC84]/25 animate-fade-up transition-[left] duration-300 max-w-[calc(100vw-2rem)] print:hidden`}
        >
          <Check className="w-3.5 h-3.5 text-[#D8BC84] shrink-0" />
          <span className="truncate">{toast.message}</span>
          {toast.showViewBag && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setCartOpen(true);
              }}
              className="pl-3 border-l border-[#FAF8F3]/20 text-[#D8BC84] hover:text-white font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              View Bag →
            </button>
          )}
        </div>
      )}

      {/* Subtle WhatsApp Concierge Button */}
      <a
        href={`https://wa.me/${BRAND_INFO.whatsapp}?text=Hi%2C%20I%20have%20a%20query%20about%20a%20product`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="btn-primary fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-[#1D3530] text-[#FAF8F3] flex items-center justify-center shadow-lg hover:bg-[#132223] hover:-translate-y-0.5 transition-all duration-200 print:hidden"
      >
        <MessageCircle className="w-[19px] h-[19px]" strokeWidth={1.4} />
      </a>
      <CartParticleLayer />
    </div>
  );
}
