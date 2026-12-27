'use client';

import {
  CATEGORIES, formatPhone, formatPrice, pluralize, useAuthStore, useCartBill, useDeliveryContext, type User,
} from '@freshlyhub/core';
import { Avatar, ButtonLink, Logo, Skeleton, ThemeToggle, cn, useHydrated, useToast } from '@freshlyhub/ui-web';
import {
  CaretDown, CaretRight, Heart, Lightning, MapPin, Receipt, ShoppingCart, SignOut, UserCircle, Wallet, type Icon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useDismiss } from '@/hooks/useDismiss';
import { SearchBox, SearchBoxFallback } from './SearchBox';
import { useShop } from './ShopProvider';
import { CONTAINER, CategoryIcon } from './ui';

/** Where sign-in returns to. The login page itself never becomes the return target. */
export function loginHref(pathname: string): string {
  return pathname === '/login' || pathname === '/' ? '/login' : `/login?next=${encodeURIComponent(pathname)}`;
}

export function ShopHeader() {
  return (
    <>
      {/* On phones the first row (ETA and account) scrolls away and the search row stays. */}
      <header className="sticky -top-14 z-40 border-b border-hairline bg-canvas md:top-0">
        <div className={cn(CONTAINER, 'flex h-14 items-center gap-3 md:h-[72px] md:gap-5 lg:gap-7')}>
          <Link href="/shop" className="hidden shrink-0 rounded-sm md:block">
            <Logo size={30} />
          </Link>
          <DeliveryBlock />
          <div className="hidden min-w-0 flex-1 md:block">
            <Suspense fallback={<SearchBoxFallback />}>
              <SearchBox id="shop-search" />
            </Suspense>
          </div>
          <ThemeToggle className="-mx-1.5 md:-mx-2" />
          <AccountMenu />
          <CartButton />
        </div>
        <div className={cn(CONTAINER, 'pb-2.5 md:hidden')}>
          <Suspense fallback={<SearchBoxFallback />}>
            <SearchBox id="shop-search-mobile" />
          </Suspense>
        </div>
      </header>
      <CategoryStrip />
    </>
  );
}

// ---------- Delivery block ----------

function DeliveryBlock() {
  const hydrated = useHydrated();
  const { etaMin, areaName, address, serviceable, hasLocation, store } = useDeliveryContext();
  const { openLocation } = useShop();

  if (!hydrated) {
    return (
      <div className="min-w-0 flex-1 md:w-[208px] md:flex-none" aria-hidden="true">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="mt-1.5 h-3.5 w-28" />
      </div>
    );
  }

  const place = address ? (address.label === 'home' ? 'Home' : address.label === 'work' ? 'Work' : address.area) : areaName;
  const headline = !hasLocation ? 'Set your location' : !serviceable ? 'Outside our delivery area' : !store.isOpen ? `Opens at ${store.opensAt}` : `Delivery in ${etaMin} min`;
  const detail = place ? `${place}, ${address ? address.line1 : 'Guwahati'}` : 'Choose where to deliver';
  const live = hasLocation && serviceable && store.isOpen;

  return (
    <button type="button" onClick={openLocation} aria-haspopup="dialog" className="min-w-0 flex-1 rounded-sm py-1 text-left md:w-[208px] md:flex-none">
      <span className="flex items-center gap-1 text-title-md text-ink md:text-display-sm">
        <Lightning className={cn('size-4 shrink-0', live ? 'text-primary' : 'text-muted')} weight="fill" aria-hidden="true" />
        <span className="tabular truncate">{headline}</span>
      </span>
      <span className="mt-0.5 flex items-center gap-1 text-caption text-muted">
        <span className="truncate">{detail}</span>
        <CaretDown className="size-3 shrink-0" weight="bold" aria-hidden="true" />
        <span className="sr-only">Change delivery location</span>
      </span>
    </button>
  );
}

// ---------- Account ----------

const ACCOUNT_LINKS: { href: string; label: string; icon: Icon }[] = [
  { href: '/account', label: 'Your account', icon: UserCircle },
  { href: '/orders', label: 'Orders', icon: Receipt },
  { href: '/account/wallet', label: 'Wallet', icon: Wallet },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
];

function AccountMenu() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const pathname = usePathname();

  if (!hydrated) return <Skeleton className="size-10 shrink-0 rounded-full" />;
  if (!user) {
    return (
      <ButtonLink href={loginHref(pathname)} variant="secondary" className="shrink-0">
        Sign in
      </ButtonLink>
    );
  }
  return <AccountDropdown user={user} />;
}

function AccountDropdown({ user }: { user: User }) {
  const logout = useAuthStore((s) => s.logout);
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, wrap);

  const name = user.name || 'Your account';
  const items = () => Array.from(wrap.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  // Opening the menu moves focus to its first item, as a menu button should.
  useEffect(() => {
    if (open) wrap.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(index + 1) % list.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[index <= 0 ? list.length - 1 : index - 1]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      list[list.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      trigger.current?.focus();
    }
  };

  const itemClass = 'flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-body-sm text-ink hover:bg-surface-soft focus-visible:bg-surface-soft';

  return (
    <div
      ref={wrap}
      className="relative shrink-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Account menu, signed in as ${name}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-surface-soft lg:pr-2.5"
      >
        <Avatar name={user.name || 'You'} color={user.avatarColor} size={40} />
        <span className="hidden max-w-[110px] truncate text-title-sm text-ink lg:block">{name.split(' ')[0]}</span>
        <CaretDown className="hidden size-3.5 text-muted lg:block" weight="bold" aria-hidden="true" />
      </button>
      {open ? (
        <div id={menuId} role="menu" aria-label="Account" onKeyDown={onMenuKeyDown} className="absolute right-0 top-full z-50 mt-2 w-64 rounded-md border border-hairline bg-canvas p-1.5 shadow-float">
          <div className="mb-1 border-b border-hairline-soft px-3 pb-2.5 pt-2">
            <p className="truncate text-title-sm text-ink">{name}</p>
            <p className="tabular text-caption-sm text-muted">{formatPhone(user.phone)}</p>
          </div>
          {ACCOUNT_LINKS.map(({ href, label, icon: Glyph }) => (
            <Link key={href} href={href} role="menuitem" onClick={close} className={itemClass}>
              <Glyph className="size-5 text-body" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            className={cn(itemClass, 'mt-1 border-t border-hairline-soft')}
            onClick={() => {
              close();
              logout();
              toast('You are signed out. Your cart was cleared.');
            }}
          >
            <SignOut className="size-5 text-body" aria-hidden="true" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

// ---------- Cart button (desktop) ----------

function CartButton() {
  const hydrated = useHydrated();
  const bill = useCartBill();
  const pathname = usePathname();
  const { openCart } = useShop();
  const filled = hydrated && bill.itemCount > 0;
  const label = !hydrated ? 'Cart' : filled ? `Cart, ${pluralize(bill.itemCount, 'item')}, ${formatPrice(bill.itemTotal)}` : 'Cart, empty';
  const className = cn(
    'hidden h-12 min-w-[124px] shrink-0 items-center justify-center gap-2.5 rounded-md px-4 text-title-sm transition-colors md:inline-flex',
    filled ? 'bg-primary text-on-primary hover:bg-primary-active' : 'border border-hairline bg-canvas text-ink hover:border-ink',
  );
  const content = (
    <>
      <ShoppingCart className="size-5 shrink-0" weight={filled ? 'fill' : 'regular'} aria-hidden="true" />
      {filled ? (
        <span className="flex flex-col items-start leading-tight" aria-hidden="true">
          <span className="text-caption-sm font-semibold">{pluralize(bill.itemCount, 'item')}</span>
          <span className="tabular">{formatPrice(bill.itemTotal)}</span>
        </span>
      ) : (
        <span aria-hidden="true">Cart</span>
      )}
    </>
  );

  // On the cart and checkout pages the drawer would sit on top of the same content, so the button is a plain link.
  if (pathname === '/cart' || pathname === '/checkout') {
    return (
      <Link href="/cart" className={className} aria-label={label} aria-current={pathname === '/cart' ? 'page' : undefined}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={className} aria-label={label} aria-haspopup="dialog" onClick={openCart}>
      {content}
    </button>
  );
}

// ---------- Category strip with the subcategory panel ----------

function CategoryStrip() {
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const nav = useRef<HTMLElement>(null);
  const panelId = useId();
  const activeId = pathname.startsWith('/category/') ? decodeURIComponent(pathname.split('/')[2] ?? '') : null;
  const openCategory = CATEGORIES.find((c) => c.id === openId);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const schedule = (id: string | null, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenId(id), delay);
  };
  const setNow = (id: string | null) => {
    window.clearTimeout(timer.current);
    setOpenId(id);
  };

  return (
    <nav
      ref={nav}
      aria-label="Categories"
      className="relative z-30 hidden border-b border-hairline bg-canvas md:block"
      onMouseLeave={() => schedule(null, 160)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setNow(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && openId) {
          const id = openId;
          setNow(null);
          nav.current?.querySelector<HTMLElement>(`[data-category="${id}"]`)?.focus();
        }
      }}
    >
      <div className={CONTAINER}>
        <ul className="no-scrollbar flex gap-1 overflow-x-auto">
          {CATEGORIES.map((c) => {
            const current = activeId === c.id;
            return (
              <li key={c.id} className="flex-1">
                <Link
                  href={`/category/${c.id}`}
                  data-category={c.id}
                  aria-label={c.name}
                  aria-current={current ? 'page' : undefined}
                  aria-expanded={openId === c.id}
                  aria-controls={openId === c.id ? panelId : undefined}
                  onMouseEnter={() => schedule(c.id, 90)}
                  onFocus={() => setNow(c.id)}
                  onClick={() => setNow(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      nav.current?.querySelector<HTMLElement>('[data-panel] a')?.focus();
                    }
                  }}
                  className={cn(
                    'flex h-[60px] min-w-[76px] flex-col items-center justify-center gap-1 whitespace-nowrap border-b-2 px-3 text-caption transition-colors',
                    current ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink',
                  )}
                >
                  <CategoryIcon name={c.icon} className="size-5" weight={current ? 'fill' : 'regular'} />
                  {c.shortName}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {openCategory ? (
        <div id={panelId} data-panel className="absolute inset-x-0 top-full border-b border-hairline bg-canvas shadow-float" onMouseEnter={() => window.clearTimeout(timer.current)}>
          <div className={cn(CONTAINER, 'grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-10 py-6')}>
            <div>
              <p className="text-display-sm text-ink">{openCategory.name}</p>
              <p className="mt-1 text-body-sm text-muted">{openCategory.blurb}</p>
              <Link href={`/category/${openCategory.id}`} onClick={() => setNow(null)} className="mt-3 inline-flex min-h-9 items-center gap-1 text-title-sm text-primary underline-offset-2 hover:underline">
                See everything in {openCategory.name}
                <CaretRight className="size-3.5" weight="bold" aria-hidden="true" />
              </Link>
            </div>
            <ul className="grid grid-cols-2 content-start gap-x-6 gap-y-1 lg:grid-cols-3" aria-label={`${openCategory.name} subcategories`}>
              {openCategory.subcategories.map((s) => (
                <li key={s.id}>
                  <Link href={`/category/${openCategory.id}?sub=${s.id}`} onClick={() => setNow(null)} className="flex min-h-10 items-center rounded-sm px-2 text-body-sm text-ink hover:bg-surface-soft">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
