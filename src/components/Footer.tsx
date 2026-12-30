import { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { BRAND_INFO, HERO_MEDIA, type CategoryKey } from '../data/catalog';
import { isValidEmail } from '../utils/storeLogic';

export type InfoPageKey =
  | 'about'
  | 'careers'
  | 'blog'
  | 'contact'
  | 'bulk'
  | 'faq'
  | 'privacy'
  | 'refund'
  | 'shipping'
  | 'terms';

interface FooterProps {
  onOpenInfo: (page: InfoPageKey) => void;
  onSelectWallArt: () => void;
  onSelectCategory?: (cat: CategoryKey) => void;
  onOpenGiftFinder?: () => void;
}

const TRUST_PILLARS = [
  { index: '01', label: 'Free Shipping', detail: 'On orders above ₹4,999' },
  { index: '02', label: '7-Day Replacement', detail: 'Transit damage or defects' },
  { index: '03', label: 'Secure Payments', detail: 'Razorpay · UPI, Cards & Wallets' },
  { index: '04', label: 'Cash On Delivery', detail: 'Available across India' },
];

function FooterCrest({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M6 31V17C6 10.3726 11.3726 5 18 5C24.6274 5 30 10.3726 30 17V31"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path
        d="M11 31V18.5C11 14.3579 14.134 11 18 11C21.866 11 25 14.3579 25 18.5V31"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />
      <path d="M3 31H33" stroke="currentColor" strokeWidth="1.15" />
      <path d="M18 16.5V25" stroke="currentColor" strokeWidth="1.05" />
      <path
        d="M18 19.5C15.5 19.5 14.6 17.5 14.6 16.1C16.4 16.1 17.8 17.6 18 19.5Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M18 21.8C20.5 21.8 21.4 19.8 21.4 18.4C19.6 18.4 18.2 19.9 18 21.8Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
    </svg>
  );
}

export function Footer({
  onOpenInfo,
  onSelectWallArt,
  onSelectCategory,
  onOpenGiftFinder,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#0E1819] surface-grain-dark text-[#FAF8F3] border-t border-[#D8BC84]/35 overflow-hidden">
      {/* Subtle architectural brass hairline canopy */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0E1819] via-[#D8BC84]/55 to-[#0E1819]" />

      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Act 1: Editorial Monograph Newsletter + Interactive Moodboard Triptych */}
        <div className="py-16 md:py-20 border-b border-[#FAF8F3]/12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#D8BC84] font-medium mb-3 flex items-center gap-3">
                <span className="h-px w-6 bg-[#D8BC84]/70" aria-hidden="true" />
                <span>Seasonal Dispatch</span>
              </p>
              <h2 className="font-display text-[clamp(2.4rem,4vw,3.55rem)] leading-[1.03] font-normal text-[#FAF8F3] max-w-[16ch]">
                Bring quiet warmth into every <em className="italic font-normal text-[#D8BC84]">season</em>
              </h2>
              <p className="text-[14.5px] leading-[1.68] text-[#FAF8F3]/68 max-w-[44ch] mt-4">
                New sculpture drops, botanical styling notes, and private seasonal privileges from our New Delhi studio.
              </p>
            </div>

            <div className="max-w-md pt-1">
              {subscribed ? (
                <div className="flex items-center gap-3 py-3.5 px-4 border border-[#D8BC84]/45 bg-[#132223] text-sm text-[#FAF8F3]">
                  <CheckCircle2 className="w-4 h-4 text-[#D8BC84] shrink-0" strokeWidth={1.5} />
                  <span>Thank you for subscribing to Dreamy Dwellings.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Your email address"
                      className="flex-1 px-0 py-3 bg-transparent border-0 border-b border-[#FAF8F3]/30 text-sm text-[#FAF8F3] placeholder:text-[#FAF8F3]/45 focus:outline-none focus:border-[#D8BC84] transition-colors"
                    />
                    <button
                      type="submit"
                      className="btn-primary group inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-[#FAF8F3] text-[#132223] text-xs font-semibold tracking-[0.05em] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Subscribe</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                  {error && <p className="text-xs text-[#E8A598]">{error}</p>}
                </form>
              )}
            </div>
          </div>

          {/* Interactive Framed Studio Moodboard */}
          <div className="lg:col-span-6 grid grid-cols-3 gap-3 sm:gap-4 items-end">
            <button
              type="button"
              onClick={() => onSelectWallArt()}
              className="group relative aspect-[3/4] overflow-hidden bg-[#132223] border border-[#D8BC84]/25 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC84]"
            >
              <img
                src={HERO_MEDIA.wallArt}
                alt="Framed wall art collection"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/85 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-[11px] font-medium text-[#FAF8F3] flex items-center justify-between gap-1">
                <span>Wall Art</span>
                <ArrowUpRight className="w-3 h-3 text-[#D8BC84] shrink-0" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onSelectCategory) onSelectCategory('Planners (Pots)');
                else onSelectWallArt();
              }}
              className="group relative aspect-[3/4] sm:-translate-y-4 overflow-hidden bg-[#132223] border border-[#D8BC84]/35 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC84]"
            >
              <img
                src={HERO_MEDIA.vases}
                alt="Sculptural ceramic vessels"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/85 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-[11px] font-medium text-[#FAF8F3] flex items-center justify-between gap-1">
                <span>Vessels</span>
                <ArrowUpRight className="w-3 h-3 text-[#D8BC84] shrink-0" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenGiftFinder) onOpenGiftFinder();
                else onOpenInfo('about');
              }}
              className="group relative aspect-[3/4] overflow-hidden bg-[#132223] border border-[#D8BC84]/25 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC84]"
            >
              <img
                src={HERO_MEDIA.gifting}
                alt="Open Gift Finder"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1819]/85 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-[11px] font-medium text-[#FAF8F3] flex items-center justify-between gap-1">
                <span>Gift Finder</span>
                <ArrowUpRight className="w-3 h-3 text-[#D8BC84] shrink-0" />
              </span>
            </button>
          </div>
        </div>

        {/* Act 2: Numbered Architectural Promise Strip */}
        <div className="py-9 border-b border-[#FAF8F3]/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-[#FAF8F3]/10">
          {TRUST_PILLARS.map((item, idx) => (
            <div
              key={item.label}
              className={`flex items-baseline gap-4 ${
                idx === 0 ? 'lg:pr-8' : idx === 3 ? 'lg:pl-8' : 'lg:px-8'
              }`}
            >
              <span className="font-display italic text-xl text-[#D8BC84] tabular-nums shrink-0">
                {item.index}
              </span>
              <div>
                <h3 className="font-sans text-[13.5px] font-medium text-[#FAF8F3] tracking-[0.015em]">
                  {item.label}
                </h3>
                <p className="text-xs text-[#FAF8F3]/58 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Act 3: Complete Studio Directory + Arch Crest */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 py-14 border-b border-[#FAF8F3]/12">
          {/* Studio Identity Card */}
          <div className="md:col-span-4 space-y-5 md:pr-6">
            <div className="flex items-center gap-3.5">
              <FooterCrest className="w-9 h-9 text-[#D8BC84] shrink-0" />
              <div>
                <p className="font-display text-[1.9rem] leading-none font-normal tracking-[-0.015em] text-[#FAF8F3]">
                  Dreamy <em className="italic text-[#D8BC84]">Dwellings</em>
                </p>
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#FAF8F3]/55 mt-1">
                  New Delhi · Est. {BRAND_INFO.foundedYear}
                </p>
              </div>
            </div>

            <p className="text-[13.5px] text-[#FAF8F3]/66 max-w-sm leading-relaxed">
              {BRAND_INFO.tagline}. Operated by {BRAND_INFO.company}, dispatching hand-packed home décor across India.
            </p>

            <div className="pt-1 space-y-2.5 text-xs text-[#FAF8F3]/76">
              <a
                href={BRAND_INFO.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-2.5 hover:text-[#D8BC84] transition-colors max-w-sm"
              >
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#D8BC84]" strokeWidth={1.35} />
                <span>{BRAND_INFO.address}</span>
              </a>
              <a
                href={`tel:${BRAND_INFO.phone}`}
                className="flex items-center gap-2.5 hover:text-[#D8BC84] transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#D8BC84]" strokeWidth={1.35} />
                <span>+91 {BRAND_INFO.phone}</span>
              </a>
              <a
                href={`mailto:${BRAND_INFO.email}`}
                className="flex items-center gap-2.5 hover:text-[#D8BC84] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#D8BC84]" strokeWidth={1.35} />
                <span>{BRAND_INFO.email}</span>
              </a>
            </div>
          </div>

          {/* Collections Quick Column */}
          <div className="md:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D8BC84] mb-5">
              Collections
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF8F3]/74">
              {(
                [
                  { label: 'Plants', cat: 'Plants' as CategoryKey },
                  { label: 'Planters & Vases', cat: 'Planners (Pots)' as CategoryKey },
                  { label: 'Sculptures', cat: 'Figures' as CategoryKey },
                  { label: 'Wall Art', cat: 'Paintings' as CategoryKey },
                  { label: 'Florals', cat: 'Flower Sticks' as CategoryKey },
                ] as const
              ).map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(item.cat);
                      else onSelectWallArt();
                    }}
                    className="link-underline hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* About Us */}
          <div className="md:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D8BC84] mb-5">
              About Us
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF8F3]/74">
              {[
                { label: 'Who We Are?', page: 'about' as InfoPageKey },
                { label: 'Journal', page: 'blog' as InfoPageKey },
                { label: 'Careers', page: 'careers' as InfoPageKey },
                { label: 'Privacy Policy', page: 'privacy' as InfoPageKey },
                { label: 'Refund Policy', page: 'refund' as InfoPageKey },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onOpenInfo(link.page)}
                    className="link-underline hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Information */}
          <div className="md:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D8BC84] mb-5">
              Explore
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF8F3]/74">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('shipping')}
                  className="link-underline hover:text-white transition-colors cursor-pointer"
                >
                  Payments & Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onSelectWallArt}
                  className="link-underline hover:text-white transition-colors cursor-pointer"
                >
                  Best Selling Art
                </button>
              </li>
              {onOpenGiftFinder && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenGiftFinder}
                    className="link-underline hover:text-white transition-colors cursor-pointer"
                  >
                    Gift Finder
                  </button>
                </li>
              )}
              <li>
                <a
                  href="#discover-collection"
                  className="link-underline hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>Seasonal Offers</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="md:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D8BC84] mb-5">
              Service
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF8F3]/74">
              {[
                { label: 'Contact us', page: 'contact' as InfoPageKey },
                { label: 'FAQ', page: 'faq' as InfoPageKey },
                { label: 'Shipping', page: 'shipping' as InfoPageKey },
                { label: 'Terms', page: 'terms' as InfoPageKey },
                { label: 'Bulk Orders', page: 'bulk' as InfoPageKey },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onOpenInfo(link.page)}
                    className="link-underline hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Act 4: Signature Masthead Colophon + Back-to-Top Compass */}
        <div className="py-10 pr-16 border-b border-[#FAF8F3]/12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <span className="hidden lg:block h-px w-12 bg-[#D8BC84]/45" aria-hidden="true" />
            <p className="font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.04] tracking-[-0.025em] text-[#FAF8F3]/92 whitespace-nowrap">
              Dreamy <em className="italic font-normal text-[#D8BC84]">Dwellings</em>
            </p>
          </div>

          <button
            type="button"
            onClick={scrollTop}
            aria-label="Back to top"
            className="group inline-flex items-center gap-3 text-xs tracking-[0.16em] uppercase text-[#FAF8F3]/80 hover:text-[#D8BC84] transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <span className="w-10 h-10 rounded-full border border-[#D8BC84]/45 flex items-center justify-center transition-all duration-300 group-hover:bg-[#D8BC84] group-hover:text-[#0E1819] group-hover:-translate-y-0.5">
              <ArrowUp className="w-4 h-4" strokeWidth={1.35} />
            </span>
          </button>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="py-6 pr-16 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF8F3]/56">
          <p>© 2026 Dreamy Dwellings. All rights reserved.</p>
          <p className="font-display italic text-sm tracking-[0.06em] text-[#D8BC84]/82 hidden md:block">
            Crafted for calm Indian interiors
          </p>
          <p>{BRAND_INFO.company}</p>
        </div>
      </div>
    </footer>
  );
}
