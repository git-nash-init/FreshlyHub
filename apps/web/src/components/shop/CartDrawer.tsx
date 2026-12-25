'use client';

import { formatPrice, pluralize, useCartBill, useCartStore, useDeliveryContext } from '@freshlyhub/core';
import { Button, ButtonLink, Dialog, EmptyState, Notice } from '@freshlyhub/ui-web';
import { Basket } from '@phosphor-icons/react';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import { BillSummary, CartLines, CouponBox, FreeDeliveryProgress, MissedSuggestions, useCheckoutBlocker } from './cart';

/** The cart as a right-hand drawer. `/cart` shows the same contents as a full page with the extra delivery options. */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bill = useCartBill();
  const couponCode = useCartStore((s) => s.couponCode);
  const { etaMin, serviceable } = useDeliveryContext();
  const blocker = useCheckoutBlocker();
  const empty = bill.itemCount === 0;

  // Any link inside the drawer leads to another page, so following one closes the drawer.
  const closeOnLink = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest('a[href]')) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant="drawer"
      title="Your cart"
      description={empty ? undefined : `${pluralize(bill.itemCount, 'item')}${serviceable ? `, delivery in ${etaMin} min` : ''}`}
      footer={
        empty ? undefined : (
          <div onClick={closeOnLink}>
            {blocker ? (
              <Notice tone="warning" className="mb-3">
                {blocker}
              </Notice>
            ) : null}
            <div className="flex items-center gap-4">
              <div className="shrink-0">
                <p className="text-caption-sm text-muted">To pay</p>
                <p className="tabular text-display-sm text-ink">{formatPrice(bill.total)}</p>
              </div>
              {blocker ? (
                <Button size="lg" className="flex-1" disabled>
                  Proceed to checkout
                </Button>
              ) : (
                <ButtonLink href="/checkout" size="lg" className="flex-1">
                  Proceed to checkout
                </ButtonLink>
              )}
            </div>
          </div>
        )
      }
    >
      <div onClick={closeOnLink}>
        {empty ? (
          <EmptyState
            icon={<Basket aria-hidden="true" />}
            title="Your cart is empty"
            body="Add vegetables, fish, dairy or anything else you need today."
            action={<ButtonLink href="/shop">Start shopping</ButtonLink>}
          />
        ) : (
          <div className="flex flex-col gap-5">
            <FreeDeliveryProgress bill={bill} />
            <CartLines />
            <MissedSuggestions />
            <CouponBox />
            <div>
              <h3 className="mb-1 text-title-md text-ink">Bill summary</h3>
              <BillSummary bill={bill} couponCode={couponCode} />
            </div>
            <Link href="/cart" className="inline-flex min-h-9 items-center text-caption text-primary underline-offset-2 hover:underline">
              Add delivery instructions, a tip or a note
            </Link>
          </div>
        )}
      </div>
    </Dialog>
  );
}
