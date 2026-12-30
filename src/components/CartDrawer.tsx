import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Gift,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { COUPONS, type Product } from '../data/catalog';
import type { CartItem, CheckoutFormInput, ValidationErrors } from '../utils/storeLogic';
import {
  applyCouponDiscount,
  calculateCartTotals,
  formatINR,
  generateOrderNumber,
  getCartItemKey,
  validateCheckoutForm,
} from '../utils/storeLogic';
import { checkPincodeDelivery } from '../utils/productOptions';
import {
  buildWhatsAppOrderShareUrl,
  generateTrackingId,
  type OrderLineItem,
  type OrderRecord,
  type SavedAddress,
} from '../utils/ordersLogic';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  recommended: Product[];
  savedAddresses: SavedAddress[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number, variantLabel?: string) => void;
  onAddToCart: (product: Product, sourceRect?: DOMRect) => void;
  onClearCart: () => void;
  onDeleteAddress: (id: string) => void;
  onOrderConfirmed: (order: OrderRecord, addressToSave: Omit<SavedAddress, 'id'>) => void;
  onOpenOrderReceipt: (orderId: string) => void;
  onOpenOrders: () => void;
}

const EMPTY_FORM: CheckoutFormInput = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  pincode: '',
  paymentMethod: 'cod',
};

const ADDRESS_TAGS = ['Home', 'Friends', 'Work', 'Other'] as const;

export function CartDrawer({
  open,
  cart,
  products,
  recommended,
  savedAddresses,
  onClose,
  onUpdateQty,
  onAddToCart,
  onClearCart,
  onDeleteAddress,
  onOrderConfirmed,
  onOpenOrderReceipt,
  onOpenOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [form, setForm] = useState<CheckoutFormInput>(EMPTY_FORM);
  const [addressTag, setAddressTag] = useState<(typeof ADDRESS_TAGS)[number]>('Home');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [giftSender, setGiftSender] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const totals = useMemo(() => calculateCartTotals(cart, products), [cart, products]);

  const effectiveDiscount = appliedCoupon
    ? Math.min(appliedCoupon.discount, totals.subtotal)
    : 0;
  const finalTotal = Math.max(0, totals.total - effectiveDiscount);

  const deliveryHint = useMemo(() => {
    let savedPin = '';
    try {
      savedPin = window.localStorage.getItem('dd_pincode_v1') ?? '';
    } catch {}
    const activePin = form.pincode.length === 6 ? form.pincode : savedPin;
    if (activePin.length === 6) {
      const est = checkPincodeDelivery(activePin, totals.subtotal);
      if (est.valid && est.dateRange) {
        return {
          text: `${est.dateRange}${est.cityLabel ? ` · ${est.cityLabel}` : ''}`,
          isExact: true,
        };
      }
    }
    return {
      text: '4–6 business days across India',
      isExact: false,
    };
  }, [open, form.pincode, totals.subtotal]);

  if (!open) return null;

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleApplyCoupon = (codeOverride?: string) => {
    const code = codeOverride ?? couponInput;
    const result = applyCouponDiscount(totals.subtotal, code);
    if (!result.valid) {
      setCouponError(result.error || 'Invalid coupon.');
      setAppliedCoupon(null);
      return;
    }
    setCouponError('');
    setCouponInput(code.trim().toUpperCase());
    setAppliedCoupon({
      code: code.trim().toUpperCase(),
      discount: result.discount,
      label: result.label,
    });
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    const orderId = generateOrderNumber();
    const methodLabel =
      form.paymentMethod === 'cod'
        ? 'Cash on Delivery'
        : form.paymentMethod === 'upi'
        ? 'UPI (Razorpay)'
        : 'Credit / Debit Card / Netbanking';

    const orderItems: OrderLineItem[] = cart
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        return {
          ...item,
          name: product.name,
          image: product.image,
          resolvedUnitPrice: item.unitPrice ?? product.price,
        };
      })
      .filter((x): x is OrderLineItem => x !== null);

    const addressPayload = {
      tag: addressTag,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
    };

    const orderRecord: OrderRecord = {
      orderId,
      trackingId: generateTrackingId(orderId),
      createdAt: new Date().toISOString(),
      items: orderItems,
      itemCount: totals.itemCount,
      subtotal: totals.subtotal,
      savings: totals.savings,
      discount: effectiveDiscount,
      couponCode: appliedCoupon?.code,
      shippingFee: totals.shippingFee,
      total: finalTotal,
      paymentMethod: methodLabel,
      addressTag,
      shippingAddress: {
        fullName: addressPayload.fullName,
        phone: addressPayload.phone,
        email: addressPayload.email,
        address: addressPayload.address,
        city: addressPayload.city,
        pincode: addressPayload.pincode,
      },
      giftWrap,
      giftMessage: giftWrap ? giftMessage.trim() || undefined : undefined,
      giftSender: giftWrap ? giftSender.trim() || undefined : undefined,
    };

    setConfirmedOrder(orderRecord);
    onOrderConfirmed(orderRecord, addressPayload);
    onClearCart();
    setForm(EMPTY_FORM);
    setAppliedCoupon(null);
    setCouponInput('');
    setGiftWrap(false);
    setGiftMessage('');
    setGiftSender('');
    setErrors({});
    setStep('confirmed');
  };

  const setField = <K extends keyof CheckoutFormInput>(key: K, val: CheckoutFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close shopping bag"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default"
      />

      <div className="relative z-10 w-full max-w-[470px] h-full glass-drawer flex flex-col animate-slide-in-right">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#181715]/10 bg-white/35 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="p-1 -ml-1 text-[#181715] hover:text-[#1D3530] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2
              data-cart-drawer-target="true"
              className="font-display text-2xl font-medium text-[#181715] inline-block origin-left"
            >
              {step === 'bag'
                ? `Your Bag (${totals.itemCount})`
                : step === 'checkout'
                ? 'Checkout'
                : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close drawer"
            className="p-2 -mr-2 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: BAG */}
        {step === 'bag' && (
          <>
            {totals.itemCount > 0 && (
              <div className="px-6 py-2.5 bg-[#1D3530] text-[#FAF8F3] text-xs border-b border-white/10">
                {totals.freeShippingUnlocked
                  ? 'Complimentary shipping unlocked'
                  : `Add ${formatINR(4999 - totals.subtotal)} more for complimentary shipping`}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-9 h-9 mx-auto text-[#8E6B32]/55" strokeWidth={1.2} />
                  <div>
                    <p className="font-display text-3xl text-[#181715] mb-1">
                      Your bag is empty
                    </p>
                    <p className="text-sm text-[#5C5850]">
                      Explore vases, botanicals, and wall art to begin.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {cart.map((item) => {
                      const product = productMap.get(item.productId);
                      if (!product) return null;
                      const unitPrice = item.unitPrice ?? product.price;
                      const lineKey = getCartItemKey(item);
                      return (
                        <li key={lineKey} className="glass-card p-3 flex gap-3.5">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-20 h-24 object-cover bg-[#F1EDE5] shrink-0"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-sans text-sm font-medium text-[#181715] leading-snug line-clamp-2">
                                  {product.name}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(product.id, -item.quantity, item.variantLabel)}
                                  aria-label={`Remove ${product.name}`}
                                  className="p-1 text-[#5C5850] hover:text-[#181715] shrink-0 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-xs text-[#5C5850] mt-0.5 line-clamp-1">
                                {item.variantLabel ?? product.finish}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <div className="glass-input inline-flex items-center">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(product.id, -1, item.variantLabel)}
                                  aria-label={`Decrease quantity of ${product.name}`}
                                  className="p-1.5 text-[#181715] hover:bg-white/70 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-7 text-center text-xs font-medium tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(product.id, 1, item.variantLabel)}
                                  aria-label={`Increase quantity of ${product.name}`}
                                  className="p-1.5 text-[#181715] hover:bg-white/70 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="text-sm font-semibold tabular-nums text-[#181715]">
                                {formatINR(unitPrice * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Complimentary Gift Wrap Toggle + Personal Note */}
                  <div className="glass-card p-3.5 space-y-3">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Gift className="w-4 h-4 text-[#8E6B32] shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-[#181715]">
                            Complimentary Gift Wrapping
                          </p>
                          <p className="text-[11.5px] text-[#5C5850]">
                            Linen ribbon wrap with personal note card
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={giftWrap}
                        onChange={(e) => setGiftWrap(e.target.checked)}
                        className="w-4 h-4 accent-[#1D3530]"
                      />
                    </label>

                    {giftWrap && (
                      <div className="pt-3 border-t border-[#E7E2D8] space-y-2.5 animate-fade-in">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label htmlFor="gift-msg" className="text-[11px] font-medium text-[#181715]">
                              Gift card message
                            </label>
                            <span className="text-[10.5px] text-[#5C5850] tabular-nums">
                              {giftMessage.length}/180
                            </span>
                          </div>
                          <textarea
                            id="gift-msg"
                            rows={2}
                            maxLength={180}
                            placeholder="Write a warm note to be hand-tucked inside..."
                            value={giftMessage}
                            onChange={(e) => setGiftMessage(e.target.value)}
                            className="input-architectural w-full px-0 py-2 text-xs resize-none placeholder:text-[#5C5850]/60"
                          />
                        </div>
                        <input
                          type="text"
                          aria-label="Gift sender name"
                          placeholder="From (your name, optional)"
                          value={giftSender}
                          onChange={(e) => setGiftSender(e.target.value)}
                          className="input-architectural w-full px-0 py-2 text-xs placeholder:text-[#5C5850]/60"
                        />
                      </div>
                    )}
                  </div>

                  {/* Coupon Code Box */}
                  <div className="glass-card p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#181715]">
                        <Tag className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.35} />
                        <span>Coupon Code</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          appliedCoupon?.code === 'DREAMY10'
                            ? setAppliedCoupon(null)
                            : handleApplyCoupon('DREAMY10')
                        }
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 border transition-colors cursor-pointer ${
                          appliedCoupon?.code === 'DREAMY10'
                            ? 'border-[#1D3530] bg-[#1D3530] text-[#FAF8F3]'
                            : 'border-[#8E6B32]/50 text-[#8E6B32] hover:bg-[#132223] hover:text-[#FAF8F3] hover:border-[#132223]'
                        }`}
                      >
                        {appliedCoupon?.code === 'DREAMY10' && <Check className="w-3 h-3" strokeWidth={2} />}
                        <span>
                          {appliedCoupon?.code === 'DREAMY10'
                            ? 'DREAMY10 Applied'
                            : 'Apply DREAMY10 · 10% off'}
                        </span>
                      </button>
                    </div>

                    <div className="flex items-end gap-3">
                      <input
                        type="text"
                        aria-label="Coupon code"
                        placeholder="Enter another code"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          if (couponError) setCouponError('');
                        }}
                        className="input-architectural flex-1 px-0 py-1.5 text-xs uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-[#5C5850]/60"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-4 py-1.5 bg-[#181715] text-[#FAF8F3] text-xs font-semibold hover:bg-[#1D3530] transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-[#9E3A2B]">{couponError}</p>}
                    {appliedCoupon && (
                      <div className="flex items-center justify-between text-[11.5px] text-[#1D3530] font-medium">
                        <span>Applied: {appliedCoupon.label}</span>
                        <button
                          type="button"
                          onClick={() => setAppliedCoupon(null)}
                          className="underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-[11px] text-[#5C5850]">
                      {COUPONS.filter((c) => c.code !== 'DREAMY10').map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className="link-underline text-[#181715] font-medium cursor-pointer"
                        >
                          {c.code} · {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* You May Also Like */}
              {recommended.length > 0 && (
                <div className="pt-4 border-t border-[#181715]/10">
                  <h3 className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#5C5850] mb-3.5">
                    You may also like
                  </h3>
                  <div className="space-y-2.5">
                    {recommended.slice(0, 3).map((rec) => (
                      <div
                        key={rec.id}
                        className="glass-card flex items-center gap-3 p-2"
                      >
                        <img
                          src={rec.image}
                          alt={rec.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-14 object-cover bg-[#F1EDE5] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#181715] truncate">
                            {rec.name}
                          </p>
                          <p className="text-xs text-[#5C5850] tabular-nums">
                            {formatINR(rec.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => onAddToCart(rec, e.currentTarget.getBoundingClientRect())}
                          className="px-3 py-1.5 text-xs font-medium bg-white/70 border border-[#181715]/15 text-[#181715] hover:bg-[#1D3530] hover:text-[#FAF8F3] hover:border-[#1D3530] transition-colors shrink-0 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals */}
            <div className="px-6 py-5 border-t border-[#181715]/10 bg-white/55 backdrop-blur-md shrink-0 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#5C5850]">
                  <span>Total Price</span>
                  <span className="tabular-nums text-[#181715]">
                    {formatINR(totals.subtotal, true)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C5850]">
                  <span>You Saved</span>
                  <span className="tabular-nums text-[#1D3530]">
                    {formatINR(totals.savings + effectiveDiscount, true)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C5850]">
                  <span>Gift Wrapping</span>
                  <span className="tabular-nums text-[#181715]">
                    {giftWrap ? 'Complimentary (₹0.00)' : '₹0.00'}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C5850]">
                  <span>Estimated Shipping</span>
                  <span className="tabular-nums text-[#181715]">
                    {totals.itemCount === 0
                      ? 'Calculated at checkout'
                      : totals.shippingFee === 0
                      ? 'FREE'
                      : formatINR(totals.shippingFee, true)}
                  </span>
                </div>
                {totals.itemCount > 0 && (
                  <div className="flex justify-between items-center text-[#5C5850]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.35} />
                      <span>Est. Delivery</span>
                    </span>
                    <span className="tabular-nums text-[#1D3530] font-medium text-right">
                      {deliveryHint.text}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold text-[#181715] pt-2.5 border-t border-[#181715]/10">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">{formatINR(finalTotal, true)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setStep('checkout')}
                className="btn-primary w-full py-3.5 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#132223] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} noValidate className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {/* Saved Addresses Quick Picker */}
              {savedAddresses.length > 0 && (
                <div className="border border-[#E2DDD3] bg-white/80 p-3.5 space-y-2.5">
                  <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#8E6B32]">
                    Saved Addresses
                  </p>
                  <div className="space-y-1.5">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="flex items-center justify-between gap-2 p-2 border border-[#E7E2D8] bg-[#FAF8F3]/60 hover:bg-white transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setAddressTag(addr.tag);
                            setForm((prev) => ({
                              ...prev,
                              fullName: addr.fullName,
                              phone: addr.phone,
                              email: addr.email,
                              address: addr.address,
                              city: addr.city,
                              pincode: addr.pincode,
                            }));
                            setErrors({});
                          }}
                          className="flex-1 text-left cursor-pointer min-w-0"
                        >
                          <p className="text-xs font-semibold text-[#181715]">
                            {addr.tag} · {addr.fullName}
                          </p>
                          <p className="text-[11px] text-[#5C5850] truncate">
                            {addr.address}, {addr.city} ({addr.pincode})
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAddress(addr.id)}
                          aria-label={`Remove saved ${addr.tag} address`}
                          className="p-1 text-[#5C5850] hover:text-[#9E3A2B] shrink-0 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="co-name" className="block text-[10.5px] uppercase tracking-[0.14em] font-medium text-[#5C5850] mb-1">
                    Full name
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setField('fullName', e.target.value)}
                    placeholder="e.g., Priya Mehta"
                    className="input-architectural w-full px-0 py-2 text-sm text-[#181715] placeholder:text-[#5C5850]/45"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-[#9E3A2B] mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="co-phone" className="block text-[10.5px] uppercase tracking-[0.14em] font-medium text-[#5C5850] mb-1">
                      Mobile number
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      placeholder="10-digit number"
                      value={form.phone}
                      onChange={(e) => setField('phone', e.target.value)}
                      className="input-architectural w-full px-0 py-2 text-sm text-[#181715] tabular-nums placeholder:text-[#5C5850]/45"
                    />
                    {errors.phone && (
                      <p className="text-xs text-[#9E3A2B] mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="co-email" className="block text-[10.5px] uppercase tracking-[0.14em] font-medium text-[#5C5850] mb-1">
                      Email (optional)
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setField('email', e.target.value)}
                      className="input-architectural w-full px-0 py-2 text-sm text-[#181715] placeholder:text-[#5C5850]/45"
                    />
                    {errors.email && (
                      <p className="text-xs text-[#9E3A2B] mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="co-address" className="block text-[10.5px] uppercase tracking-[0.14em] font-medium text-[#5C5850] mb-1">
                    Address (Flat, Building, Street)
                  </label>
                  <textarea
                    id="co-address"
                    rows={2}
                    placeholder="House / flat number, street, landmark"
                    value={form.address}
                    onChange={(e) => setField('address', e.target.value)}
                    className="input-architectural w-full px-0 py-2 text-sm text-[#181715] resize-none placeholder:text-[#5C5850]/45"
                  />
                  {errors.address && (
                    <p className="text-xs text-[#9E3A2B] mt-1">{errors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="co-city" className="block text-[10.5px] uppercase tracking-[0.14em] font-medium text-[#5C5850] mb-1">
                      City
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      placeholder="New Delhi"
                      value={form.city}
                      onChange={(e) => setField('city', e.target.value)}
                      className="input-architectural w-full px-0 py-2 text-sm text-[#181715] placeholder:text-[#5C5850]/45"
                    />
                    {errors.city && (
                      <p className="text-xs text-[#9E3A2B] mt-1">{errors.city}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="co-pin" className="block text-[10.5px] uppercase tracking-[0.14em] font-medium text-[#5C5850] mb-1">
                      PIN code
                    </label>
                    <input
                      id="co-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="110095"
                      value={form.pincode}
                      onChange={(e) => setField('pincode', e.target.value.replace(/\D/g, ''))}
                      className="input-architectural w-full px-0 py-2 text-sm text-[#181715] tabular-nums placeholder:text-[#5C5850]/45"
                    />
                    {errors.pincode && (
                      <p className="text-xs text-[#9E3A2B] mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Save address as tag (matches live site) */}
              <div>
                <p className="text-xs font-medium text-[#181715] mb-2">Save address as</p>
                <div className="flex flex-wrap gap-2">
                  {ADDRESS_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setAddressTag(tag)}
                      className={`px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        addressTag === tag
                          ? 'bg-[#1D3530] text-[#FAF8F3]'
                          : 'bg-white/60 border border-[#181715]/12 text-[#5C5850] hover:text-[#181715]'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-[#181715] mb-2.5">Payment method</p>
                <div className="space-y-2">
                  {[
                    {
                      id: 'cod' as const,
                      label: 'Cash On Delivery',
                      note: 'Pay via cash upon delivery',
                    },
                    {
                      id: 'upi' as const,
                      label: 'Pay Online (Razorpay) · UPI',
                      note: 'GPay, PhonePe, Paytm, BHIM',
                    },
                    {
                      id: 'card' as const,
                      label: 'Pay Online (Razorpay) · Cards / Netbanking',
                      note: 'UPI, Cards, Netbanking, Wallets',
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 p-3 cursor-pointer transition-all ${
                        form.paymentMethod === opt.id
                          ? 'glass-card border-[#1D3530]/50'
                          : 'bg-white/40 border border-[#181715]/10'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={form.paymentMethod === opt.id}
                        onChange={() => setField('paymentMethod', opt.id)}
                        className="mt-1 accent-[#1D3530]"
                      />
                      <div>
                        <p className="text-sm font-medium text-[#181715]">{opt.label}</p>
                        <p className="text-xs text-[#5C5850]">{opt.note}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-5 border-t border-[#181715]/10 bg-white/55 backdrop-blur-md shrink-0 space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-sm font-semibold text-[#181715]">
                  <span>Total Payable ({totals.itemCount} items)</span>
                  <span className="tabular-nums">{formatINR(finalTotal, true)}</span>
                </div>
                <p className="text-[11.5px] text-[#5C5850] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.35} />
                    <span>Estimated delivery</span>
                  </span>
                  <span className="text-[#1D3530] font-medium tabular-nums">
                    {deliveryHint.text}
                  </span>
                </p>
              </div>
              <button
                type="submit"
                className="btn-primary w-full py-3.5 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#132223] transition-colors cursor-pointer"
              >
                Place Order
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMED */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 px-6 py-12 flex flex-col items-center justify-center text-center space-y-5">
            <CheckCircle2 className="w-12 h-12 text-[#1D3530]" strokeWidth={1.4} />
            <div>
              <p className="text-xs tracking-[0.1em] uppercase text-[#8E6B32] font-semibold mb-2">
                Order #{confirmedOrder.orderId}
              </p>
              <h3 className="font-display text-3xl font-medium text-[#181715] mb-2">
                Thank you for your order
              </h3>
              <p className="text-sm text-[#5C5850] max-w-xs mx-auto leading-relaxed">
                Preparing {confirmedOrder.itemCount}{' '}
                {confirmedOrder.itemCount === 1 ? 'piece' : 'pieces'} for dispatch to{' '}
                {confirmedOrder.shippingAddress.city} ({confirmedOrder.addressTag}).
              </p>
            </div>

            <div className="w-full glass-card p-5 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5C5850]">Order Reference</span>
                <span className="font-semibold tabular-nums">{confirmedOrder.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C5850]">Tracking ID</span>
                <span className="font-medium tabular-nums">{confirmedOrder.trackingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C5850]">Payment Method</span>
                <span className="font-medium">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C5850]">Gift Wrapping</span>
                <span className="font-medium">{confirmedOrder.giftWrap ? 'Included (Free)' : 'Standard'}</span>
              </div>
              {confirmedOrder.giftWrap && confirmedOrder.giftMessage && (
                <div className="pt-2 border-t border-[#EFEAE0] text-[11.5px] text-[#5C5850] italic">
                  “{confirmedOrder.giftMessage}”
                  {confirmedOrder.giftSender ? ` — ${confirmedOrder.giftSender}` : ''}
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#181715]/10 text-sm">
                <span className="font-medium text-[#181715]">Total</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(confirmedOrder.total, true)}
                </span>
              </div>
            </div>

            <div className="w-full flex flex-col gap-2.5">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedOrder.orderId;
                    handleClose();
                    onOpenOrderReceipt(id);
                  }}
                  className="flex-1 py-3 border border-[#181715] text-[#181715] text-xs font-semibold hover:bg-[#132223] hover:text-[#FAF8F3] transition-colors cursor-pointer"
                >
                  View Receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenOrders();
                  }}
                  className="btn-primary flex-1 py-3 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold hover:bg-[#132223] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
              </div>
              <a
                href={buildWhatsAppOrderShareUrl(confirmedOrder)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 border border-[#E2DDD3] bg-white text-[#181715] text-xs font-medium inline-flex items-center justify-center gap-2 hover:border-[#1D3530] hover:text-[#1D3530] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.4} />
                <span>Share Summary on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2 text-xs font-medium text-[#5C5850] hover:text-[#181715] underline underline-offset-4 cursor-pointer"
              >
                Continue browsing
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
