'use client';

import {
  COUPONS, ORDER_STATUS_LABEL, api, formatPrice, getProduct, pluralize, useActiveOrder, useAuthStore, useBuyAgainIds, useCountdown, useQuery,
  type Banner, type Order,
} from '@freshlyhub/core';
import { ButtonLink, IconButton, Notice, Photo, Skeleton, cn, useHydrated } from '@freshlyhub/ui-web';
import { CaretLeft, CaretRight, Leaf, Moped, Package, Pause, Play, SealPercent, Timer } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ProductRail, Rail } from '../Rail';
import { CONTAINER, CategoryTile, QueryError, SectionTitle, SeeAllLink, StoreCard, StoreCardSkeleton } from '../ui';

export function HomeView() {
  const feed = useQuery(() => api.home(), []);
  const hydrated = useHydrated();
  const signedIn = useAuthStore((s) => !!s.user);
  const activeOrder = useActiveOrder();
  const buyAgainIds = useBuyAgainIds();
  const buyAgain = useMemo(() => buyAgainIds.flatMap((id) => getProduct(id) ?? []), [buyAgainIds]);
  const data = feed.data;

  if (feed.status === 'error') {
    return (
      <div className={cn(CONTAINER, 'py-10')}>
        <h1 className="sr-only">FreshlyHub shop</h1>
        <QueryError error={feed.error} onRetry={feed.refetch} />
      </div>
    );
  }

  return (
    <div className={cn(CONTAINER, 'flex flex-col gap-10 py-5 md:gap-14 md:py-8')}>
      <h1 className="sr-only">FreshlyHub shop: groceries delivered in minutes</h1>

      {feed.error && data ? (
        <Notice
          tone="warning"
          action={
            <button type="button" className="shrink-0 font-semibold underline underline-offset-2" onClick={feed.refetch}>
              Try again
            </button>
          }
        >
          We could not refresh the shop, so prices and stock may be a little out of date.
        </Notice>
      ) : null}

      <div className="flex flex-col gap-4">
        {hydrated && activeOrder ? <ActiveOrderStrip order={activeOrder} /> : null}
        <BannerCarousel banners={data?.banners} />
      </div>

      <section aria-labelledby="home-categories">
        <SectionTitle id="home-categories" title="Shop by category" action={<SeeAllLink href="/categories" label="See all categories" />} />
        {data ? (
          <ul className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-5 lg:grid-cols-10">
            {data.categories.map((category) => (
              <li key={category.id}>
                <CategoryTile category={category} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-5 lg:grid-cols-10" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i}>
                <Skeleton className="aspect-square w-full rounded-md" />
                <Skeleton className="mx-auto mt-2 h-3.5 w-3/4" />
              </div>
            ))}
          </div>
        )}
      </section>

      {hydrated && signedIn && buyAgain.length > 0 ? <ProductRail title="Buy it again" subtitle="From your recent orders" products={buyAgain} /> : null}

      {!data || data.flashDeals.products.length > 0 ? (
        <ProductRail
          title="Deals ending soon"
          trailing={data ? <Countdown endsAt={data.flashDeals.endsAt} onDone={feed.refetch} /> : undefined}
          href="/deals"
          products={data?.flashDeals.products}
        />
      ) : null}

      <CouponStrip />

      <ProductRail title="Bestsellers" subtitle="What Guwahati is ordering this week" href="/products?tag=bestseller&title=Bestsellers" products={data?.bestsellers} />

      <section aria-labelledby="home-local" className="rounded-lg bg-surface-soft p-5 md:p-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-caption text-primary">
              <Leaf className="size-4" weight="fill" aria-hidden="true" />
              Made in Assam
            </p>
            <h2 id="home-local" className="mt-1 text-display-lg text-ink md:text-display-xl">
              A taste of home
            </h2>
            <p className="mt-1 max-w-xl text-body-sm text-muted md:text-body-md">Joha rice, estate tea from Jorhat, til pitha and bhut jolokia pickle, from growers and makers across the state.</p>
          </div>
          <ButtonLink href="/category/assam-specials" variant="secondary">
            Shop Assam specials
          </ButtonLink>
        </div>
        <ProductRail title="Local picks" titleHidden products={data?.localPicks} skeletonCount={6} />
      </section>

      <ProductRail title="New arrivals" subtitle="Added to the shelves this month" href="/products?tag=new&title=New%20arrivals" products={data?.newArrivals} />

      <Rail title="Stores near you" subtitle="FreshlyHub hubs and partner counters that deliver to you" href="/stores" itemClassName="w-[264px] sm:w-[300px]">
        {data ? data.stores.map((store) => <StoreCard key={store.id} store={store} />) : Array.from({ length: 4 }, (_, i) => <StoreCardSkeleton key={i} />)}
      </Rail>
    </div>
  );
}

// ---------- Active order ----------

function ActiveOrderStrip({ order }: { order: Order }) {
  const onTheWay = order.status === 'out_for_delivery';
  return (
    <Link href={`/order/${order.id}/track`} className="flex items-center gap-3 rounded-md bg-ink p-3.5 text-canvas">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas/15">
        {onTheWay ? <Moped className="size-5" weight="fill" aria-hidden="true" /> : <Package className="size-5" weight="fill" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-title-sm">{ORDER_STATUS_LABEL[order.status]}</span>
        <span className="tabular block truncate text-caption-sm opacity-80">
          Order {order.number}, {pluralize(order.items.length, 'item')}, {formatPrice(order.bill.total)}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-title-sm">
        Track order
        <CaretRight className="size-4" weight="bold" aria-hidden="true" />
      </span>
    </Link>
  );
}

// ---------- Hero carousel ----------

const SLIDE_MS = 6000;

/**
 * Swipe or use the buttons to move between banners. It advances by itself only when the visitor has not asked for
 * reduced motion, and waits while the pointer or keyboard focus is on it or the pause button is pressed.
 */
function BannerCarousel({ banners }: { banners: Banner[] | undefined }) {
  const calm = useReducedMotion();
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const count = banners?.length ?? 0;
  const playing = count > 1 && !calm && !paused && !engaged;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const el = track.current;
      if (!el || document.hidden) return;
      el.scrollTo({ left: ((index + 1) % count) * el.clientWidth, behavior: 'smooth' });
    }, SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, count]);

  if (!banners) return <Skeleton className="aspect-[2/1] w-full rounded-lg md:aspect-[3/1]" />;

  const show = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: ((i + count) % count) * el.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false);
      }}
    >
      <ul
        ref={track}
        aria-live={playing ? 'off' : 'polite'}
        onScroll={(e) => {
          const el = e.currentTarget;
          const next = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
          if (next !== index) setIndex(next);
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-lg"
      >
        {banners.map((banner, i) => (
          <li key={banner.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}: ${banner.title}`} inert={i !== index} className="relative w-full shrink-0 snap-start">
            <Link href={banner.href} className="block">
              <Photo imageKey={banner.image} alt="" priority={i === 0} className="aspect-[2/1] w-full md:aspect-[3/1]" />
              <span className="absolute inset-0 bg-linear-to-r from-black/80 via-black/50 to-black/10" aria-hidden="true" />
              <span className="absolute inset-y-0 left-0 flex max-w-[85%] flex-col justify-end gap-1 p-5 md:max-w-[56%] md:justify-center md:p-10">
                <span className="text-display-md text-white md:text-display-xl">{banner.title}</span>
                <span className="line-clamp-2 text-body-sm text-white/90 md:text-body-md">{banner.subtitle}</span>
                <span className="mt-2 inline-flex h-10 w-fit items-center rounded-sm bg-white px-4 text-title-sm text-black">{banner.cta}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {count > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <IconButton label="Previous banner" size="sm" variant="outline" className="max-md:size-11" onClick={() => show(index - 1)}>
            <CaretLeft className="size-4" weight="bold" />
          </IconButton>
          <div className="flex items-center" role="group" aria-label="Choose a banner">
            {banners.map((banner, i) => (
              <button
                key={banner.id}
                type="button"
                aria-label={`Show banner ${i + 1} of ${count}: ${banner.title}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => show(i)}
                className="flex h-8 w-7 items-center justify-center max-md:h-11"
              >
                <span className={cn('h-1.5 rounded-full transition-[width,background-color] duration-200', i === index ? 'w-5 bg-ink' : 'w-1.5 bg-border-strong')} />
              </button>
            ))}
          </div>
          <IconButton label="Next banner" size="sm" variant="outline" className="max-md:size-11" onClick={() => show(index + 1)}>
            <CaretRight className="size-4" weight="bold" />
          </IconButton>
          {calm ? null : (
            <IconButton label={paused ? 'Play banner rotation' : 'Pause banner rotation'} size="sm" variant="plain" className="max-md:size-11" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? <Play className="size-4" weight="fill" /> : <Pause className="size-4" weight="fill" />}
            </IconButton>
          )}
        </div>
      ) : null}
    </section>
  );
}

// ---------- Deals countdown ----------

function Countdown({ endsAt, onDone }: { endsAt: string; onDone: () => void }) {
  const left = useCountdown(endsAt);
  useEffect(() => {
    if (left.done) onDone();
  }, [left.done, onDone]);
  return (
    <span role="timer" aria-label={`Ends in ${left.hours} hours and ${left.minutes} minutes`} className="tabular inline-flex items-center gap-1 rounded-[6px] bg-deal px-2 py-1 text-badge text-deal-ink">
      <Timer className="size-3.5" weight="bold" aria-hidden="true" />
      {left.done ? 'Ended' : `Ends in ${left.label}`}
    </span>
  );
}

// ---------- Coupons ----------

function CouponStrip() {
  return (
    <section aria-labelledby="home-offers">
      <SectionTitle id="home-offers" title="Offers for you" action={<SeeAllLink href="/offers" label="See all offers" />} />
      <ul className="grid gap-3 sm:grid-cols-3">
        {COUPONS.slice(0, 3).map((coupon) => (
          <li key={coupon.code}>
            <Link href="/offers" className="flex h-full items-center gap-3 rounded-md border border-dashed border-border-strong p-4 transition-colors hover:border-ink">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-deal text-deal-ink">
                <SealPercent className="size-5" weight="fill" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-title-sm text-ink">{coupon.title}</span>
                <span className="block text-caption-sm text-muted">
                  Use code <span className="font-semibold text-ink">{coupon.code}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
