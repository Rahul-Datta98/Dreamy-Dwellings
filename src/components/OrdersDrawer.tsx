import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Gift,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  RotateCcw,
  Truck,
  X,
} from 'lucide-react';
import { BRAND_INFO } from '../data/catalog';
import {
  buildWhatsAppOrderShareUrl,
  formatOrderDate,
  getOrderStatusStep,
  ORDER_STATUS_STAGES,
  type OrderRecord,
} from '../utils/ordersLogic';
import { formatINR } from '../utils/storeLogic';

interface OrdersDrawerProps {
  open: boolean;
  orders: OrderRecord[];
  initialReceiptOrderId?: string | null;
  onClose: () => void;
  onReorder: (order: OrderRecord, sourceRect?: DOMRect) => void;
  onBrowseCollection: () => void;
}

export function OrdersDrawer({
  open,
  orders,
  initialReceiptOrderId,
  onClose,
  onReorder,
  onBrowseCollection,
}: OrdersDrawerProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'track' | 'receipt'>('list');

  useEffect(() => {
    if (!open) return;
    if (initialReceiptOrderId) {
      setSelectedOrderId(initialReceiptOrderId);
      setViewMode('receipt');
    } else if (orders.length > 0 && viewMode !== 'list' && !selectedOrderId) {
      setViewMode('list');
    }
  }, [open, initialReceiptOrderId]);

  if (!open) return null;

  const activeOrder = orders.find((o) => o.orderId === selectedOrderId) ?? null;

  const handleClose = () => {
    setViewMode('list');
    setSelectedOrderId(null);
    onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end print-receipt-root"
      role="dialog"
      aria-modal="true"
      aria-label="My Orders"
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close orders panel"
        className="fixed inset-0 bg-[#101210]/45 backdrop-blur-[5px] animate-fade-in cursor-default print:hidden"
      />

      <div className="relative z-10 w-full max-w-[500px] h-full glass-drawer flex flex-col animate-slide-in-right print:max-w-none print:shadow-none print:border-0 print:bg-white">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#181715]/10 bg-white/40 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            {viewMode !== 'list' && (
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Back to orders list"
                className="p-1 -ml-1 text-[#181715] hover:text-[#1D3530] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-medium text-[#181715]">
              {viewMode === 'list'
                ? `My Orders (${orders.length})`
                : viewMode === 'track'
                ? 'Track Shipment'
                : 'Order Receipt'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close orders drawer"
            className="p-2 -mr-2 text-[#181715] hover:bg-white/60 hover:text-[#1D3530] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LIST VIEW */}
        {viewMode === 'list' && (
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {orders.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <Package className="w-10 h-10 mx-auto text-[#5C5850]/45" strokeWidth={1.3} />
                <div>
                  <p className="font-display text-2xl text-[#181715] mb-1.5">
                    No orders placed yet
                  </p>
                  <p className="text-sm text-[#5C5850] max-w-xs mx-auto">
                    Your completed orders, live shipment tracking, and printable receipts will appear here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onBrowseCollection();
                  }}
                  className="btn-primary px-6 py-3 bg-[#132223] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#1D3530] transition-colors cursor-pointer"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              <ul className="space-y-4">
                {orders.map((order) => {
                  const stageIdx = getOrderStatusStep(order.createdAt);
                  const stage = ORDER_STATUS_STAGES[stageIdx];
                  return (
                    <li
                      key={order.orderId}
                      className="glass-card p-4 space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#8E6B32]">
                            Order #{order.orderId}
                          </p>
                          <p className="text-xs text-[#5C5850] mt-0.5">
                            {formatOrderDate(order.createdAt)}
                            <span className="mx-1.5 opacity-40" aria-hidden="true">·</span>
                            <span>{order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}</span>
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[#181715]">
                          {formatINR(order.total, true)}
                        </span>
                      </div>

                      {/* Mini thumbnails */}
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        {order.items.slice(0, 4).map((item, idx) => (
                          <img
                            key={`${order.orderId}-${item.productId}-${idx}`}
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-14 object-cover bg-[#F1EDE5] border border-[#E7E2D8] shrink-0"
                          />
                        ))}
                        {order.items.length > 4 && (
                          <span className="w-12 h-14 bg-[#F1EDE5] border border-[#E7E2D8] flex items-center justify-center text-xs font-medium text-[#5C5850] shrink-0">
                            +{order.items.length - 4}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E7E2D8]">
                        <span className="inline-flex items-center gap-1.5 text-[#1D3530] font-medium">
                          <Truck className="w-3.5 h-3.5" />
                          {stage.label}
                        </span>
                        <span className="text-[#5C5850]">{order.addressTag}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrderId(order.orderId);
                            setViewMode('track');
                          }}
                          className="flex-1 py-2 px-3 border border-[#181715]/20 bg-white text-[#181715] text-xs font-medium hover:border-[#132223] hover:bg-[#FAF8F3] transition-colors cursor-pointer"
                        >
                          Track Order
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrderId(order.orderId);
                            setViewMode('receipt');
                          }}
                          className="py-2 px-3 border border-[#181715]/20 bg-white text-[#181715] text-xs font-medium hover:border-[#132223] hover:bg-[#FAF8F3] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) =>
                            onReorder(order, e.currentTarget.getBoundingClientRect())
                          }
                          className="py-2 px-3 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold hover:bg-[#132223] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reorder</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* TRACKING TIMELINE VIEW */}
        {viewMode === 'track' && activeOrder && (() => {
          const stepIndex = getOrderStatusStep(activeOrder.createdAt);
          return (
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="glass-card p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#8E6B32]">
                      Order #{activeOrder.orderId}
                    </p>
                    <p className="text-xs text-[#5C5850] mt-0.5 tabular-nums">
                      Tracking ID: <strong className="text-[#181715]">{activeOrder.trackingId}</strong>
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#1D3530]">
                    {ORDER_STATUS_STAGES[stepIndex].label}
                  </span>
                </div>
                <p className="text-xs text-[#5C5850] flex items-center gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8E6B32] shrink-0" />
                  <span>
                    Delivering to {activeOrder.addressTag} · {activeOrder.shippingAddress.city} ({activeOrder.shippingAddress.pincode})
                  </span>
                </p>
              </div>

              {/* Architectural vertical status timeline */}
              <div className="pl-1">
                <ol className="relative space-y-6 border-l border-[#DCD6CA] ml-3 pl-6">
                  {ORDER_STATUS_STAGES.map((stage, idx) => {
                    const completed = idx <= stepIndex;
                    const current = idx === stepIndex;
                    return (
                      <li key={stage.label} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center border ${
                            completed
                              ? 'bg-[#1D3530] border-[#1D3530] text-[#FAF8F3]'
                              : 'bg-[#FAF8F3] border-[#CFC8BB] text-transparent'
                          } ${current ? 'ring-4 ring-[#D8BC84]/35' : ''}`}
                        >
                          <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                        </span>
                        <p
                          className={`text-sm font-medium ${
                            completed ? 'text-[#181715]' : 'text-[#5C5850]/75'
                          }`}
                        >
                          {stage.label}
                        </p>
                        <p className="text-xs text-[#5C5850] mt-0.5">{stage.note}</p>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {activeOrder.giftWrap && (
                <div className="border border-[#E2DDD3] bg-white/80 p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#181715] inline-flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-[#8E6B32]" />
                    <span>Complimentary Gift Wrap Included</span>
                  </p>
                  {activeOrder.giftMessage && (
                    <p className="text-xs italic text-[#5C5850]">
                      “{activeOrder.giftMessage}”
                    </p>
                  )}
                  {activeOrder.giftSender && (
                    <p className="text-[11px] text-[#5C5850]">— {activeOrder.giftSender}</p>
                  )}
                </div>
              )}

              <div className="pt-2 space-y-2.5">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('receipt')}
                    className="flex-1 py-3 border border-[#181715] text-[#181715] text-xs font-semibold hover:bg-[#132223] hover:text-[#FAF8F3] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>View Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => onReorder(activeOrder, e.currentTarget.getBoundingClientRect())}
                    className="btn-primary flex-1 py-3 bg-[#1D3530] text-[#FAF8F3] text-xs font-semibold hover:bg-[#132223] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reorder All</span>
                  </button>
                </div>
                <a
                  href={buildWhatsAppOrderShareUrl(activeOrder)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 border border-[#E2DDD3] bg-white text-[#181715] text-xs font-medium inline-flex items-center justify-center gap-2 hover:border-[#1D3530] hover:text-[#1D3530] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.4} />
                  <span>Share Summary on WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })()}

        {/* PRINTABLE RECEIPT VIEW */}
        {viewMode === 'receipt' && activeOrder && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div
                id="printable-order-receipt"
                className="bg-white border border-[#E2DDD3] p-6 space-y-5 text-[#181715] print:border-0 print:p-8"
              >
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2DDD3]">
                  <div>
                    <p className="font-display text-2xl font-medium tracking-[-0.02em]">
                      {BRAND_INFO.name}
                    </p>
                    <p className="text-[11px] text-[#5C5850] mt-1">
                      {BRAND_INFO.company}
                    </p>
                    <p className="text-[11px] text-[#5C5850]">
                      {BRAND_INFO.address}
                    </p>
                  </div>
                  <div className="text-right text-[11px]">
                    <p className="uppercase tracking-[0.14em] font-semibold text-[#8E6B32]">
                      Receipt
                    </p>
                    <p className="font-semibold text-[#181715] mt-1 tabular-nums">
                      #{activeOrder.orderId}
                    </p>
                    <p className="text-[#5C5850]">{formatOrderDate(activeOrder.createdAt)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs pb-4 border-b border-[#E2DDD3]">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#5C5850] mb-1">
                      Billed & Shipped To
                    </p>
                    <p className="font-semibold">{activeOrder.shippingAddress.fullName}</p>
                    <p className="text-[#5C5850] leading-relaxed">
                      {activeOrder.shippingAddress.address}, {activeOrder.shippingAddress.city} – {activeOrder.shippingAddress.pincode}
                    </p>
                    <p className="text-[#5C5850] tabular-nums mt-0.5">
                      {activeOrder.shippingAddress.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#5C5850] mb-1">
                      Payment & Reference
                    </p>
                    <p className="font-medium">{activeOrder.paymentMethod}</p>
                    <p className="text-[#5C5850] mt-0.5 tabular-nums">
                      Track: {activeOrder.trackingId}
                    </p>
                    <p className="text-[#5C5850]">Tag: {activeOrder.addressTag}</p>
                  </div>
                </div>

                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2DDD3] text-left text-[10.5px] uppercase tracking-[0.08em] text-[#5C5850]">
                      <th className="py-2 font-medium">Piece</th>
                      <th className="py-2 font-medium text-center">Qty</th>
                      <th className="py-2 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE0]">
                    {activeOrder.items.map((item, idx) => (
                      <tr key={`${item.productId}-${idx}`}>
                        <td className="py-2.5 pr-3">
                          <p className="font-medium text-[#181715]">{item.name}</p>
                          {item.variantLabel && (
                            <p className="text-[11px] text-[#5C5850]">{item.variantLabel}</p>
                          )}
                        </td>
                        <td className="py-2.5 text-center tabular-nums">{item.quantity}</td>
                        <td className="py-2.5 text-right font-medium tabular-nums">
                          {formatINR(item.resolvedUnitPrice * item.quantity, true)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pt-3 border-t border-[#E2DDD3] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#5C5850]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#181715]">
                      {formatINR(activeOrder.subtotal, true)}
                    </span>
                  </div>
                  {activeOrder.savings > 0 && (
                    <div className="flex justify-between text-[#5C5850]">
                      <span>Catalog Savings</span>
                      <span className="tabular-nums text-[#1D3530]">
                        −{formatINR(activeOrder.savings, true)}
                      </span>
                    </div>
                  )}
                  {activeOrder.discount > 0 && (
                    <div className="flex justify-between text-[#5C5850]">
                      <span>Coupon ({activeOrder.couponCode})</span>
                      <span className="tabular-nums text-[#1D3530]">
                        −{formatINR(activeOrder.discount, true)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5850]">
                    <span>Gift Wrapping</span>
                    <span>{activeOrder.giftWrap ? 'Complimentary' : 'Standard'}</span>
                  </div>
                  <div className="flex justify-between text-[#5C5850]">
                    <span>Shipping</span>
                    <span className="tabular-nums text-[#181715]">
                      {activeOrder.shippingFee === 0
                        ? 'FREE'
                        : formatINR(activeOrder.shippingFee, true)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2.5 border-t border-[#181715]/15 text-sm font-semibold">
                    <span>Total Paid / Payable</span>
                    <span className="tabular-nums">{formatINR(activeOrder.total, true)}</span>
                  </div>
                </div>

                {activeOrder.giftWrap && activeOrder.giftMessage && (
                  <div className="pt-3 border-t border-[#EFEAE0] text-xs text-[#5C5850]">
                    <p className="font-semibold text-[#181715] mb-0.5">Gift Note</p>
                    <p className="italic">“{activeOrder.giftMessage}”</p>
                    {activeOrder.giftSender && <p className="mt-0.5">— {activeOrder.giftSender}</p>}
                  </div>
                )}

                <p className="pt-3 border-t border-[#EFEAE0] text-[10.5px] text-center text-[#5C5850]">
                  Thank you for bringing {BRAND_INFO.name} into your home · {BRAND_INFO.email} · +91 {BRAND_INFO.phone}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#181715]/10 bg-white/55 backdrop-blur-md shrink-0 flex gap-2.5 print:hidden">
              <button
                type="button"
                onClick={handlePrint}
                className="btn-primary flex-1 py-3 bg-[#132223] text-[#FAF8F3] text-xs font-semibold tracking-wide hover:bg-[#1D3530] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <a
                href={buildWhatsAppOrderShareUrl(activeOrder)}
                target="_blank"
                rel="noreferrer"
                aria-label="Share order summary on WhatsApp"
                title="Share on WhatsApp"
                className="px-4 py-3 border border-[#181715]/20 bg-white text-[#181715] hover:border-[#1D3530] hover:text-[#1D3530] transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-medium"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#8E6B32]" strokeWidth={1.4} />
                <span className="hidden sm:inline">Share</span>
              </a>
              <button
                type="button"
                onClick={() => setViewMode('track')}
                className="px-4 py-3 border border-[#181715]/20 bg-white text-[#181715] text-xs font-semibold hover:border-[#132223] transition-colors cursor-pointer"
              >
                Track
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
