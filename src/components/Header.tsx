import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Gift,
  Heart,
  Menu,
  Package,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { CategoryKey, Product } from '../data/catalog';
import { HERO_MEDIA, PLANT_SUBCATEGORIES, PRODUCTS } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';

interface HeaderProps {
  activeCategory: CategoryKey;
  cartCount: number;
  wishlistCount: number;
  ordersCount: number;
  onSelectCategory: (cat: CategoryKey) => void;
  onSelectProduct?: (product: Product) => void;
  onOpenGiftFinder?: () => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenCart: () => void;
  onResetHome: () => void;
}

interface NavMeta {
  key: Exclude<CategoryKey, 'All'>;
  index: string;
  label: string;
  eyebrow: string;
  headline: string;
  italicWord: string;
  summary: string;
  image: string;
}

const NAV_ITEMS: NavMeta[] = [
  {
    key: 'Plants',
    index: '01',
    label: 'Plants',
    eyebrow: 'Living Greenery',
    headline: 'Botanicals &',
    italicWord: 'Planters',
    summary: 'Architectural palms, ferns, and sculpted trunks styled to thrive without daylight.',
    image: HERO_MEDIA.botanical,
  },
  {
    key: 'Planners (Pots)',
    index: '02',
    label: 'Planters',
    eyebrow: 'Ceramic & Stoneware',
    headline: 'Sculptural',
    italicWord: 'Vessels',
    summary: 'Fluted, cutwork, and kiln-glazed vases shaped for console tables and floral stems.',
    image: HERO_MEDIA.vases,
  },
  {
    key: 'Figures',
    index: '03',
    label: 'Figures',
    eyebrow: 'Sacred Sculptures',
    headline: 'Quiet Poise &',
    italicWord: 'Grace',
    summary: 'Hand-finished Buddha and Ganesha sculptures proportioned for serene entryways.',
    image: HERO_MEDIA.buddha,
  },
  {
    key: 'Paintings',
    index: '04',
    label: 'Wall Art',
    eyebrow: 'Framed Gallery',
    headline: 'Warm Depth on',
    italicWord: 'Canvas',
    summary: 'Textured teal, alabaster, and antique-gold canvases finished ready to hang.',
    image: HERO_MEDIA.wallArt,
  },
  {
    key: 'Flower Sticks',
    index: '05',
    label: 'Florals',
    eyebrow: 'Seasonal Stems',
    headline: 'Everlasting',
    italicWord: 'Blooms',
    summary: 'Real-touch lilies and blossom branches composed for timeless table arrangements.',
    image: HERO_MEDIA.gifting,
  },
];

function BrandCrest({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Minimal architectural arch & horizon emblem */}
      <path
        d="M5 24V13C5 8.02944 9.02944 4 14 4C18.9706 4 23 8.02944 23 13V24"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M9 24V14.5C9 11.4624 11.2386 9 14 9C16.7614 9 19 11.4624 19 14.5V24"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <path d="M3 24H25" stroke="currentColor" strokeWidth="1.2" />
      <path d="M14 13.5V19.5" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M14 15.5C12.2 15.5 11.5 14 11.5 13C12.8 13 13.9 14.1 14 15.5Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M14 17C15.8 17 16.5 15.5 16.5 14.5C15.2 14.5 14.1 15.6 14 17Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
    </svg>
  );
}

export function Header({
  activeCategory,
  cartCount,
  wishlistCount,
  ordersCount,
  onSelectCategory,
  onSelectProduct,
  onOpenGiftFinder,
  onOpenSearch,
  onOpenWishlist,
  onOpenOrders,
  onOpenCart,
  onResetHome,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showPromo, setShowPromo] = useState(true);
  const [codeCopied, setCodeCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCat, setHoveredCat] = useState<Exclude<CategoryKey, 'All'> | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 28);
      const maxScroll =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const activeNavMeta = useMemo(
    () => (hoveredCat ? NAV_ITEMS.find((n) => n.key === hoveredCat) ?? null : null),
    [hoveredCat]
  );

  const previewProducts = useMemo(() => {
    if (!hoveredCat) return [];
    return PRODUCTS.filter((p) => p.category === hoveredCat).slice(0, 3);
  }, [hoveredCat]);

  const scheduleClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredCat(null);
      closeTimerRef.current = null;
    }, 120);
  };

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleNavClick = (cat: CategoryKey) => {
    onSelectCategory(cat);
    setMobileMenuOpen(false);
    setHoveredCat(null);
    const el = document.getElementById('discover-collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyCode = () => {
    try {
      navigator.clipboard?.writeText('DREAMY10').catch(() => {});
    } catch {}
    setCodeCopied(true);
    window.setTimeout(() => setCodeCopied(false), 1800);
  };

  return (
    <div className="sticky top-0 z-40 w-full" onMouseLeave={scheduleClose}>
      {/* Slim Dismissible Editorial Announcement Masthead */}
      {showPromo && (
        <div className="relative bg-[#0E1819] text-[#FAF8F3] h-8 px-4 flex items-center justify-center text-[11px] tracking-[0.06em] border-b border-[#D8BC84]/22">
          <div className="truncate pr-7 flex items-center gap-3">
            <span className="text-[#FAF8F3]/88">Complimentary delivery over ₹4,999</span>
            <span className="hidden sm:inline text-[#D8BC84]/55 text-[8px]" aria-hidden="true">
              ◆
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Copy promo code DREAMY10"
              className="hidden sm:inline-flex items-center gap-1.5 text-[#D8BC84] hover:text-white transition-colors cursor-pointer"
            >
              {codeCopied ? (
                <>
                  <Check className="w-3 h-3" strokeWidth={2} />
                  <span>DREAMY10 copied</span>
                </>
              ) : (
                <>
                  <span>Code</span>
                  <span className="underline underline-offset-4 decoration-[#D8BC84]/60 font-semibold tracking-[0.09em]">
                    DREAMY10
                  </span>
                  <span className="text-[#FAF8F3]/70">for 10% off</span>
                </>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowPromo(false)}
            aria-label="Dismiss shipping announcement"
            className="absolute right-3 p-1 text-[#FAF8F3]/58 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.4} />
          </button>
        </div>
      )}

      <header
        className={`relative w-full transition-all duration-300 ${
          scrolled ? 'header-surface-scrolled' : 'header-surface'
        }`}
      >
        <div
          className={`max-w-[1440px] mx-auto px-3.5 sm:px-5 md:px-10 flex items-center justify-between gap-1.5 sm:gap-8 transition-[height] duration-300 ${
            scrolled ? 'h-15 md:h-[68px]' : 'h-16 md:h-[82px]'
          }`}
        >
          {/* Zone 1: Architectural Crest + Sculpted Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-1.5 -ml-1 text-[#181715] hover:text-[#1D3530] transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.35} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.35} />
              )}
            </button>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onResetHome();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <BrandCrest className="hidden sm:block w-[24px] h-[24px] md:w-[25px] md:h-[25px] text-[#8E6B32] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[1px] shrink-0" />
              <span className="font-display text-[1.28rem] sm:text-[1.72rem] md:text-[1.95rem] font-medium tracking-[-0.02em] text-[#181715] group-hover:text-[#1D3530] transition-colors leading-none">
                Dreamy <em className="italic font-normal text-[#1D3530]">Dwellings</em>
              </span>
            </a>
          </div>

          {/* Zone 2: Balanced Single-Line Navigation with Gallery Previews */}
          <nav
            aria-label="Primary categories"
            onMouseEnter={cancelClose}
            className="hidden md:flex items-center gap-6 lg:gap-9 text-[13.5px] font-medium tracking-[0.015em] text-[#5C5850]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeCategory === item.key;
              const isHovered = hoveredCat === item.key;
              return (
                <div
                  key={item.key}
                  className="relative"
                  onMouseEnter={() => {
                    cancelClose();
                    setHoveredCat(item.key);
                  }}
                >
                  <button
                    type="button"
                    data-active={isActive || isHovered}
                    aria-expanded={isHovered}
                    onClick={() => handleNavClick(item.key)}
                    className={`link-underline inline-flex items-center gap-1 py-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive || isHovered ? 'text-[#181715]' : 'hover:text-[#181715]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform duration-200 ${
                        isHovered
                          ? 'rotate-180 text-[#8E6B32] opacity-100'
                          : 'opacity-40'
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Precision Utility Actions */}
          <div className="flex items-center gap-0 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search collection"
              title="Search"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center text-[#181715] hover:bg-[#181715]/[0.045] hover:text-[#8E6B32] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <Search className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.35} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Open wishlist (${wishlistCount} saved)`}
              title="Saved Pieces"
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center text-[#181715] hover:bg-[#181715]/[0.045] hover:text-[#8E6B32] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <Heart className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.35} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 text-[10px] font-semibold tabular-nums text-[#8E6B32] leading-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenOrders}
              aria-label={`Open orders (${ordersCount} placed)`}
              title="My Orders"
              className="relative hidden sm:inline-flex w-9 h-9 rounded-full items-center justify-center text-[#181715] hover:bg-[#181715]/[0.045] hover:text-[#8E6B32] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <Package className="w-[17px] h-[17px]" strokeWidth={1.35} />
              {ordersCount > 0 && (
                <span className="absolute top-0.5 right-0.5 text-[10px] font-semibold tabular-nums text-[#8E6B32] leading-none">
                  {ordersCount}
                </span>
              )}
            </button>

            <span
              aria-hidden="true"
              className="hidden sm:block h-5 w-px bg-[#D8D2C6] mx-1.5"
            />

            <button
              type="button"
              data-cart-target="true"
              onClick={onOpenCart}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="btn-primary ml-1 sm:ml-0 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4.5 py-2 sm:py-2.5 bg-[#132223] text-[#FAF8F3] text-[11px] sm:text-xs font-medium tracking-[0.04em] hover:bg-[#1D3530] border border-[#132223] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530] focus-visible:ring-offset-2"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#D8BC84]" strokeWidth={1.45} />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Hairline antique-brass scroll progress rule */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-transparent pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-[#1D3530] via-[#8E6B32] to-[#D8BC84] origin-left transition-transform duration-75"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>

        {/* Mobile Editorial Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile categories"
            className="md:hidden border-t border-[#E2DDD3] bg-[#FAF8F3] surface-grain px-5 py-4 flex flex-col animate-fade-in shadow-[0_24px_50px_-24px_rgba(14,24,25,0.28)]"
          >
            <button
              type="button"
              onClick={() => handleNavClick('All')}
              className="text-left py-3 border-b border-[#E2DDD3] flex items-center justify-between cursor-pointer"
            >
              <span className="font-display text-xl text-[#181715]">All Collections</span>
              <ArrowRight className="w-4 h-4 text-[#8E6B32]" strokeWidth={1.35} />
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                className="text-left py-3 border-b border-[#E2DDD3]/75 flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-baseline gap-3">
                  <span className="text-[10.5px] font-medium text-[#8E6B32] tabular-nums">
                    {item.index}
                  </span>
                  <span className="font-display text-xl text-[#181715]">{item.label}</span>
                </span>
                <span className="text-[11px] text-[#5C5850]">{item.eyebrow}</span>
              </button>
            ))}
            <div className="pt-3 flex items-center justify-between gap-4">
              {onOpenGiftFinder && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenGiftFinder();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D3530] py-2 cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.4} />
                  <span>Gift Finder</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrders();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5850] py-2 ml-auto cursor-pointer"
              >
                <span>My Orders</span>
                <span className="text-[#8E6B32] font-semibold tabular-nums">({ordersCount})</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Desktop Architectural Lookbook Mega-Drawer */}
      {activeNavMeta && (
        <div
          className="hidden md:block absolute z-50 left-0 right-0 top-full"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="bg-[#FAF8F3]/98 backdrop-blur-2xl border-b border-[#D8D2C6] shadow-[0_34px_75px_-30px_rgba(14,24,25,0.34)] animate-fade-in">
            <div className="max-w-[1440px] mx-auto px-10 py-9 grid grid-cols-12 gap-10 items-stretch">
              {/* Left Column: Chapter Intro + Sub-links or Highlights */}
              <div className="col-span-4 flex flex-col justify-between gap-6 pr-6 border-r border-[#E2DDD3]">
                <div>
                  <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-2.5 flex items-center gap-2">
                    <span className="tabular-nums">{activeNavMeta.index}</span>
                    <span className="h-px w-4 bg-[#8E6B32]/65" aria-hidden="true" />
                    <span>{activeNavMeta.eyebrow}</span>
                  </p>
                  <h3 className="font-display text-[2.2rem] leading-[1.06] font-normal text-[#181715] mb-3">
                    {activeNavMeta.headline}{' '}
                    <em className="italic font-normal text-[#1D3530]">
                      {activeNavMeta.italicWord}
                    </em>
                  </h3>
                  <p className="text-[13.5px] leading-[1.65] text-[#5C5850] max-w-[34ch]">
                    {activeNavMeta.summary}
                  </p>
                </div>

                {activeNavMeta.key === 'Plants' && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#5C5850]">
                    {PLANT_SUBCATEGORIES.flatMap((g) => g.items.slice(0, 2)).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => handleNavClick('Plants')}
                        className="link-underline hover:text-[#181715] cursor-pointer"
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-6 pt-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick(activeNavMeta.key)}
                    className="btn-primary group inline-flex items-center gap-2.5 px-5 py-2.5 bg-[#132223] text-[#FAF8F3] text-xs font-medium tracking-[0.03em] hover:bg-[#1D3530] cursor-pointer"
                  >
                    <span>Explore {activeNavMeta.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                  {onOpenGiftFinder && (
                    <button
                      type="button"
                      onClick={() => {
                        setHoveredCat(null);
                        onOpenGiftFinder();
                      }}
                      className="link-underline inline-flex items-center gap-1.5 text-xs font-medium text-[#1D3530] hover:text-[#8E6B32] cursor-pointer"
                    >
                      <span>Gift Finder</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Middle Column: 3 Real Curated Pieces */}
              <div className="col-span-4 flex flex-col justify-between">
                <p className="text-[10.5px] tracking-[0.18em] uppercase text-[#5C5850] font-medium mb-3">
                  Featured in {activeNavMeta.label}
                </p>
                <div className="space-y-3 flex-1">
                  {previewProducts.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        setHoveredCat(null);
                        if (onSelectProduct) onSelectProduct(prod);
                        else handleNavClick(activeNavMeta.key);
                      }}
                      className="group w-full flex items-center gap-3.5 p-2 bg-white border border-[#EAE5DC] hover:border-[#8E6B32]/55 transition-colors text-left cursor-pointer"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-14 object-cover bg-[#F1EDE5] photo-editorial shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12.5px] font-medium text-[#181715] line-clamp-1 group-hover:text-[#1D3530]">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-[#5C5850] mt-0.5 truncate">{prod.finish}</p>
                        <p className="text-xs font-semibold tabular-nums text-[#8E6B32] mt-0.5">
                          {formatINR(prod.price)}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5C5850] opacity-0 group-hover:opacity-100 group-hover:text-[#8E6B32] transition-all mr-1 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Framed Editorial Lookbook Plate */}
              <button
                type="button"
                onClick={() => handleNavClick(activeNavMeta.key)}
                className="col-span-4 group relative overflow-hidden min-h-[220px] bg-[#132223] text-left cursor-pointer frame-brackets"
              >
                <img
                  src={activeNavMeta.image}
                  alt={`${activeNavMeta.label} lookbook preview`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/88 via-[#0E1819]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10.5px] tracking-[0.16em] uppercase text-[#D8BC84]">
                      New Delhi Curation
                    </p>
                    <p className="font-display text-xl text-[#FAF8F3] leading-tight mt-0.5">
                      Shop {activeNavMeta.label}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#D8BC84] transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
