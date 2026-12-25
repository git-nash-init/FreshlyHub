import { ORDER_STATUS_LABEL, type Customer, type KycStatus, type Order, type OrderStatus, type PaymentMethod, type Payout, type RefundRequest, type SupportTicket, type TicketCategory, type TicketPriority, type VehicleType } from '@freshlyhub/core';
import { Badge } from '@freshlyhub/ui-web';

type Tone = 'neutral' | 'success' | 'deal' | 'error' | 'warning' | 'info' | 'dark';

/** Every badge names its status in words. The tone only supports the text. */

const ORDER_TONE: Record<OrderStatus, Tone> = { placed: 'info', confirmed: 'info', packing: 'warning', out_for_delivery: 'dark', delivered: 'success', cancelled: 'error', refunded: 'neutral' };
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

/** Order list tabs. "New" covers placed and confirmed; refunded orders sit with delivered ones. */
export type OrderTab = 'all' | 'new' | 'packing' | 'out_for_delivery' | 'delivered' | 'cancelled';
export const ORDER_TABS: { value: OrderTab; label: string; statuses: OrderStatus[] }[] = [
  { value: 'all', label: 'All', statuses: ['placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'] },
  { value: 'new', label: 'New', statuses: ['placed', 'confirmed'] },
  { value: 'packing', label: 'Packing', statuses: ['packing'] },
  { value: 'out_for_delivery', label: 'Out for delivery', statuses: ['out_for_delivery'] },
  { value: 'delivered', label: 'Delivered', statuses: ['delivered', 'refunded'] },
  { value: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
];

export const PAYMENT_SHORT: Record<PaymentMethod, string> = { upi: 'UPI', card: 'Card', netbanking: 'Net banking', wallet: 'Wallet', cod: 'Cash on delivery' };
const PAYMENT_STATUS: Record<Order['payment']['status'], { label: string; tone: Tone }> = {
  paid: { label: 'Paid', tone: 'success' },
  pending: { label: 'To collect', tone: 'warning' },
  refunded: { label: 'Refunded', tone: 'neutral' },
  failed: { label: 'Payment failed', tone: 'error' },
};
export function PaymentStatusBadge({ status }: { status: Order['payment']['status'] }) {
  return <Badge tone={PAYMENT_STATUS[status].tone}>{PAYMENT_STATUS[status].label}</Badge>;
}

export const REFUND_LABEL: Record<RefundRequest['status'], string> = { requested: 'Pending', approved: 'Approved', rejected: 'Rejected', refunded: 'Refunded' };
const REFUND_TONE: Record<RefundRequest['status'], Tone> = { requested: 'warning', approved: 'info', rejected: 'error', refunded: 'success' };
export function RefundStatusBadge({ status }: { status: RefundRequest['status'] }) {
  return <Badge tone={REFUND_TONE[status]}>{REFUND_LABEL[status]}</Badge>;
}

export const KYC_LABEL: Record<KycStatus, string> = { not_started: 'Not started', in_review: 'In review', approved: 'Approved', rejected: 'Rejected' };
const KYC_TONE: Record<KycStatus, Tone> = { not_started: 'neutral', in_review: 'warning', approved: 'success', rejected: 'error' };
export function KycBadge({ status }: { status: KycStatus }) {
  return <Badge tone={KYC_TONE[status]}>{KYC_LABEL[status]}</Badge>;
}

export function OnlineBadge({ online }: { online: boolean }) {
  return <Badge tone={online ? 'success' : 'neutral'}>{online ? 'Online' : 'Offline'}</Badge>;
}

export const VEHICLE_LABEL: Record<VehicleType, string> = { bicycle: 'Bicycle', scooter: 'Scooter', motorbike: 'Motorbike', e_bike: 'E-bike' };

export const PAYOUT_LABEL: Record<Payout['status'], string> = { processing: 'Processing', paid: 'Paid', failed: 'Failed' };
const PAYOUT_TONE: Record<Payout['status'], Tone> = { processing: 'warning', paid: 'success', failed: 'error' };
export function PayoutBadge({ status }: { status: Payout['status'] }) {
  return <Badge tone={PAYOUT_TONE[status]}>{PAYOUT_LABEL[status]}</Badge>;
}

export function CustomerStatusBadge({ status }: { status: Customer['status'] }) {
  return <Badge tone={status === 'active' ? 'success' : 'error'}>{status === 'active' ? 'Active' : 'Blocked'}</Badge>;
}

export const TICKET_STATUS_LABEL: Record<SupportTicket['status'], string> = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' };
const TICKET_TONE: Record<SupportTicket['status'], Tone> = { open: 'info', in_progress: 'warning', resolved: 'success', closed: 'neutral' };
export function TicketStatusBadge({ status }: { status: SupportTicket['status'] }) {
  return <Badge tone={TICKET_TONE[status]}>{TICKET_STATUS_LABEL[status]}</Badge>;
}

export const PRIORITY_LABEL: Record<TicketPriority, string> = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };
export const PRIORITY_RANK: Record<TicketPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
const PRIORITY_TONE: Record<TicketPriority, Tone> = { urgent: 'error', high: 'warning', medium: 'neutral', low: 'neutral' };
export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <Badge tone={PRIORITY_TONE[priority]}>{PRIORITY_LABEL[priority]} priority</Badge>;
}

export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  order_issue: 'Order issue',
  payment: 'Payment',
  app_problem: 'App problem',
  partner_request: 'Partner request',
  feedback: 'Feedback',
  other: 'Other',
};

export function ReviewStatusBadge({ status }: { status: 'published' | 'hidden' }) {
  return <Badge tone={status === 'published' ? 'success' : 'neutral'}>{status === 'published' ? 'Published' : 'Hidden'}</Badge>;
}
