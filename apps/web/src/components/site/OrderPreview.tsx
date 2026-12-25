'use client';

import { DEFAULT_SETTINGS, PRODUCTS, formatPrice, getProduct, getVariant, useCartBill, useCartStore } from '@freshlyhub/core';
import { ButtonLink, KeyValue, ProductCard, ProgressBar, Skeleton, useHydrated } from '@freshlyhub/ui-web';
import { cx } from './ui';

const s = DEFAULT_SETTINGS;

/**
 * Real product cards beside the real bill. Anything added here is in the
 * visitor's cart when they move on to the shop.
 */
export function OrderPreview({ productIds }: { productIds: string[] }) {
  const products = productIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p) => p !== undefined);
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
        {products.map((product, i) => (
          <li key={product.id} className={cx(i >= 6 && 'max-xl:hidden')}>
            <ProductCard product={product} className="h-full" />
          </li>
        ))}
      </ul>
      <BillPanel />
    </div>
  );
}

function BillPanel() {
  const hydrated = useHydrated();
  const lines = useCartStore((state) => state.lines);
  const bill = useCartBill();
  const empty = bill.itemCount === 0;
  const shown = lines.slice(0, 4);

  return (
    <aside aria-labelledby="bill-title" className="self-start rounded-lg border border-hairline bg-surface-card p-5 lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="bill-title" className="text-display-sm text-ink">
          Your bill
        </h3>
        {hydrated && !empty ? <span className="tabular text-caption text-muted">{bill.itemCount === 1 ? '1 item' : `${bill.itemCount} items`}</span> : null}
      </div>

      {!hydrated ? (
        <div className="mt-4 space-y-3" aria-hidden="true">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-11 w-full" />
        </div>
      ) : empty ? (
        <p className="mt-2 text-body-sm text-body">Nothing in your cart yet. Press ADD on any item and the bill appears here, fees included.</p>
      ) : (
        <>
          <ul className="mt-3 border-b border-hairline-soft pb-3">
            {shown.map((line) => {
              const product = getProduct(line.productId);
              const variant = getVariant(line.productId, line.variantId);
              if (!product || !variant) return null;
              return (
                <li key={`${line.productId}-${line.variantId}`} className="flex items-baseline justify-between gap-3 py-1.5 text-body-sm">
                  <span className="min-w-0 text-ink">
                    <span className="tabular text-muted">{line.qty} x </span>
                    {product.name}
                    <span className="text-muted">, {variant.label}</span>
                  </span>
                  <span className="tabular shrink-0 text-ink">{formatPrice(variant.price * line.qty)}</span>
                </li>
              );
            })}
            {lines.length > shown.length ? <li className="py-1.5 text-caption text-muted">and {lines.length - shown.length} more in your cart</li> : null}
          </ul>

          <div className="mt-3">
            <KeyValue label="Item total" value={formatPrice(bill.itemTotal)} />
            {bill.couponDiscount > 0 ? <KeyValue label="Coupon" value={`- ${formatPrice(bill.couponDiscount)}`} tone="success" /> : null}
            <KeyValue label="Delivery fee" value={bill.deliveryFee === 0 ? 'Free' : formatPrice(bill.deliveryFee)} tone={bill.deliveryFee === 0 ? 'success' : undefined} />
            <KeyValue label="Handling fee" value={formatPrice(bill.handlingFee)} />
            {bill.smallCartFee > 0 ? <KeyValue label={`Small cart fee (under ${formatPrice(s.smallCartBelow)})`} value={formatPrice(bill.smallCartFee)} /> : null}
            {bill.tip > 0 ? <KeyValue label="Rider tip" value={formatPrice(bill.tip)} /> : null}
            {bill.walletUsed > 0 ? <KeyValue label="Paid from wallet" value={`- ${formatPrice(bill.walletUsed)}`} tone="success" /> : null}
            <KeyValue label="To pay" value={formatPrice(bill.total)} bold className="mt-1 border-t border-hairline pt-3" />
          </div>

          {bill.productSavings > 0 ? <p className="mt-2 text-caption text-primary">You save {formatPrice(bill.productSavings)} on MRP with this order.</p> : null}
        </>
      )}

      {hydrated ? (
        <div className="mt-4">
          <ProgressBar value={empty ? 0 : Math.min(1, bill.itemTotal / s.freeDeliveryAbove)} label="Progress to free delivery" />
          <p className="mt-2 text-caption text-body">
            {empty
              ? `Delivery is free above ${formatPrice(s.freeDeliveryAbove)}. Below that it is ${formatPrice(s.deliveryFee)}.`
              : bill.freeDeliveryGap > 0
                ? `Add ${formatPrice(bill.freeDeliveryGap)} more and delivery is free.`
                : bill.deliveryFeeWaived
                  ? `Delivery is free on this order. You save ${formatPrice(s.deliveryFee)}.`
                  : `Delivery is free above ${formatPrice(s.freeDeliveryAbove)}.`}
          </p>
        </div>
      ) : null}

      {hydrated && !empty ? (
        <ButtonLink href="/cart" size="lg" block className="mt-5">
          View cart
        </ButtonLink>
      ) : null}
    </aside>
  );
}
