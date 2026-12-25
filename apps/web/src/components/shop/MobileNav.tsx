'use client';

import { formatPrice, pluralize, useCartBill } from '@freshlyhub/core';
import { cn, useHydrated } from '@freshlyhub/ui-web';
import { CaretRight, House, Receipt, ShoppingCart, SquaresFour, User, type Icon } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const TABS: { href: string; label: string; icon: Icon; match: (path: string) => boolean }[] = [
  { href: '/shop', label: 'Home', icon: House, match: (p) => p === '/shop' },
  { href: '/categories', label: 'Categories', icon: SquaresFour, match: (p) => p === '/categories' || p.startsWith('/category/') },
  { href: '/orders', label: 'Orders', icon: Receipt, match: (p) => p === '/orders' || p.startsWith('/orders/') || p.startsWith('/order/') },
  { href: '/account', label: 'Account', icon: User, match: (p) => p === '/account' || p.startsWith('/account/') },
];

/** Pages where the floating cart bar would repeat what is already on screen. */
const NO_CART_BAR = ['/cart', '/checkout', '/login', '/order-placed'];

/** Phone-only bottom navigation, with the cart bar docked above it whenever the cart has items. */
export function MobileNav() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const bill = useCartBill();
  const hiddenHere = NO_CART_BAR.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const showCart = hydrated && bill.itemCount > 0 && !hiddenHere;
  // The bar rises in only as feedback to the first add on a page, never on page load or when coming back from the cart.
  const [armed, setArmed] = useState(false);
  if (hydrated && bill.itemCount === 0 && !armed) setArmed(true);
  else if (hydrated && bill.itemCount > 0 && hiddenHere && armed) setArmed(false);

  return (
    <>
      {/* Keeps the end of the page clear of the fixed bars. */}
      <div aria-hidden="true" className={cn('md:hidden', showCart ? 'h-[136px]' : 'h-16')} />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden">
        {showCart ? (
          <div className="px-3 pb-2">
            <Link
              href="/cart"
              aria-label={`View cart, ${pluralize(bill.itemCount, 'item')}, ${formatPrice(bill.itemTotal)}`}
              className={cn(
                'pointer-events-auto flex h-14 items-center gap-3 rounded-lg bg-primary px-4 text-on-primary shadow-float active:bg-primary-active',
                armed && 'animate-[fh-rise_220ms_cubic-bezier(0.2,0,0,1)] motion-reduce:animate-none',
              )}
            >
              <ShoppingCart className="size-5 shrink-0" weight="fill" aria-hidden="true" />
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="text-caption-sm font-semibold">{pluralize(bill.itemCount, 'item')}</span>
                <span className="tabular text-title-md">{formatPrice(bill.itemTotal)}</span>
              </span>
              <span className="flex items-center gap-1 text-title-sm">
                View cart
                <CaretRight className="size-4" weight="bold" aria-hidden="true" />
              </span>
            </Link>
          </div>
        ) : null}
        <nav aria-label="Main" className="pointer-events-auto border-t border-hairline-soft bg-canvas pb-[env(safe-area-inset-bottom)]">
          <ul className="grid h-16 grid-cols-4">
            {TABS.map(({ href, label, icon: Glyph, match }) => {
              const active = match(pathname);
              return (
                <li key={href}>
                  <Link href={href} aria-current={active ? 'page' : undefined} className={cn('flex h-full flex-col items-center justify-center gap-1 text-badge', active ? 'text-primary' : 'text-muted')}>
                    <Glyph className="size-6" weight={active ? 'fill' : 'regular'} aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
