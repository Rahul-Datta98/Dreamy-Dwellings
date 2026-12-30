import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { CategoryKey, Product } from '../data/catalog';
import { HERO_SLIDES, PRODUCTS } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';

interface HeroSlideshowProps {
  onExploreCategory: (category: CategoryKey) => void;
  onSelectProduct: (product: Product) => void;
}

const SLIDE_DURATION = 6800;

const FEATURED_BY_CATEGORY: Record<string, string> = {
  Figures: 'gold-tone-buddha-with-tiered-lotus-sculpture-36',
  Plants: 'artificial-sago-style-palm-plant-164',
  Paintings: 'golden-forest-canopy-on-teal-wall-art-142',
};

const SLIDE_SHORT_LABELS: Record<string, string> = {
  'peace-positivity': 'Sculptures',
  'botanical-calm': 'Botanicals',
  'gallery-walls': 'Wall Art',
};

const HOTSPOT_POSITIONS: Record<string, { left: string; top: string }> = {
  'peace-positivity': { left: '87.5%', top: '48%' },
  'botanical-calm': { left: '73%', top: '34%' },
  'gallery-walls': { left: '73%', top: '33%' },
};

function renderEditorialTitle(id: string, fallback: string) {
  if (id === 'peace-positivity') {
    return (
      <>
        A quiet symbol of <em className="italic font-normal">peace, positivity</em> & grace
      </>
    );
  }
  if (id === 'botanical-calm') {
    return (
      <>
        Living greenery, <em className="italic font-normal">effortlessly</em> preserved
      </>
    );
  }
  if (id === 'gallery-walls') {
    return (
      <>
        Compose walls with <em className="italic font-normal">depth</em> & quiet warmth
      </>
    );
  }
  return fallback;
}

export function HeroSlideshow({ onExploreCategory, onSelectProduct }: HeroSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setParallaxY(Math.min(72, Math.max(0, y * 0.14)));
        raf = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION);
    return () => window.clearInterval(timer);
  }, [paused, index]);

  const active = HERO_SLIDES[index];
  const featuredId = FEATURED_BY_CATEGORY[active.targetCategory];
  const spotlightProduct = PRODUCTS.find((p) => p.id === featuredId) ?? PRODUCTS[0];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="top"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full h-[84vh] min-h-[560px] max-h-[840px] overflow-hidden bg-[#0E1819]"
    >
      {/* Full-bleed sunlit photography */}
      {HERO_SLIDES.map((slide, i) => {
        const isCurrent = i === index;
        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <div
              className="absolute inset-0 will-change-transform"
              style={{ transform: `translate3d(0, ${parallaxY}px, 0)` }}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center ${
                  isCurrent ? 'animate-ken-burns' : ''
                }`}
              />
            </div>
            <div className="absolute inset-0 bg-[#0E1819]/28 sm:bg-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0E1819]/82 via-[#0E1819]/38 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/75 via-transparent to-[#0E1819]/15" />
          </div>
        );
      })}

      {/* Subtle shop-the-room brass hotspot dot (above foreground stacking context) */}
      {HOTSPOT_POSITIONS[active.id] && (
        <button
          type="button"
          onClick={() => onSelectProduct(spotlightProduct)}
          aria-label={`View featured piece: ${spotlightProduct.name}`}
          style={{
            left: HOTSPOT_POSITIONS[active.id].left,
            top: HOTSPOT_POSITIONS[active.id].top,
          }}
          className="hidden lg:flex absolute z-30 w-7 h-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center group cursor-pointer focus-visible:outline-none"
        >
          <span className="relative flex w-3.5 h-3.5 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-[#D8BC84]/60 animate-ping" />
            <span className="relative w-3 h-3 rounded-full bg-[#FAF8F3] border-2 border-[#8E6B32] shadow-md transition-transform duration-200 group-hover:scale-125" />
          </span>
          <span className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-2 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 px-3 py-1.5 bg-[#132223]/94 backdrop-blur-sm border border-[#D8BC84]/35 text-[#FAF8F3] text-[11px] font-medium whitespace-nowrap shadow-lg">
            {spotlightProduct.name} · {formatINR(spotlightProduct.price)}
          </span>
        </button>
      )}

      {/* Editorial Foreground */}
      <div className="relative z-20 h-full max-w-[1440px] mx-auto px-5 md:px-10 flex flex-col justify-between pb-9 md:pb-11 pt-10 md:pt-12">
        {/* Quiet top-left origin line */}
        <div className="flex items-center justify-between">
          <p className="text-[10.5px] tracking-[0.24em] uppercase text-[#FAF8F3]/72 font-medium">
            New Delhi · Est. 2024
          </p>
        </div>

        {/* Center/Bottom Main Composition */}
        <div className="mt-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 md:pb-10">
            <div key={active.id} className="lg:col-span-7 max-w-[680px] animate-fade-up">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-7 bg-[#D8BC84]" aria-hidden="true" />
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#D8BC84] font-medium">
                  {active.kicker}
                </p>
              </div>
              <h1 className="font-display text-[clamp(2.55rem,5.6vw,5rem)] leading-[0.98] font-normal text-[#FAF8F3] tracking-[-0.028em] mb-5">
                {renderEditorialTitle(active.id, active.title)}
              </h1>
              <p className="text-[15px] sm:text-[16px] leading-[1.68] text-[#FAF8F3]/85 max-w-[46ch] mb-8">
                {active.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onExploreCategory(active.targetCategory)}
                  className="btn-primary group inline-flex items-center gap-3 px-7 py-3.5 bg-[#FAF8F3] text-[#181715] text-[13px] font-semibold tracking-[0.03em] hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#132223]"
                >
                  <span>{active.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => onExploreCategory('All')}
                  className="link-underline text-[13.5px] font-medium text-[#FAF8F3]/90 hover:text-white py-1 cursor-pointer"
                >
                  View all 26 pieces
                </button>
              </div>
            </div>

            {/* Crisp alabaster spotlight piece card */}
            <div className="hidden lg:flex lg:col-span-5 justify-end">
              <button
                type="button"
                key={`spot-${spotlightProduct.id}`}
                onClick={() => onSelectProduct(spotlightProduct)}
                className="group frame-brackets bg-[#FAF8F3]/96 backdrop-blur-md border border-[#FAF8F3]/75 p-2.5 pr-5 flex items-center gap-4 w-[312px] text-left shadow-[0_26px_54px_-22px_rgba(14,24,25,0.52)] hover:bg-white hover:-translate-y-1 transition-all duration-300 cursor-pointer animate-fade-in"
              >
                <div className="w-[78px] h-[94px] overflow-hidden bg-[#F1EDE5] shrink-0">
                  <img
                    src={spotlightProduct.image}
                    alt={spotlightProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10.5px] tracking-[0.14em] uppercase text-[#8E6B32] font-semibold mb-1">
                    In this room
                  </p>
                  <p className="font-display text-[17.5px] leading-[1.18] text-[#181715] line-clamp-2 mb-2">
                    {spotlightProduct.name}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[#5C5850] tabular-nums">
                    <span className="font-semibold text-[#181715]">
                      {formatINR(spotlightProduct.price)}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8E6B32] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Named Editorial Story Tabs & Controls */}
          <div className="flex items-center justify-between gap-4 pt-5 border-t border-[#FAF8F3]/22">
            <div className="flex items-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar">
              {HERO_SLIDES.map((slide, i) => {
                const isActive = i === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show slide ${i + 1}: ${slide.kicker}`}
                    className="group relative flex flex-col items-start gap-2 cursor-pointer shrink-0"
                  >
                    <span
                      className={`text-[11.5px] tracking-[0.06em] whitespace-nowrap transition-colors ${
                        isActive
                          ? 'text-[#FAF8F3] font-medium'
                          : 'text-[#FAF8F3]/55 group-hover:text-[#FAF8F3]/85'
                      }`}
                    >
                      <span className="tabular-nums mr-2 text-[#D8BC84]/90">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="hidden sm:inline">
                        {SLIDE_SHORT_LABELS[slide.id] ?? slide.kicker}
                      </span>
                    </span>
                    <span className="block w-10 sm:w-24 h-[1.5px] bg-[#FAF8F3]/25 overflow-hidden">
                      {isActive && (
                        <span
                          key={`${index}-${paused}`}
                          className={`block h-full w-full bg-[#D8BC84] ${
                            paused ? '' : 'animate-progress-fill'
                          }`}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous hero slide"
                className="w-9 h-9 flex items-center justify-center border border-[#FAF8F3]/30 text-[#FAF8F3] hover:bg-[#FAF8F3] hover:text-[#181715] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next hero slide"
                className="w-9 h-9 flex items-center justify-center border border-[#FAF8F3]/30 text-[#FAF8F3] hover:bg-[#FAF8F3] hover:text-[#181715] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
