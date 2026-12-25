'use client';

import {
  api, getBrand, getCategory, getStore, pluralize, productsByBrand, useQuery, type Category, type ProductTag, type Store,
} from '@freshlyhub/core';
import { Badge, ButtonLink, Card, EmptyState, EtaPill, Photo, Rating, Skeleton, cn } from '@freshlyhub/ui-web';
import { Clock, MagnifyingGlass, MapPin, Storefront } from '@phosphor-icons/react';
import Link from 'next/link';
import { hrefWith, useQueryParams } from '@/hooks/useQueryParams';
import { ProductListing } from '../ProductListing';
import { Breadcrumbs, CONTAINER, CategoryIcon, PageHeading, QueryError, StoreCard, StoreCardSkeleton } from '../ui';

const HOME = { label: 'Home', href: '/shop' };

function NotFound({ title, body, href, action }: { title: string; body: string; href: string; action: string }) {
  return (
    <div className={cn(CONTAINER, 'py-10')}>
      <h1 className="sr-only">{title}</h1>
      <EmptyState icon={<MagnifyingGlass aria-hidden="true" />} title={title} body={body} action={<ButtonLink href={href}>{action}</ButtonLink>} />
    </div>
  );
}

// ---------- /categories ----------

export function CategoriesView() {
  const categories = useQuery(() => api.categories(), []);
  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="All categories" intro="Pick a category, or go straight to a shelf inside it." crumbs={[HOME, { label: 'All categories' }]} />
      {categories.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className="h-[156px] rounded-md" />
          ))}
        </div>
      ) : categories.status === 'error' ? (
        <QueryError error={categories.error} onRetry={categories.refetch} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(categories.data ?? []).map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CategoryCard({ category }: { category: Category }) {
  return (
    <Card as="li" className="p-4">
      <div className="flex items-center gap-4">
        <Link href={`/category/${category.id}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
          <Photo imageKey={category.image} alt="" categoryId={category.id} className="size-[72px] rounded-md" fallback={<CategoryIcon name={category.icon} className="size-8 text-body" weight="duotone" />} />
        </Link>
        <div className="min-w-0">
          <h2 className="text-title-md text-ink">
            <Link href={`/category/${category.id}`} className="rounded-xs hover:underline">
              {category.name}
            </Link>
          </h2>
          <p className="mt-0.5 text-body-sm text-muted">{category.blurb}</p>
        </div>
      </div>
      <ul className="mt-3.5 flex flex-wrap gap-2" aria-label={`${category.name} shelves`}>
        {category.subcategories.map((sub) => (
          <li key={sub.id}>
            <Link href={`/category/${category.id}?sub=${sub.id}`} className="inline-flex h-11 items-center rounded-full border border-hairline px-3.5 text-caption text-ink transition-colors hover:border-ink md:h-9">
              {sub.name}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---------- /category/[id] ----------

export function CategoryView({ id }: { id: string }) {
  const { params, pathname } = useQueryParams();
  const category = getCategory(id);
  if (!category) {
    return <NotFound title="We could not find that category" body="It may have been renamed. All ten categories are listed on the categories page." href="/categories" action="See all categories" />;
  }
  const sub = category.subcategories.find((s) => s.id === params.get('sub'));
  const shelves = [{ id: undefined as string | undefined, name: `All ${category.name}` }, ...category.subcategories];

  return (
    <ProductListing
      key={category.id}
      title={sub ? sub.name : category.name}
      intro={sub ? `A shelf in ${category.name}` : category.blurb}
      crumbs={[HOME, { label: 'Categories', href: '/categories' }, ...(sub ? [{ label: category.name, href: `/category/${category.id}` }, { label: sub.name }] : [{ label: category.name }])]}
      base={{ categoryId: category.id, subcategoryId: sub?.id }}
      sidebarTop={
        <nav aria-label={`${category.name} shelves`} className="mb-4 border-b border-hairline-soft pb-3">
          <p className="mb-1 text-title-sm text-ink">Shelves</p>
          <ul>
            {shelves.map((shelf) => {
              const current = shelf.id === sub?.id;
              return (
                <li key={shelf.id ?? 'all'}>
                  <Link
                    href={hrefWith(pathname, params, { sub: shelf.id })}
                    scroll={false}
                    aria-current={current ? 'page' : undefined}
                    className={cn('flex min-h-10 items-center rounded-sm px-2.5 text-body-sm transition-colors', current ? 'bg-surface-strong font-semibold text-ink' : 'text-body hover:bg-surface-soft')}
                  >
                    {shelf.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      }
      mobileTop={
        <nav aria-label={`${category.name} shelves`}>
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
            {shelves.map((shelf) => {
              const current = shelf.id === sub?.id;
              return (
                <li key={shelf.id ?? 'all'} className="shrink-0">
                  <Link
                    href={hrefWith(pathname, params, { sub: shelf.id })}
                    scroll={false}
                    aria-current={current ? 'page' : undefined}
                    className={cn('inline-flex h-11 items-center whitespace-nowrap rounded-full border px-3.5 text-caption transition-colors', current ? 'border-ink bg-ink text-canvas' : 'border-hairline bg-canvas text-ink')}
                  >
                    {shelf.id ? shelf.name : 'All'}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      }
    />
  );
}

// ---------- /products ----------

const TAG_TITLES: Record<ProductTag, string> = { bestseller: 'Bestsellers', new: 'New arrivals', local: 'Made in Assam', organic: 'Organic', deal: 'Deals' };

export function ProductsView() {
  const { params } = useQueryParams();
  const tagParam = params.get('tag');
  const tag = tagParam && tagParam in TAG_TITLES ? (tagParam as ProductTag) : undefined;
  const brand = getBrand(params.get('brand') ?? '');
  const store = getStore(params.get('store') ?? '');
  const custom = (params.get('title') ?? '').trim().slice(0, 60);
  const title = custom || (tag ? TAG_TITLES[tag] : brand ? brand.name : store ? store.name : 'All products');

  return (
    <ProductListing
      key={`${tag}-${brand?.id}-${store?.id}`}
      title={title}
      crumbs={[HOME, { label: title }]}
      base={{ tag, brandIds: brand ? [brand.id] : undefined, storeId: store?.id }}
      defaultSort={tag === 'new' ? 'newest' : tag === 'deal' ? 'discount' : 'relevance'}
    />
  );
}

// ---------- /deals ----------

export function DealsView() {
  return (
    <ProductListing
      title="Deals"
      intro="Everything on offer today, biggest discounts first."
      crumbs={[HOME, { label: 'Deals' }]}
      base={{ tag: 'deal' }}
      defaultSort="discount"
      empty={<EmptyState title="No deals are running right now" body="New offers start most mornings. Bestsellers are a good place to look meanwhile." action={<ButtonLink href="/products?tag=bestseller&title=Bestsellers">See bestsellers</ButtonLink>} />}
    />
  );
}

// ---------- /brands and /brand/[id] ----------

export function BrandsView() {
  const brands = useQuery(() => api.brands(), []);
  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="Brands" intro="House labels and makers from Assam and beyond." crumbs={[HOME, { label: 'Brands' }]} />
      {brands.isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="h-[132px] rounded-md" />
          ))}
        </div>
      ) : brands.status === 'error' ? (
        <QueryError error={brands.error} onRetry={brands.refetch} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {(brands.data ?? []).map((brand) => (
            <li key={brand.id}>
              <Link href={`/brand/${brand.id}`} className="flex h-full flex-col gap-2 rounded-md border border-hairline p-4 transition-colors hover:border-ink">
                <span className="flex size-11 items-center justify-center rounded-full bg-surface-strong text-title-md text-ink" aria-hidden="true">
                  {brand.name[0]}
                </span>
                <span className="text-title-md text-ink">{brand.name}</span>
                <span className="text-caption-sm text-muted">{brand.origin}</span>
                <span className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-caption-sm text-muted">
                  <span className="tabular">{pluralize(productsByBrand(brand.id).length, 'product')}</span>
                  {brand.isLocal ? <Badge tone="success">Made in Assam</Badge> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function BrandView({ id }: { id: string }) {
  const brand = getBrand(id);
  if (!brand) return <NotFound title="We could not find that brand" body="It may no longer be stocked. Every brand we carry is on the brands page." href="/brands" action="See all brands" />;
  return (
    <ProductListing
      key={brand.id}
      title={brand.name}
      intro={brand.isLocal ? `Made in ${brand.origin}` : `From ${brand.origin}`}
      crumbs={[HOME, { label: 'Brands', href: '/brands' }, { label: brand.name }]}
      base={{ brandIds: [brand.id] }}
      hideBrandFilter
    />
  );
}

// ---------- /stores and /store/[id] ----------

export function StoresView() {
  const stores = useQuery(() => api.stores(), []);
  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="Stores near you" intro="FreshlyHub hubs and partner counters that deliver across Guwahati." crumbs={[HOME, { label: 'Stores' }]} />
      {stores.isLoading ? (
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <StoreCardSkeleton key={i} />
          ))}
        </div>
      ) : stores.status === 'error' ? (
        <QueryError error={stores.error} onRetry={stores.refetch} />
      ) : (stores.data ?? []).length === 0 ? (
        <EmptyState icon={<Storefront aria-hidden="true" />} title="No stores deliver here yet" body="Change your delivery location to see stores in another area." />
      ) : (
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {(stores.data ?? []).map((store) => (
            <li key={store.id}>
              <StoreCard store={store} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StoreHeader({ store }: { store: Store }) {
  return (
    <div className="mb-6">
      <Breadcrumbs items={[HOME, { label: 'Stores', href: '/stores' }, { label: store.name }]} className="mb-3" />
      <div className="flex flex-col gap-4 rounded-lg bg-surface-soft p-4 sm:flex-row sm:items-center md:p-6">
        <Photo imageKey={store.image} alt="" dimmed={!store.isOpen} className="aspect-[16/10] w-full shrink-0 rounded-md sm:w-[220px]" fallback={<Storefront className="size-10" aria-hidden="true" />} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-display-lg text-ink md:text-display-xl">{store.name}</h1>
            <Badge tone={store.isOpen ? 'success' : 'neutral'}>{store.isOpen ? 'Open now' : 'Closed'}</Badge>
            {store.kind === 'partner' ? <Badge>Partner store</Badge> : null}
          </div>
          <p className="mt-1 text-body-sm text-body">{store.speciality}</p>
          <ul className="mt-3 flex flex-col gap-1.5 text-body-sm text-muted">
            <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={store.rating} count={store.ratingCount} />
              {store.isOpen ? <EtaPill minutes={store.etaMin} /> : null}
              <span className="tabular">{store.distanceKm} km away</span>
            </li>
            <li className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {store.address}
            </li>
            <li className="flex items-center gap-1.5">
              <Clock className="size-4 shrink-0" aria-hidden="true" />
              <span className="tabular">
                Open {store.opensAt} to {store.closesAt}, every day
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function StoreView({ id }: { id: string }) {
  const store = getStore(id);
  if (!store) return <NotFound title="We could not find that store" body="It may have stopped delivering with us. Stores that deliver to you are on the stores page." href="/stores" action="See all stores" />;
  return <ProductListing key={store.id} title={store.name} heading={<StoreHeader store={store} />} base={{ storeId: store.id }} />;
}
