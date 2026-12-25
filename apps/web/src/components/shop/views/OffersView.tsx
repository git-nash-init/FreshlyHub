'use client';

import { api, formatDate, formatPrice, useCartStore, useQuery, type Coupon } from '@freshlyhub/core';
import { Button, ButtonLink, EmptyState, Skeleton, cn, useHydrated, useToast } from '@freshlyhub/ui-web';
import { CheckCircle, Copy, SealPercent, Ticket } from '@phosphor-icons/react';
import { useState } from 'react';
import { CONTAINER, PageHeading, QueryError } from '../ui';

export function OffersView() {
  const coupons = useQuery(() => api.coupons(), []);
  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="Offers and coupons" intro="Copy a code, or apply it to your cart from here. One coupon works per order." crumbs={[{ label: 'Home', href: '/shop' }, { label: 'Offers' }]} />
      {coupons.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[188px] rounded-md" />
          ))}
        </div>
      ) : coupons.status === 'error' ? (
        <QueryError error={coupons.error} onRetry={coupons.refetch} />
      ) : (coupons.data ?? []).length === 0 ? (
        <EmptyState icon={<Ticket aria-hidden="true" />} title="No offers right now" body="New coupons arrive most weeks. Deals on individual products are always on." action={<ButtonLink href="/deals">See deals</ButtonLink>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {(coupons.data ?? []).map((coupon) => (
            <CouponTicket key={coupon.code} coupon={coupon} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CouponTicket({ coupon }: { coupon: Coupon }) {
  const toast = useToast();
  const hydrated = useHydrated();
  const applied = useCartStore((s) => s.couponCode === coupon.code);
  const cartEmpty = useCartStore((s) => s.lines.length === 0);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const [problem, setProblem] = useState<string>();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      toast(`${coupon.code} copied. Paste it in your cart.`, { tone: 'success' });
    } catch {
      toast(`We could not copy the code. Type ${coupon.code} in your cart instead.`, { tone: 'error' });
    }
  };

  const apply = () => {
    if (cartEmpty) {
      setProblem('Your cart is empty. Add items first, then apply this coupon.');
      return;
    }
    const result = applyCoupon(coupon.code);
    if (!result.ok) {
      setProblem(result.reason);
      return;
    }
    setProblem(undefined);
    toast(result.freeDelivery ? `${coupon.code} applied. Delivery is free on this order.` : `${coupon.code} applied. You save ${formatPrice(result.discount)}.`, { tone: 'success' });
  };

  return (
    <li className="flex flex-col rounded-md border border-hairline">
      <div className="flex items-start gap-3 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-deal text-deal-ink">
          <SealPercent className="size-5" weight="fill" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-title-md text-ink">{coupon.title}</h2>
          <p className="mt-0.5 text-body-sm text-muted">{coupon.description}</p>
          <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-caption-sm text-muted">
            <span>Valid until {formatDate(`${coupon.expiresAt}T12:00:00`)}</span>
            {coupon.firstOrderOnly ? <span>First order only</span> : null}
          </p>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dashed border-border-strong p-4">
        <span className="tabular mr-auto rounded-sm border border-dashed border-border-strong bg-surface-soft px-3 py-2 text-title-sm tracking-wider text-ink">
          <span className="sr-only">Code </span>
          {coupon.code}
        </span>
        <Button variant="ghost" size="md" icon={<Copy className="size-4" aria-hidden="true" />} onClick={copy} aria-label={`Copy code ${coupon.code}`}>
          Copy code
        </Button>
        {!hydrated ? (
          <Skeleton className="h-11 w-[132px]" />
        ) : applied ? (
          <Button
            variant="secondary"
            onClick={() => {
              removeCoupon();
              toast(`${coupon.code} removed from your cart.`);
            }}
            aria-label={`Remove ${coupon.code} from your cart`}
          >
            Remove
          </Button>
        ) : (
          <Button onClick={apply} aria-label={`Apply to cart: ${coupon.code}`}>
            Apply to cart
          </Button>
        )}
      </div>
      {hydrated && applied ? (
        <p className="flex items-center gap-1.5 px-4 pb-4 text-caption text-primary" role="status">
          <CheckCircle className="size-4" weight="fill" aria-hidden="true" />
          Applied to your cart
        </p>
      ) : problem ? (
        <p className="px-4 pb-4 text-caption text-error" role="alert">
          {problem}
        </p>
      ) : null}
    </li>
  );
}
