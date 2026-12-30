import { ArrowRight } from 'lucide-react';
import { BRAND_INFO, HERO_MEDIA } from '../data/catalog';
import { useReveal } from '../hooks/useReveal';

interface CraftStoryBandProps {
  onOpenAbout: () => void;
  onOpenGiftFinder: () => void;
}

export function CraftStoryBand({ onOpenAbout, onOpenGiftFinder }: CraftStoryBandProps) {
  const reveal = useReveal();

  return (
    <section
      ref={reveal.ref}
      aria-labelledby="craft-story-heading"
      className={`border-t border-[#E2DDD3] bg-[#FAF8F3] surface-grain reveal ${
        reveal.visible ? 'is-visible' : ''
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Asymmetric Editorial Plates */}
          <div className="lg:col-span-7 relative pb-8 sm:pb-12 pr-0 sm:pr-12">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1EDE5] frame-brackets">
              <img
                src={HERO_MEDIA.gifting}
                alt="Curated home decor wrapped and styled at the Dreamy Dwellings studio"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center photo-editorial"
              />
            </div>

            <div className="hidden sm:block absolute right-0 bottom-0 w-[34%] aspect-[4/5] bg-[#FAF8F3] p-2 shadow-[0_20px_44px_-24px_rgba(19,34,35,0.3)] border border-[#E2DDD3]">
              <img
                src={HERO_MEDIA.vases}
                alt="Textured ceramic and glazed stoneware vases"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center photo-editorial"
              />
            </div>
          </div>

          {/* Calm Studio Narrative */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-3 flex items-center gap-2.5">
                <span className="h-px w-5 bg-[#8E6B32]/70" aria-hidden="true" />
                <span>06 · New Delhi Studio</span>
              </p>
              <h2
                id="craft-story-heading"
                className="font-display text-[clamp(2.15rem,3.4vw,3.1rem)] leading-[1.05] font-normal text-[#181715]"
              >
                Thoughtful craft, <em className="italic font-normal">packed by hand</em>
              </h2>
            </div>

            <p className="text-[15px] leading-[1.72] text-[#5C5850] max-w-[44ch]">
              Founded by {BRAND_INFO.founders[0]}, {BRAND_INFO.founders[1]}, and{' '}
              {BRAND_INFO.founders[2]}, every sculpture, botanical stem, and ceramic vessel is
              inspected and cushioned at our Dilshad Garden studio before travelling across India.
            </p>

            <div className="pt-5 border-t border-[#E2DDD3] grid grid-cols-2 gap-6 text-xs">
              <div>
                <p className="uppercase tracking-[0.12em] text-[#8E6B32] font-medium mb-1">
                  Studio
                </p>
                <p className="text-[#181715] leading-relaxed">
                  Taharpur Rd, Dilshad Garden
                  <br />
                  New Delhi · 110095
                </p>
              </div>
              <div>
                <p className="uppercase tracking-[0.12em] text-[#8E6B32] font-medium mb-1">
                  Established
                </p>
                <p className="text-[#181715] leading-relaxed tabular-nums">
                  {BRAND_INFO.foundedYear} · Pan-India Dispatch
                  <br />
                  1–2 day studio packing
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-2">
              <button
                type="button"
                onClick={onOpenAbout}
                className="btn-primary inline-flex items-center gap-2.5 px-6 py-3 bg-[#132223] text-[#FAF8F3] text-xs font-semibold tracking-[0.03em] hover:bg-[#1D3530] transition-colors cursor-pointer"
              >
                <span>Our Story</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
              </button>

              <button
                type="button"
                onClick={onOpenGiftFinder}
                className="link-underline inline-flex items-center gap-1.5 text-xs font-semibold text-[#181715] hover:text-[#8E6B32] transition-colors cursor-pointer"
              >
                <span>Open Gift Finder</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
