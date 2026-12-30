import { ArrowUpRight } from 'lucide-react';
import type { CategoryKey } from '../data/catalog';
import { HERO_MEDIA } from '../data/catalog';
import { useReveal } from '../hooks/useReveal';

interface EditorialBentoProps {
  onSelectCategory: (cat: CategoryKey) => void;
}

const DEPARTMENTS: {
  label: string;
  title: string;
  caption: string;
  category: CategoryKey;
  image: string;
  alt: string;
}[] = [
  {
    label: 'Wall Art',
    title: 'Elevate Your Living Space',
    caption: 'Framed canvases in deep teal, warm alabaster, and antique gold.',
    category: 'Paintings',
    image: HERO_MEDIA.wallArt,
    alt: 'Framed abstract painting in deep teal and antique gold over walnut credenza',
  },
  {
    label: 'Planters & Vases',
    title: 'Sculptural Stoneware Forms',
    caption: 'Cutwork, fluted, and hand-glazed vessels crafted for quiet corners.',
    category: 'Planners (Pots)',
    image: HERO_MEDIA.vases,
    alt: 'Trio of sculptural ceramic vases in ivory, black cutwork, and rust',
  },
  {
    label: 'Florals & Gifting',
    title: 'Thoughtful Keepsakes',
    caption: 'Lifelike blossom stems and gift-ready botanicals for every milestone.',
    category: 'Flower Sticks',
    image: HERO_MEDIA.gifting,
    alt: 'Ceramic planter with greenery and linen wrapped gift box on marble table',
  },
];

export function EditorialBento({ onSelectCategory }: EditorialBentoProps) {
  const { ref, visible } = useReveal();

  return (
    <section
      ref={ref}
      aria-label="Shop by department"
      className={`max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E2DDD3]">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#8E6B32] font-medium mb-2 flex items-center gap-2.5">
            <span className="h-px w-5 bg-[#8E6B32]/70" aria-hidden="true" />
            <span>01 · Departments</span>
          </p>
          <h2 className="font-display text-[clamp(2.15rem,3.4vw,3.05rem)] leading-[1.03] font-normal text-[#181715]">
            Curated <em className="italic font-normal">Departments</em>
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          className="link-underline text-[13px] font-medium text-[#181715] self-start sm:self-auto pb-0.5 cursor-pointer"
        >
          Browse all 26 pieces
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 md:h-[560px] lg:h-[600px]">
        {/* Dominant left gallery panel */}
        <button
          type="button"
          onClick={() => onSelectCategory(DEPARTMENTS[0].category)}
          className="md:col-span-7 md:h-full group relative overflow-hidden bg-[#132223] aspect-[4/3] md:aspect-auto text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
        >
          <img
            src={DEPARTMENTS[0].image}
            alt={DEPARTMENTS[0].alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/78 via-[#0E1819]/15 to-transparent" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-[#FAF8F3]/0 group-hover:border-[#FAF8F3]/22 transition-colors duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-9 flex items-end justify-between gap-4">
            <div className="max-w-md">
              <p className="text-[10.5px] tracking-[0.18em] uppercase text-[#D8BC84] font-medium mb-2">
                {DEPARTMENTS[0].label}
              </p>
              <h3 className="font-display text-3xl md:text-[2.45rem] leading-[1.04] font-normal text-[#FAF8F3] mb-1.5">
                {DEPARTMENTS[0].title}
              </h3>
              <p className="text-sm text-[#FAF8F3]/80 leading-relaxed">
                {DEPARTMENTS[0].caption}
              </p>
            </div>
            <span className="w-11 h-11 shrink-0 flex items-center justify-center border border-[#FAF8F3]/40 text-[#FAF8F3] transition-all duration-300 group-hover:bg-[#FAF8F3] group-hover:text-[#181715]">
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.35} />
            </span>
          </div>
        </button>

        {/* Right stacked department pair */}
        <div className="md:col-span-5 md:h-full flex flex-col gap-5 md:gap-6 min-h-0">
          {DEPARTMENTS.slice(1).map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={() => onSelectCategory(tile.category)}
              className="group relative overflow-hidden bg-[#132223] aspect-[4/3] md:flex-1 md:min-h-0 md:aspect-auto text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3530]"
            >
              <img
                src={tile.image}
                alt={tile.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/78 via-[#0E1819]/12 to-transparent" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-3.5 border border-[#FAF8F3]/0 group-hover:border-[#FAF8F3]/22 transition-colors duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10.5px] tracking-[0.18em] uppercase text-[#D8BC84] font-medium mb-1">
                    {tile.label}
                  </p>
                  <h3 className="font-display text-2xl md:text-[1.75rem] leading-[1.08] font-normal text-[#FAF8F3]">
                    {tile.title}
                  </h3>
                </div>
                <span className="w-10 h-10 shrink-0 flex items-center justify-center border border-[#FAF8F3]/40 text-[#FAF8F3] transition-all duration-300 group-hover:bg-[#FAF8F3] group-hover:text-[#181715]">
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.35} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
