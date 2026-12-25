'use client';

import {
  COUPONS, DEFAULT_SETTINGS, checkCoupon, formatPrice, getProduct, getVariant, productsByTag, useCartBill, useCartStore, useOrderStore,
  type Bill, type CartLine, type Product,
} from '@freshlyhub/core';
import { AddButton, Badge, Button, IconButton, Input, KeyValue, Photo, ProgressBar, cn } from '@freshlyhub/ui-web';
import { Moped, SealPercent, Trash, WarningCircle } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ProductRail } from './Rail';
import { useProductOptions } from './ShopProvider';

// ---------- Rules ----------

/** Lines that cannot be delivered: the pack is out of stock or no longer sold. */
export function unavailableLines(lines: CartLine[]): CartLine[] {
  return lines.filter((l) => !getProduct(l.productId) || !getVariant(l.productId, l.variantId)?.inStock);
}

/** The reason checkout is blocked, in words the shopper can act on. Undefined when the cart can be checked out. */
export function useCheckoutBlocker(): string | undefined {
  const lines = useCartStore((s) => s.lines);
  const bill = useCartBill();
  if (lines.length === 0) return 'Your cart is empty.';
  if (unavailableLines(lines).length > 0) return 'Remove the items that are out of stock to continue.';
  if (bill.itemTotal < DEFAULT_SETTINGS.minOrderValue) {
    return `Add ${formatPrice(DEFAULT_SETTINGS.minOrderValue - bill.itemTotal)} more to reach the ${formatPrice(DEFAULT_SETTINGS.minOrderValue)} minimum order.`;
  }
  return undefined;
}

// ---------- Line items ----------

export function CartLines({ className }: { className?: string }) {
  const lines = useCartStore((s) => s.lines);
  const remove = useCartStore((s) => s.remove);
  const { onNotify } = useProductOptions();

  return (
    <ul className={cn('flex flex-col divide-y divide-hairline-soft', className)} aria-label="Items in your cart">
      {lines.map((line) => {
        const product = getProduct(line.productId);
        const variant = getVariant(line.productId, line.variantId);
        const key = `${line.productId}:${line.variantId}`;
        if (!product || !variant) {
          return (
            <li key={key} className="flex items-center gap-3 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-title-sm text-ink">This item is no longer sold</p>
                <p className="text-caption-sm text-muted">Remove it to continue.</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => remove(line.productId, line.variantId)}>
                Remove
              </Button>
            </li>
          );
        }
        const soldOut = !variant.inStock;
        return (
          <li key={key} className="flex items-start gap-3 py-3.5">
            <Link href={`/product/${product.id}`} className="shrink-0 rounded-sm" tabIndex={-1} aria-hidden="true">
              <Photo imageKey={product.image} alt="" categoryId={product.categoryId} dimmed={soldOut} className="size-16 rounded-sm" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${product.id}`} className="line-clamp-2 text-title-sm text-ink hover:underline">
                {product.name}
              </Link>
              <p className="mt-0.5 text-caption-sm text-muted">{variant.label}</p>
              <p className="tabular mt-1 flex flex-wrap items-baseline gap-x-1.5 text-title-sm text-ink">
                {formatPrice(variant.price * line.qty)}
                {variant.mrp > variant.price ? (
                  <span className="text-caption-sm font-normal text-muted line-through">
                    <span className="sr-only">MRP </span>
                    {formatPrice(variant.mrp * line.qty)}
                  </span>
                ) : null}
              </p>
              {soldOut ? (
                <Badge tone="error" className="mt-1.5">
                  <WarningCircle className="size-3" weight="fill" aria-hidden="true" />
                  Out of stock
                </Badge>
              ) : line.qty >= product.maxQty ? (
                <p className="mt-1 text-caption-sm text-muted">Limit of {product.maxQty} per order</p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              {soldOut ? (
                <Button variant="secondary" size="sm" onClick={() => remove(line.productId, line.variantId)}>
                  Remove
                </Button>
              ) : (
                <>
                  <AddButton product={product} variant={variant} size="sm" onNotify={onNotify} />
                  <IconButton label={`Remove ${product.name} from cart`} size="sm" className="max-md:size-11" onClick={() => remove(line.productId, line.variantId)}>
                    <Trash className="size-4 text-muted" />
                  </IconButton>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ---------- Free delivery ----------

export function FreeDeliveryProgress({ bill, className }: { bill: Bill; className?: string }) {
  const unlocked = bill.deliveryFeeWaived;
  return (
    <div className={cn('rounded-md bg-surface-soft p-3.5', className)}>
      <p className="flex items-center gap-2 text-caption text-ink">
        <Moped className="size-4 shrink-0 text-primary" weight="fill" aria-hidden="true" />
        {unlocked ? 'You have free delivery on this order.' : `Add ${formatPrice(bill.freeDeliveryGap)} more for free delivery.`}
      </p>
      <ProgressBar className="mt-2.5" value={unlocked ? 1 : bill.itemTotal / DEFAULT_SETTINGS.freeDeliveryAbove} label="Progress towards free delivery" />
    </div>
  );
}

// ---------- Suggestions ----------

function pickSuggestions(lines: CartLine[]): Product[] {
  const inCart = new Set(lines.map((l) => l.productId));
  return productsByTag('bestseller')
    .filter((p) => !inCart.has(p.id) && p.variants.some((v) => v.inStock))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 8);
}

/** Bestsellers that are not in the cart yet. The list is fixed when it first shows, so adding one does not make it jump away. */
export function MissedSuggestions({ className }: { className?: string }) {
  const [products] = useState(() => pickSuggestions(useCartStore.getState().lines));
  if (products.length === 0) return null;
  return <ProductRail className={className} title="You might have missed" products={products} itemClassName="w-[132px]" />;
}

// ---------- Coupon ----------

export function CouponBox({ className }: { className?: string }) {
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const orderCount = useOrderStore((s) => s.orders.length);
  const bill = useCartBill();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();

  const coupon = COUPONS.find((c) => c.code === couponCode);

  if (coupon) {
    const check = checkCoupon(coupon, bill.itemTotal, { isFirstOrder: orderCount === 0 });
    return (
      <div className={cn('flex items-start gap-3 rounded-md border border-dashed border-border-strong p-3.5', className)} role="status">
        {check.ok ? <SealPercent className="mt-0.5 size-5 shrink-0 text-primary" weight="fill" aria-hidden="true" /> : <WarningCircle className="mt-0.5 size-5 shrink-0 text-warning" weight="fill" aria-hidden="true" />}
        <div className="min-w-0 flex-1">
          <p className="text-title-sm text-ink">{check.ok ? `${coupon.code} applied` : `${coupon.code} is not active yet`}</p>
          <p className="mt-0.5 text-caption-sm text-muted">
            {check.ok ? (check.freeDelivery ? 'The delivery fee is waived on this order.' : `You save ${formatPrice(check.discount)} on this order.`) : check.reason}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={removeCoupon} aria-label={`Remove coupon ${coupon.code}`}>
          Remove
        </Button>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return setError('Enter a coupon code.');
    const result = applyCoupon(code);
    if (!result.ok) return setError(result.reason);
    setError(undefined);
    setCode('');
  };

  return (
    <form onSubmit={submit} noValidate className={className}>
      <div className="flex items-start gap-2">
        <Input
          label="Coupon code"
          className="min-w-0 flex-1"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase().replace(/\s/g, ''));
            if (error) setError(undefined);
          }}
          error={error}
          maxLength={16}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="For example FREEDEL"
        />
        <Button type="submit" variant="secondary" className="mt-[23px] h-12!">
          Apply
        </Button>
      </div>
      <Link href="/offers" className="mt-2 inline-flex min-h-9 items-center text-caption text-primary underline-offset-2 hover:underline">
        See all offers
      </Link>
    </form>
  );
}

// ---------- Bill ----------

export function BillSummary({ bill, couponCode, totalLabel = 'To pay', className }: { bill: Bill; couponCode?: string; totalLabel?: string; className?: string }) {
  const struck = (amount: number) => (
    <span className="mr-1.5 text-muted line-through">
      <span className="sr-only">was </span>
      {formatPrice(amount)}
    </span>
  );
  return (
    <div className={className}>
      <KeyValue
        label="Item total"
        value={
          <>
            {bill.productSavings > 0 ? struck(bill.mrpTotal) : null}
            {formatPrice(bill.itemTotal)}
          </>
        }
      />
      {bill.couponDiscount > 0 ? <KeyValue label={couponCode ? `Coupon ${couponCode}` : 'Coupon discount'} value={`\u2212${formatPrice(bill.couponDiscount)}`} tone="success" /> : null}
      <KeyValue
        label="Delivery fee"
        tone={bill.deliveryFeeWaived ? 'success' : undefined}
        value={
          bill.deliveryFeeWaived ? (
            <>
              {struck(DEFAULT_SETTINGS.deliveryFee)}
              Free
            </>
          ) : (
            formatPrice(bill.deliveryFee)
          )
        }
      />
      <KeyValue label="Handling fee" value={formatPrice(bill.handlingFee)} />
      {bill.smallCartFee > 0 ? <KeyValue label={`Small cart fee, for orders under ${formatPrice(DEFAULT_SETTINGS.smallCartBelow)}`} value={formatPrice(bill.smallCartFee)} /> : null}
      {bill.tip > 0 ? <KeyValue label="Tip for your delivery partner" value={formatPrice(bill.tip)} /> : null}
      {bill.walletUsed > 0 ? <KeyValue label="Wallet balance used" value={`\u2212${formatPrice(bill.walletUsed)}`} tone="success" /> : null}
      <div className="mt-2 border-t border-hairline pt-2">
        <KeyValue bold label={totalLabel} value={formatPrice(bill.total)} />
      </div>
      {bill.totalSavings > 0 ? (
        <p className="mt-2 rounded-sm bg-primary-tint px-3 py-2 text-caption text-primary">You save {formatPrice(bill.totalSavings)} on this order.</p>
      ) : null}
    </div>
  );
}
