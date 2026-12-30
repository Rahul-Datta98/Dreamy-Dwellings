import { useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/catalog';
import { useReveal } from '../hooks/useReveal';

export function ReviewsSection() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { ref, visible } = useReveal();

  const slide = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.65, 320), behavior: 'smooth' });
  };

  return (
    <section
      ref={ref}
      aria-labelledby="reviews-heading"
      className={`bg-[#F1EDE5] surface-grain border-t border-[#E2DDD3] py-16 md:py-24 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 pb-5 border-b border-[#DDD7CB]">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-2 flex items-center gap-2.5">
              <span className="h-px w-5 bg-[#8E6B32]/70" aria-hidden="true" />
              <span>07 · Verified Reviews</span>
            </p>
            <h2
              id="reviews-heading"
              className="font-display text-[clamp(2.15rem,3.4vw,3.05rem)] leading-[1.03] font-normal text-[#181715]"
            >
              From Our <em className="italic font-normal">Customers</em>
            </h2>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-xs text-[#5C5850]">
              <span className="font-semibold text-[#181715] tabular-nums">5.0</span>
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3 h-3 text-[#8E6B32]" fill="#8E6B32" />
                ))}
              </span>
              <span className="opacity-40" aria-hidden="true">·</span>
              <span>Google Verified</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => slide(-1)}
                aria-label="Previous reviews"
                className="w-10 h-10 flex items-center justify-center border border-[#CFC8BA] text-[#181715] hover:bg-[#132223] hover:text-[#FAF8F3] hover:border-[#132223] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                aria-label="Next reviews"
                className="w-10 h-10 flex items-center justify-center border border-[#CFC8BA] text-[#181715] hover:bg-[#132223] hover:text-[#FAF8F3] hover:border-[#132223] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {CUSTOMER_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="w-[82vw] sm:w-[46vw] lg:w-[31.4%] shrink-0 snap-start bg-[#FAF8F3] border border-[#E2DDD3] hover:border-[#8E6B32]/45 transition-colors duration-300 p-7 md:p-8 flex flex-col justify-between gap-7"
            >
              <div>
                <div
                  className="flex items-center gap-1 mb-5"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 text-[#8E6B32]"
                      fill="#8E6B32"
                      strokeWidth={1.5}
                    />
                  ))}
                </div>
                <blockquote className="font-display text-[1.35rem] leading-[1.44] font-normal text-[#181715]">
                  “{review.quote}”
                </blockquote>
              </div>

              <div className="pt-5 border-t border-[#E2DDD3] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#181715] truncate">
                    {review.author}
                  </p>
                  {review.highlight && (
                    <p className="text-xs text-[#5C5850] truncate mt-0.5">{review.highlight}</p>
                  )}
                </div>
                <a
                  href={review.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Read ${review.author}'s Google review`}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5C5850] hover:text-[#1D3530] transition-colors shrink-0"
                >
                  <span>Google</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
