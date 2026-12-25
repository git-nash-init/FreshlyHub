'use client';

import { DEFAULT_SETTINGS, formatDate, formatDateTime, formatPhone, formatPrice, getStore, type Order } from '@freshlyhub/core';
import { Button, ButtonLink, Logo, Notice } from '@freshlyhub/ui-web';
import { Printer } from '@phosphor-icons/react';
import { OrderScaffold, formatAddress, paymentLine } from './order-parts';
import { BackLink, PageHeader } from './shared';

/**
 * Print rules live with the invoice because this page does not own the site chrome: everything that is
 * not the invoice or one of its ancestors is removed from the printed page, and the sheet is forced to
 * the light palette so a dark-theme screen still prints black on white.
 */
const PRINT_CSS = `
@media print {
  @page { margin: 16mm; }
  html, body { background: #fff !important; }
  body :not(:has(#fh-invoice)):not(#fh-invoice):not(#fh-invoice *) { display: none !important; }
  #fh-invoice {
    --fh-ink: #1f2421; --fh-body: #3d4340; --fh-muted: #6b716d; --fh-primary: #0c8346;
    --fh-hairline: #dfe2df; --fh-hairline-soft: #eceeec; --fh-canvas: #fff; --fh-surface-soft: #f6f7f6;
    color: #1f2421 !important; background: #fff !important;
    border: 0 !important; padding: 0 !important; margin: 0 !important; max-width: none !important;
  }
  #fh-invoice tr { break-inside: avoid; }
}`;

function Invoice({ order }: { order: Order }) {
  const store = getStore(order.storeId);
  const bill = order.bill;
  const pendingCash = order.payment.method === 'cod' && order.payment.status === 'pending';
  const invoiceNumber = `INV-${order.number.replace(/^FH-/, '')}`;

  return (
    <>
      <style>{PRINT_CSS}</style>
      <BackLink href={`/order/${order.id}`} label="Order details" />
      <PageHeader
        title="Invoice"
        description={`Order ${order.number}`}
        actions={
          <Button onClick={() => window.print()} icon={<Printer className="size-4" aria-hidden="true" />}>
            Print invoice
          </Button>
        }
      />

      {order.status === 'cancelled' ? (
        <>
          <Notice tone="info">This order was cancelled before delivery, so no invoice was issued.</Notice>
          <ButtonLink href={`/order/${order.id}`} className="mt-5">
            Back to order
          </ButtonLink>
        </>
      ) : (
        <article id="fh-invoice" className="rounded-md border border-hairline bg-canvas p-5 text-ink md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
            <Logo size={28} />
            <div className="text-right">
              <p className="text-display-sm text-ink">Invoice</p>
              <p className="tabular mt-0.5 text-body-sm text-muted">{invoiceNumber}</p>
            </div>
          </div>

          <dl className="grid gap-5 border-b border-hairline py-5 sm:grid-cols-3">
            <div>
              <dt className="text-caption text-muted">Sold by</dt>
              <dd className="mt-1 text-body-sm text-ink">
                <span className="block font-semibold">{store?.name ?? 'FreshlyHub'}</span>
                {store?.address}
              </dd>
            </div>
            <div>
              <dt className="text-caption text-muted">Billed to</dt>
              <dd className="mt-1 text-body-sm text-ink">
                <span className="block font-semibold">{order.customerName || order.address.name}</span>
                {formatAddress(order.address)}
                <span className="tabular block">{formatPhone(order.customerPhone)}</span>
              </dd>
            </div>
            <div>
              <dt className="text-caption text-muted">Order</dt>
              <dd className="tabular mt-1 text-body-sm text-ink">
                <span className="block font-semibold">{order.number}</span>
                <span className="block">Placed {formatDateTime(order.placedAt)}</span>
                {order.deliveredAt ? <span className="block">Delivered {formatDate(order.deliveredAt)}</span> : null}
              </dd>
            </div>
          </dl>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-body-sm">
              <caption className="sr-only">Items on this invoice</caption>
              <thead>
                <tr className="border-b border-hairline text-left text-caption text-muted">
                  <th scope="col" className="py-3 pr-3 font-medium">
                    Item
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Pack
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Qty
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Price
                  </th>
                  <th scope="col" className="py-3 pl-3 text-right font-medium">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={`${item.productId}-${item.variantId}`} className="border-b border-hairline-soft">
                    <th scope="row" className="py-3 pr-3 text-left font-semibold text-ink">
                      {item.name}
                    </th>
                    <td className="px-3 py-3 text-body">{item.variantLabel}</td>
                    <td className="tabular px-3 py-3 text-right text-body">{item.qty}</td>
                    <td className="tabular px-3 py-3 text-right text-body">{formatPrice(item.price)}</td>
                    <td className="tabular py-3 pl-3 text-right text-ink">{formatPrice(item.price * item.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex justify-end">
            <table className="w-full max-w-xs text-body-sm">
              <caption className="sr-only">Invoice totals</caption>
              <tbody className="tabular">
                <TotalRow label="Item total" value={formatPrice(bill.itemTotal)} />
                {bill.couponDiscount > 0 ? <TotalRow label={order.couponCode ? `Coupon ${order.couponCode}` : 'Coupon discount'} value={`\u2212${formatPrice(bill.couponDiscount)}`} /> : null}
                <TotalRow label="Delivery fee" value={bill.deliveryFeeWaived ? 'Free' : formatPrice(bill.deliveryFee)} />
                <TotalRow label="Handling fee" value={formatPrice(bill.handlingFee)} />
                {bill.smallCartFee > 0 ? <TotalRow label="Small cart fee" value={formatPrice(bill.smallCartFee)} /> : null}
                {bill.tip > 0 ? <TotalRow label="Tip for delivery partner" value={formatPrice(bill.tip)} /> : null}
                {bill.walletUsed > 0 ? <TotalRow label="Paid from wallet" value={`\u2212${formatPrice(bill.walletUsed)}`} /> : null}
                <tr className="border-t border-hairline">
                  <th scope="row" className="pt-3 text-left text-title-md text-ink">
                    {pendingCash ? 'To pay at the door' : 'Total paid'}
                  </th>
                  <td className="pt-3 text-right text-title-md text-ink">{formatPrice(bill.total)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 border-t border-hairline pt-4 text-caption-sm text-muted">
            <p className="text-body-sm text-ink">
              Payment: {paymentLine(order)}
              {order.payment.reference ? <span className="tabular">, reference {order.payment.reference}</span> : null}
            </p>
            {order.refund && (order.refund.status === 'refunded' || order.refund.status === 'approved') ? <p className="mt-1 text-body-sm text-ink">Refund of {formatPrice(order.refund.amount)} issued to your FreshlyHub wallet.</p> : null}
            <p className="mt-3">Prices include applicable taxes. Weights of fresh produce, fish and meat are approximate.</p>
            <p className="mt-1">
              Questions about this invoice: {DEFAULT_SETTINGS.supportPhone} or {DEFAULT_SETTINGS.supportEmail}.
            </p>
          </div>
        </article>
      )}
    </>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <th scope="row" className="py-1 text-left font-normal text-body">
        {label}
      </th>
      <td className="py-1 text-right text-ink">{value}</td>
    </tr>
  );
}

export function InvoiceView({ id }: { id: string }) {
  return (
    <OrderScaffold id={id} narrow>
      {(order) => <Invoice order={order} />}
    </OrderScaffold>
  );
}
