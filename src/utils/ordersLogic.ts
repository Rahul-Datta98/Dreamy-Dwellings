import type { CartItem } from './storeLogic';
import { formatINR } from './storeLogic';

export type OrderStatusStep = 0 | 1 | 2 | 3 | 4;

export interface SavedAddress {
  id: string;
  tag: 'Home' | 'Friends' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
}

export interface OrderLineItem extends CartItem {
  name: string;
  image: string;
  resolvedUnitPrice: number;
}

export interface OrderRecord {
  orderId: string;
  trackingId: string;
  createdAt: string; // ISO string
  items: OrderLineItem[];
  itemCount: number;
  subtotal: number;
  savings: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  addressTag: SavedAddress['tag'];
  shippingAddress: Omit<SavedAddress, 'id' | 'tag'>;
  giftWrap: boolean;
  giftMessage?: string;
  giftSender?: string;
}

export const ORDER_STATUS_STAGES: {
  label: string;
  note: string;
}[] = [
  { label: 'Order Confirmed', note: 'Received at New Delhi Studio' },
  { label: 'Hand-Packed', note: 'Cushioned & quality inspected' },
  { label: 'Dispatched', note: 'Handed to courier partner' },
  { label: 'Out for Delivery', note: 'At local distribution hub' },
  { label: 'Delivered', note: 'Signed & received safely' },
];

export function generateTrackingId(orderId: string): string {
  const digits = orderId.replace(/\D/g, '') || '4821';
  return `DDIN${digits}89`;
}

/**
 * Computes a realistic progression step (0..4) from order age so
 * newly placed orders start at Confirmed and older ones advance naturally.
 */
export function getOrderStatusStep(createdAtIso: string, nowMs = Date.now()): OrderStatusStep {
  const createdMs = Date.parse(createdAtIso);
  if (Number.isNaN(createdMs)) return 0;
  const ageHours = Math.max(0, (nowMs - createdMs) / 3_600_000);
  if (ageHours < 1) return 0;
  if (ageHours < 6) return 1;
  if (ageHours < 24) return 2;
  if (ageHours < 72) return 3;
  return 4;
}

export function formatOrderDate(createdAtIso: string): string {
  const d = new Date(createdAtIso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/**
 * Deduplicates and prepends a newly used shipping address to local saved addresses (max 4).
 */
export function upsertSavedAddress(
  existing: SavedAddress[],
  candidate: Omit<SavedAddress, 'id'>
): SavedAddress[] {
  const norm = (v: string) => v.trim().toLowerCase();
  const matchKey = `${norm(candidate.address)}|${norm(candidate.pincode)}`;
  const filtered = existing.filter(
    (a) => `${norm(a.address)}|${norm(a.pincode)}` !== matchKey
  );
  const next: SavedAddress = {
    ...candidate,
    id: `addr-${candidate.tag.toLowerCase()}-${candidate.pincode}`,
  };
  return [next, ...filtered].slice(0, 4);
}

/**
 * Builds a clean, URL-encoded WhatsApp share link summarizing an order
 * so customers can forward details to family or save them in chat.
 */
export function buildWhatsAppOrderShareUrl(order: OrderRecord): string {
  const lines = [
    `Dreamy Dwellings — Order #${order.orderId}`,
    `Tracking ID: ${order.trackingId}`,
    `Delivery: ${order.shippingAddress.city} (${order.shippingAddress.pincode})`,
    '',
    'Pieces:',
    ...order.items.map(
      (item) =>
        `• ${item.quantity}× ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} — ${formatINR(item.resolvedUnitPrice * item.quantity)}`
    ),
    '',
    `Total: ${formatINR(order.total, true)} (${order.paymentMethod})`,
  ];

  if (order.giftWrap) {
    lines.push('Gift Wrap: Complimentary linen wrap');
    if (order.giftMessage) {
      lines.push(
        `Note: "${order.giftMessage}"${order.giftSender ? ` — ${order.giftSender}` : ''}`
      );
    }
  }

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

