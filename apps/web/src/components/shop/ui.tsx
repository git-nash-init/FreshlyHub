'use client';

import { API_ERROR_COPY, type ApiError, type Category, type Store } from '@freshlyhub/core';
import { Button, EmptyState, EtaPill, Photo, Rating, Skeleton, cn } from '@freshlyhub/ui-web';
import {
  CaretRight, Carrot, Cheese, Coffee, Cookie, Egg, Fish, Grains, Leaf, Pepper, SprayBottle, Storefront, Tag, WarningCircle, WifiSlash,
  type Icon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import type { ReactNode } from 'react';

/** Page gutters and the 1280px content limit from DESIGN.md. */
export const CONTAINER = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10';

/** Product grids: two columns on phones, up to five beside a sidebar on wide screens. */
export const PRODUCT_GRID = 'grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5';
export const PRODUCT_GRID_WIDE = 'grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';

const CATEGORY_ICONS: Record<string, Icon> = { Carrot, Fish, Egg, Cheese, Grains, Pepper, Cookie, Coffee, Leaf, SprayBottle };

export function CategoryIcon({ name, className, weight = 'regular' }: { name: string; className?: string; weight?: 'regular' | 'fill' | 'duotone' }) {
  const Glyph = CATEGORY_ICONS[name] ?? Tag;
  return <Glyph className={className} weight={weight} aria-hidden="true" />;
}

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-caption text-muted">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
            {i > 0 ? <CaretRight className="size-3 shrink-0" aria-hidden="true" /> : null}
            {item.href ? (
              <Link href={item.href} className="rounded-xs hover:text-ink hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Page title block: breadcrumb, the one h1, an optional line under it and actions on the right. */
export function PageHeading({ title, intro, crumbs, actions, className }: { title: string; intro?: ReactNode; crumbs?: Crumb[]; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-6', className)}>
      {crumbs ? <Breadcrumbs items={crumbs} className="mb-3" /> : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-display-lg text-ink md:text-display-xl">{title}</h1>
          {intro ? <p className="mt-1 text-body-sm text-muted">{intro}</p> : null}
        </div>
        {actions}
      </div>
    </div>
  );
}

export function SectionTitle({ title, subtitle, trailing, action, id }: { title: string; subtitle?: string; trailing?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={id} className="text-display-md text-ink">
            {title}
          </h2>
          {trailing}
        </div>
        {subtitle ? <p className="mt-0.5 text-body-sm text-muted">{subtitle}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function SeeAllLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex min-h-9 items-center rounded-xs text-title-sm text-primary underline-offset-2 hover:underline" aria-label={label}>
      See all
    </Link>
  );
}

/** What a data view shows when its request fails: the cause in plain words and a way to try again. */
export function QueryError({ error, onRetry, className }: { error: ApiError | undefined; onRetry: () => void; className?: string }) {
  const copy = API_ERROR_COPY[error?.code ?? 'server'];
  return (
    <EmptyState
      className={className}
      icon={error?.code === 'offline' ? <WifiSlash aria-hidden="true" /> : <WarningCircle aria-hidden="true" />}
      title={copy.title}
      body={copy.body}
      action={<Button onClick={onRetry}>Try again</Button>}
    />
  );
}

export function StoreCard({ store, className }: { store: Store; className?: string }) {
  return (
    <Link href={`/store/${store.id}`} className={cn('group block rounded-md', className)}>
      <Photo imageKey={store.image} alt="" className="aspect-[16/10] rounded-md" dimmed={!store.isOpen} fallback={<Storefront className="size-10" aria-hidden="true" />} />
      <div className="mt-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-title-md text-ink group-hover:underline">{store.name}</h3>
          <Rating value={store.rating} count={store.ratingCount} className="mt-0.5 shrink-0" />
        </div>
        <p className="mt-0.5 line-clamp-1 text-body-sm text-muted">{store.speciality}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-sm text-muted">
          {store.isOpen ? <EtaPill minutes={store.etaMin} /> : <span className="font-semibold text-body">Closed, opens at {store.opensAt}</span>}
          <span className="tabular">{store.distanceKm} km away</span>
          <span>{store.area}</span>
        </p>
      </div>
    </Link>
  );
}

export function StoreCardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="aspect-[16/10] rounded-md" />
      <Skeleton className="mt-3 h-4 w-2/3" />
      <Skeleton className="mt-2 h-3.5 w-1/2" />
    </div>
  );
}

export function CategoryTile({ category, className }: { category: Category; className?: string }) {
  return (
    <Link href={`/category/${category.id}`} className={cn('group flex flex-col items-center gap-2 rounded-md text-center', className)}>
      <Photo
        imageKey={category.image}
        alt=""
        categoryId={category.id}
        className="aspect-square w-full rounded-md"
        fallback={<CategoryIcon name={category.icon} className="size-9 text-body" weight="duotone" />}
      />
      <span className="line-clamp-2 text-caption text-ink group-hover:underline">{category.name}</span>
    </Link>
  );
}

/** Visually hidden text for screen readers. */
export function SrOnly({ children }: { children: ReactNode }) {
  return <span className="sr-only">{children}</span>;
}
