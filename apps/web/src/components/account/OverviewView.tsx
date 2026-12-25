'use client';

import { formatDate, formatDateTime, formatPhone, formatPrice, isActiveOrder, pluralize, useAuthStore, useOrderStore, useWalletStore, useWishlistStore } from '@freshlyhub/core';
import { Avatar, ButtonLink, Card, EmptyState } from '@freshlyhub/ui-web';
import { CaretRight, Coins, Gift, Headset, Heart, MapPin, Package, Wallet, type Icon } from '@phosphor-icons/react';
import Link from 'next/link';
import { AccountMenu, SignOutButton } from './AccountShell';
import { ItemThumbs, OrderStatusBadge } from './order-parts';
import { DataGate, ListSkeleton, SectionTitle } from './shared';

function Tile({ href, icon: TileIcon, label, value, note }: { href: string; icon: Icon; label: string; value: string; note: string }) {
  return (
    <Link href={href} className="group flex flex-col rounded-md border border-hairline p-4 transition-colors hover:border-ink">
      <span className="flex items-center justify-between text-caption text-muted">
        <span className="flex items-center gap-1.5">
          <TileIcon className="size-4" aria-hidden="true" />
          {label}
        </span>
        <CaretRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
      <span className="tabular mt-2 text-display-md text-ink">{value}</span>
      <span className="mt-0.5 text-caption-sm text-muted">{note}</span>
    </Link>
  );
}

const QUICK_LINKS: { href: string; label: string; hint: string; icon: Icon }[] = [
  { href: '/account/addresses', label: 'Addresses', hint: 'Add or change where we deliver', icon: MapPin },
  { href: '/account/refer', label: 'Refer and earn', hint: 'Share your code with friends', icon: Gift },
  { href: '/account/support', label: 'Support', hint: 'Help requests and contact details', icon: Headset },
];

function Overview() {
  const user = useAuthStore((s) => s.user);
  const balance = useWalletStore((s) => s.balance);
  const points = useWalletStore((s) => s.points);
  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const orders = useOrderStore((s) => s.orders);
  const recent = orders.find((o) => isActiveOrder(o.status)) ?? orders[0];
  if (!user) return null;

  return (
    <div className="flex flex-col gap-8">
      <Card as="section" className="flex flex-wrap items-center gap-4 p-4 md:p-5">
        <Avatar name={user.name || 'FreshlyHub'} color={user.avatarColor} size={56} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-display-sm text-ink">{user.name || 'Add your name'}</p>
          <p className="tabular text-body-sm text-muted">{formatPhone(user.phone)}</p>
          <p className="truncate text-body-sm text-muted">{user.email ?? 'No email added'}</p>
          <p className="tabular mt-1 text-caption-sm text-muted">Customer since {formatDate(user.joinedAt)}</p>
        </div>
        <ButtonLink href="/account/profile" variant="secondary">
          Edit profile
        </ButtonLink>
      </Card>

      <section aria-label="Balances" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Tile href="/account/wallet" icon={Wallet} label="Wallet" value={formatPrice(balance)} note="Ready to spend at checkout" />
        <Tile href="/account/points" icon={Coins} label="Points" value={String(points)} note={points >= 200 ? 'Enough to convert to wallet money' : 'Convert from 200 points'} />
        <Tile href="/account/wishlist" icon={Heart} label="Wishlist" value={String(wishlistCount)} note={wishlistCount === 1 ? 'Saved product' : 'Saved products'} />
      </section>

      <section aria-labelledby="recent-order">
        <div className="mb-3 flex items-center justify-between gap-3">
          <SectionTitle id="recent-order">{recent && isActiveOrder(recent.status) ? 'Order on the way' : 'Most recent order'}</SectionTitle>
          {orders.length > 0 ? (
            <Link href="/orders" className="text-title-sm text-ink underline underline-offset-2">
              All orders
            </Link>
          ) : null}
        </div>
        {recent ? (
          <Card className="flex flex-wrap items-center gap-4 p-4">
            <ItemThumbs items={recent.items} max={3} />
            <div className="min-w-0 flex-1">
              <p className="tabular flex flex-wrap items-center gap-2 text-title-md text-ink">
                Order {recent.number}
                <OrderStatusBadge status={recent.status} />
              </p>
              <p className="tabular mt-0.5 text-caption-sm text-muted">
                {pluralize(recent.bill.itemCount, 'item')}, {formatPrice(recent.bill.total + recent.bill.walletUsed)}, placed {formatDateTime(recent.placedAt)}
              </p>
            </div>
            <ButtonLink href={isActiveOrder(recent.status) ? `/order/${recent.id}/track` : `/order/${recent.id}`} variant={isActiveOrder(recent.status) ? 'primary' : 'secondary'}>
              {isActiveOrder(recent.status) ? 'Track order' : 'View order'}
            </ButtonLink>
          </Card>
        ) : (
          <Card>
            <EmptyState icon={<Package />} title="No orders yet" body="Your first order will show here with live tracking." action={<ButtonLink href="/shop">Start shopping</ButtonLink>} />
          </Card>
        )}
      </section>

      <section aria-labelledby="quick-links" className="hidden lg:block">
        <SectionTitle id="quick-links" className="mb-3">
          Quick links
        </SectionTitle>
        <ul className="grid grid-cols-3 gap-3">
          {QUICK_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="flex h-full items-start gap-3 rounded-md border border-hairline p-4 transition-colors hover:border-ink">
                <link.icon className="mt-0.5 size-5 shrink-0 text-body" aria-hidden="true" />
                <span>
                  <span className="block text-title-sm text-ink">{link.label}</span>
                  <span className="mt-0.5 block text-caption-sm text-muted">{link.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="account-menu" className="lg:hidden">
        <SectionTitle id="account-menu" className="mb-3">
          Your account
        </SectionTitle>
        <AccountMenu />
        <SignOutButton className="mt-4" />
      </section>
    </div>
  );
}

export function OverviewView() {
  const name = useAuthStore((s) => s.user?.name);
  const first = name?.trim().split(/\s+/)[0];
  return (
    <>
      <header className="mb-6">
        <h1 className="text-display-lg text-ink md:text-display-xl">{first ? `Hello, ${first}` : 'Your account'}</h1>
      </header>
      <DataGate skeleton={<ListSkeleton rows={3} rowClassName="h-28" />}>
        <Overview />
      </DataGate>
    </>
  );
}
