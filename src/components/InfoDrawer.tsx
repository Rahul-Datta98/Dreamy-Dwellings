import { useState } from 'react';
import { Briefcase, CheckCircle2, Mail, MapPin, Phone, X } from 'lucide-react';
import {
  ABOUT_CONTENT,
  BRAND_INFO,
  BULK_ORDER_ITEMS,
  CAREERS_OPENINGS,
  FAQS,
  JOURNAL_ENTRIES,
} from '../data/catalog';
import { isValidEmail, isValidIndianPhone } from '../utils/storeLogic';
import type { InfoPageKey } from './Footer';

interface InfoDrawerProps {
  page: InfoPageKey | null;
  onClose: () => void;
}

const TITLES: Record<InfoPageKey, string> = {
  about: 'About Dreamy Dwellings',
  careers: 'Careers at Dreamy Dwellings',
  blog: 'Styling Journal',
  contact: 'Contact Us',
  bulk: 'Bulk & Corporate Orders',
  faq: 'Frequently Asked Questions',
  privacy: 'Privacy Policy',
  refund: 'Refund & Return Policy',
  shipping: 'Shipping & Returns Policy',
  terms: 'Terms & Conditions',
};

export function InfoDrawer({ page, onClose }: InfoDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBulkItem, setSelectedBulkItem] = useState(BULK_ORDER_ITEMS[0]);
  const [quantity, setQuantity] = useState('25');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!page) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter only alphabetic characters for your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim() && !isValidIndianPhone(phone)) {
      setError('Please enter a valid phone number (10–12 digits).');
      return;
    }
    if (message.trim().length < 8) {
      setError('Please enter a brief message so our team can assist.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={TITLES[page]}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close information drawer"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full max-w-[540px] h-full glass-drawer flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#181715]/10 bg-white/35 shrink-0">
          <h2 className="font-display text-2xl font-medium text-[#181715]">
            {TITLES[page]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 -mr-2 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-7 space-y-6 text-sm leading-relaxed text-[#5C5850]">
          {page === 'about' && (
            <>
              <p className="font-display text-2xl italic text-[#181715]">
                “{BRAND_INFO.tagline}”
              </p>
              <div className="glass-card p-5 space-y-2">
                <h3 className="font-display text-xl text-[#181715]">Our Vision</h3>
                <p>{ABOUT_CONTENT.vision}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl text-[#181715]">The Dream Begins</h3>
                <p>{ABOUT_CONTENT.story}</p>
              </div>
              <div className="space-y-3 pt-2 border-t border-[#181715]/10">
                <h3 className="font-display text-xl text-[#181715]">What We Offer</h3>
                {ABOUT_CONTENT.offerings.map((o) => (
                  <div key={o.title} className="glass-card p-4">
                    <p className="font-semibold text-[#181715]">{o.title}</p>
                    <p className="mt-0.5">{o.detail}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3 pt-2 border-t border-[#181715]/10">
                <h3 className="font-display text-xl text-[#181715]">Our Principles</h3>
                {ABOUT_CONTENT.principles.map((p) => (
                  <div key={p.title}>
                    <p className="font-semibold text-[#181715]">{p.title}</p>
                    <p>{p.detail}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {page === 'careers' && (
            <div className="space-y-5">
              <p>
                Join {BRAND_INFO.company} as we craft elevated, sustainable home decor spaces
                across India. Send your portfolio or resume to{' '}
                <a href={`mailto:${BRAND_INFO.email}`} className="text-[#181715] font-semibold underline">
                  {BRAND_INFO.email}
                </a>
                .
              </p>
              <div className="space-y-3">
                {CAREERS_OPENINGS.map((job) => (
                  <div key={job.role} className="glass-card p-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl text-[#181715]">{job.role}</h3>
                      <Briefcase className="w-4 h-4 text-[#8E6B32] shrink-0 mt-1" />
                    </div>
                    <p className="text-xs text-[#8E6B32] font-medium">
                      {job.location} · {job.type}
                    </p>
                    <p className="text-sm">{job.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'blog' && (
            <div className="space-y-5">
              {JOURNAL_ENTRIES.map((entry) => (
                <article key={entry.id} className="glass-card p-3 space-y-3">
                  <img
                    src={entry.image}
                    alt={entry.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                  <div className="px-1 pb-1">
                    <p className="text-xs text-[#8E6B32] font-medium mb-1">
                      {entry.date} · {entry.readTime}
                    </p>
                    <h3 className="font-display text-2xl text-[#181715] mb-1.5">
                      {entry.title}
                    </h3>
                    <p>{entry.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {(page === 'contact' || page === 'bulk') && (
            <>
              <div className="space-y-3 glass-card p-5 text-[#181715]">
                <a href={`tel:${BRAND_INFO.phone}`} className="flex items-center gap-3 text-sm tabular-nums">
                  <Phone className="w-4 h-4 text-[#1D3530]" />
                  <span>+91 {BRAND_INFO.phone}</span>
                </a>
                <a href={`mailto:${BRAND_INFO.email}`} className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-[#1D3530]" />
                  <span>{BRAND_INFO.email}</span>
                </a>
                <a
                  href={BRAND_INFO.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-3 text-sm"
                >
                  <MapPin className="w-4 h-4 text-[#1D3530] mt-0.5 shrink-0" />
                  <span>{BRAND_INFO.address}</span>
                </a>
              </div>

              {page === 'bulk' && (
                <p>
                  Partner with {BRAND_INFO.company} for curated residential projects, wedding
                  gifting, offices, and hospitality styling. Select a signature piece and quantity
                  below for a tailored quote.
                </p>
              )}

              {submitted ? (
                <div className="glass-card p-6 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#1D3530] mx-auto" strokeWidth={1.5} />
                  <h3 className="font-display text-2xl text-[#181715]">Message received</h3>
                  <p className="text-sm text-[#5C5850]">
                    Our team will respond within one business day.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <h3 className="font-display text-2xl text-[#181715]">Get in touch</h3>
                  <input
                    type="text"
                    aria-label="Your name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 text-[#181715]"
                  />
                  <input
                    type="email"
                    aria-label="Email address"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 text-[#181715]"
                  />
                  <input
                    type="tel"
                    aria-label="Phone number"
                    placeholder="Phone number (10–12 digits)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 text-[#181715]"
                  />
                  {page === 'bulk' && (
                    <div className="grid grid-cols-3 gap-3">
                      <select
                        aria-label="Select product for bulk order"
                        value={selectedBulkItem}
                        onChange={(e) => setSelectedBulkItem(e.target.value)}
                        className="glass-input col-span-2 px-3 py-2.5 text-[#181715] text-xs"
                      >
                        {BULK_ORDER_ITEMS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={5}
                        aria-label="Estimated quantity"
                        placeholder="Qty"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="glass-input px-3 py-2.5 text-[#181715] text-xs tabular-nums"
                      />
                    </div>
                  )}
                  <textarea
                    rows={4}
                    aria-label="Message"
                    placeholder="Tell us about your space or inquiry..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 text-[#181715] resize-none"
                  />
                  {error && <p className="text-xs text-[#9E3A2B]">{error}</p>}
                  <button
                    type="submit"
                    className="btn-primary w-full py-3.5 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#132223] transition-colors cursor-pointer"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </>
          )}

          {page === 'faq' && (
            <div className="space-y-3">
              {FAQS.map((item) => (
                <div key={item.q} className="glass-card p-5">
                  <h3 className="font-semibold text-[#181715] mb-1.5">{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          )}

          {page === 'shipping' && (
            <div className="space-y-4">
              <p className="text-xs text-[#8E6B32] font-semibold">
                Last Updated: {BRAND_INFO.lastUpdatedShipping}
              </p>
              <p>
                Welcome to {BRAND_INFO.name}, part of {BRAND_INFO.company}. We ensure that our
                home decor products reach you efficiently and in perfect condition.
              </p>
              <div className="glass-card p-4 space-y-2.5">
                <p><strong className="text-[#181715]">1. Shipping Options:</strong> Reliable standard shipping delivering within 4 to 6 business days across India.</p>
                <p><strong className="text-[#181715]">2. Shipping Costs:</strong> Complimentary above ₹4,999; otherwise calculated transparently at checkout based on weight and destination.</p>
                <p><strong className="text-[#181715]">3. Order Processing Time:</strong> Orders are cushioned and processed within 1–2 business days (slightly longer during peak festive seasons).</p>
                <p><strong className="text-[#181715]">4. Tracking Your Order:</strong> Once shipped, tracking details are emailed to follow your parcel directly via our courier partner.</p>
                <p><strong className="text-[#181715]">5. Payment Options:</strong> UPI, Cards, Netbanking, Wallets via Razorpay, and Cash On Delivery (COD).</p>
              </div>
            </div>
          )}

          {page === 'refund' && (
            <div className="space-y-4">
              <p>
                At {BRAND_INFO.name}, your satisfaction is our top priority. Replacements are
                offered in the following cases: you received an incorrect product, the item has a
                manufacturing defect, or it arrived damaged.
              </p>
              <div className="glass-card p-4 space-y-2.5">
                <p><strong className="text-[#181715]">Return & Replacement Policy:</strong> Retain original packaging and cushioning. We gladly replace with the same or an alternative item of equal or lesser value.</p>
                <p><strong className="text-[#181715]">7-Day Return Window:</strong> To initiate a request within 7 days of delivery, email <strong className="text-[#181715]">{BRAND_INFO.infoEmail}</strong> with two photos: one showing the damaged part and one of the entire product.</p>
                <p><strong className="text-[#181715]">Cancellation Policy:</strong> Once an order is confirmed, cancellations or alterations cannot be accommodated at this time.</p>
              </div>
            </div>
          )}

          {page === 'privacy' && (
            <div className="space-y-4">
              <p>
                {BRAND_INFO.company} respects your privacy. Personal details shared during checkout
                or inquiries are used strictly to fulfil orders, share tracking updates, and respond
                to support requests.
              </p>
              <p>We never sell customer information to third parties.</p>
            </div>
          )}

          {page === 'terms' && (
            <div className="space-y-4">
              <div className="glass-card p-4 space-y-2.5">
                <p><strong className="text-[#181715]">1. Welcome:</strong> These Terms govern your use of www.dreamydwellings.in and the Dreamy Dwellings mobile app.</p>
                <p><strong className="text-[#181715]">2. Intellectual Property:</strong> All text, images, logos, and designs are the property of Dreamy Dwellings or our licensors for personal, non-commercial use.</p>
                <p><strong className="text-[#181715]">3. User Responsibilities:</strong> Use the Website and App lawfully and do not republish or interfere with platform security or performance.</p>
                <p><strong className="text-[#181715]">4. Handcrafted Character:</strong> Subtle tonal variations reflect authentic hand-finished craft. Prices are listed in INR inclusive of applicable taxes.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
