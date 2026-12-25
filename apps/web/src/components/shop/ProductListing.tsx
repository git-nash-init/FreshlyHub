'use client';

import {
  api, discountPercent, formatPrice, getBrand, pluralize, queryProducts, useQuery, type Brand, type ProductQuery, type SortKey,
} from '@freshlyhub/core';
import { Button, Checkbox, Dialog, EmptyState, Notice, Select, cn } from '@freshlyhub/ui-web';
import { Faders, MagnifyingGlass, X } from '@phosphor-icons/react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { useQueryParams, type QueryPatch } from '@/hooks/useQueryParams';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';
import { CONTAINER, PageHeading, QueryError, type Crumb } from './ui';

// ---------- Filter model (lives in the URL) ----------

interface PriceBucket {
  id: string;
  label: string;
  min?: number;
  max?: number;
}

const PRICE_BUCKETS: PriceBucket[] = [
  { id: 'under-50', label: `Under ${formatPrice(50)}`, max: 49 },
  { id: '50-99', label: `${formatPrice(50)} to ${formatPrice(99)}`, min: 50, max: 99 },
  { id: '100-199', label: `${formatPrice(100)} to ${formatPrice(199)}`, min: 100, max: 199 },
  { id: '200-499', label: `${formatPrice(200)} to ${formatPrice(499)}`, min: 200, max: 499 },
  { id: '500-plus', label: `${formatPrice(500)} and above`, min: 500 },
];

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'relevance', label: 'Most popular' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
  { value: 'rating', label: 'Customer rating' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'newest', label: 'Newest first' },
];

const DIETS = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'nonveg', label: 'Non-vegetarian' },
] as const;

interface Filters {
  sort?: SortKey;
  price?: PriceBucket;
  brands: string[];
  diet?: 'veg' | 'nonveg';
  inStock: boolean;
  onOffer: boolean;
}

function readFilters(params: { get(name: string): string | null }): Filters {
  const sort = SORTS.find((s) => s.value === params.get('sort'))?.value;
  const diet = DIETS.find((d) => d.value === params.get('diet'))?.value;
  return {
    sort,
    price: PRICE_BUCKETS.find((b) => b.id === params.get('price')),
    brands: (params.get('brands') ?? '').split(',').filter((id) => !!getBrand(id)),
    diet,
    inStock: params.get('stock') === '1',
    onOffer: params.get('offer') === '1',
  };
}

const CLEAR_ALL: QueryPatch = { price: undefined, brands: undefined, diet: undefined, stock: undefined, offer: undefined };

interface Facets {
  brands: { brand: Brand; count: number }[];
  hasDiet: boolean;
}

function buildFacets(base: ProductQuery): Facets {
  const counts = new Map<string, number>();
  let hasDiet = false;
  for (const product of queryProducts(base)) {
    counts.set(product.brandId, (counts.get(product.brandId) ?? 0) + 1);
    if (product.diet !== 'none') hasDiet = true;
  }
  const brands = [...counts.entries()]
    .flatMap(([id, count]) => {
      const brand = getBrand(id);
      return brand ? [{ brand, count }] : [];
    })
    .sort((a, b) => b.count - a.count || a.brand.name.localeCompare(b.brand.name));
  return { brands, hasDiet };
}

// ---------- Listing ----------

export interface ProductListingProps {
  /** The page's h1. */
  title: string;
  intro?: ReactNode;
  crumbs?: Crumb[];
  /** Replaces the default title block. It must contain the page's h1. */
  heading?: ReactNode;
  /** The fixed part of the query: the category, brand, store, tag or search text this page is about. */
  base: ProductQuery;
  defaultSort?: SortKey;
  /** Label for the default sort order when it is "relevance" (search results call it "Best match"). */
  relevanceLabel?: string;
  /** Sits above the filters in the desktop sidebar, e.g. subcategory links. */
  sidebarTop?: ReactNode;
  /** Shown above the grid on smaller screens in place of `sidebarTop`. */
  mobileTop?: ReactNode;
  hideBrandFilter?: boolean;
  /** Shown when nothing matches even with no filters applied. */
  empty?: ReactNode;
}

/**
 * A product grid with filters and sort kept in the URL query string, so the page can be shared and Back undoes a change.
 * Desktop shows the filters in a left sidebar; smaller screens open them in a bottom sheet.
 * Must render inside a Suspense boundary because it reads the URL.
 */
export function ProductListing({ title, intro, crumbs, heading, base, defaultSort = 'relevance', relevanceLabel, sidebarTop, mobileTop, hideBrandFilter, empty }: ProductListingProps) {
  const { params, set } = useQueryParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const filters = readFilters(params);
  const sort = filters.sort ?? defaultSort;

  const baseKey = JSON.stringify(base);
  const facets = useMemo(() => buildFacets(JSON.parse(baseKey) as ProductQuery), [baseKey]);

  const query: ProductQuery = {
    ...base,
    sort,
    minPrice: filters.price?.min,
    maxPrice: filters.price?.max,
    brandIds: base.brandIds ?? (filters.brands.length ? filters.brands : undefined),
    diet: filters.diet,
    inStockOnly: filters.inStock || undefined,
  };
  const result = useQuery(() => api.products(query), [JSON.stringify(query)]);
  const products = filters.onOffer ? result.data?.filter((p) => p.variants.some((v) => discountPercent(v) > 0)) : result.data;

  const showBrands = !hideBrandFilter && !base.brandIds && facets.brands.length > 1;
  const applied: { key: string; label: string; clear: QueryPatch }[] = [
    ...(filters.price ? [{ key: 'price', label: filters.price.label, clear: { price: undefined } }] : []),
    ...(showBrands
      ? filters.brands.map((id) => ({
          key: `brand-${id}`,
          label: getBrand(id)?.name ?? id,
          clear: { brands: filters.brands.filter((x) => x !== id).join(',') || undefined },
        }))
      : []),
    ...(filters.diet ? [{ key: 'diet', label: DIETS.find((d) => d.value === filters.diet)?.label ?? '', clear: { diet: undefined } }] : []),
    ...(filters.inStock ? [{ key: 'stock', label: 'In stock', clear: { stock: undefined } }] : []),
    ...(filters.onOffer ? [{ key: 'offer', label: 'On offer', clear: { offer: undefined } }] : []),
  ];

  const count = products?.length ?? 0;
  const panel = (prefix: string) => <FilterPanel prefix={prefix} filters={filters} facets={facets} showBrands={showBrands} set={set} />;

  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      {heading ?? <PageHeading title={title} intro={intro} crumbs={crumbs} />}
      <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-[88px] max-h-[calc(100dvh-104px)] overflow-y-auto pb-4 pr-2">
            {sidebarTop}
            <section aria-label="Filters">{panel('side')}</section>
          </div>
        </aside>

        <div className="min-w-0">
          {mobileTop ? <div className="mb-4 lg:hidden">{mobileTop}</div> : null}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="tabular text-body-sm text-muted" role="status">
              {result.isLoading ? 'Loading products' : pluralize(count, 'product')}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" className="h-12! lg:hidden" icon={<Faders className="size-4" aria-hidden="true" />} onClick={() => setSheetOpen(true)}>
                Filters{applied.length ? ` (${applied.length})` : ''}
              </Button>
              <span className="hidden text-body-sm text-muted sm:block" aria-hidden="true">
                Sort by
              </span>
              <Select label="Sort by" hideLabel className="w-[184px]" value={sort} onChange={(e) => set({ sort: e.target.value === defaultSort ? undefined : e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.value === 'relevance' && relevanceLabel ? relevanceLabel : s.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {applied.length > 0 ? (
            <ul className="mb-5 flex flex-wrap items-center gap-2" aria-label="Applied filters">
              {applied.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={() => set(chip.clear)}
                    aria-label={`Remove filter: ${chip.label}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink bg-canvas pl-3.5 pr-2.5 text-caption text-ink transition-colors hover:bg-surface-soft max-md:h-11"
                  >
                    {chip.label}
                    <X className="size-3.5" weight="bold" aria-hidden="true" />
                  </button>
                </li>
              ))}
              {applied.length > 1 ? (
                <li>
                  <button type="button" onClick={() => set(CLEAR_ALL)} className="inline-flex h-9 items-center px-2 text-caption text-primary underline-offset-2 hover:underline max-md:h-11">
                    Clear all
                  </button>
                </li>
              ) : null}
            </ul>
          ) : null}

          {result.error && result.data ? (
            <Notice
              tone="warning"
              className="mb-4"
              action={
                <button type="button" className="shrink-0 font-semibold underline underline-offset-2" onClick={result.refetch}>
                  Try again
                </button>
              }
            >
              We could not refresh this list, so it may be out of date.
            </Notice>
          ) : null}

          {result.isLoading ? (
            <ProductGridSkeleton />
          ) : result.status === 'error' ? (
            <QueryError error={result.error} onRetry={result.refetch} />
          ) : count === 0 ? (
            applied.length > 0 ? (
              <EmptyState
                icon={<MagnifyingGlass aria-hidden="true" />}
                title="No products match these filters"
                body="Remove a filter or two to see more products."
                action={<Button onClick={() => set(CLEAR_ALL)}>Clear filters</Button>}
              />
            ) : (
              (empty ?? <EmptyState icon={<MagnifyingGlass aria-hidden="true" />} title="Nothing here yet" body="We are still stocking this shelf. Check back soon." />)
            )
          ) : (
            <div aria-busy={result.isRefreshing} className={cn('transition-opacity', result.isRefreshing && 'opacity-60')}>
              <ProductGrid products={products ?? []} priorityCount={5} label={title} />
            </div>
          )}
        </div>
      </div>

      <Dialog
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        footer={
          <div className="flex gap-2">
            <Button variant="ghost" disabled={applied.length === 0} onClick={() => set(CLEAR_ALL)}>
              Clear all
            </Button>
            <Button className="flex-1" onClick={() => setSheetOpen(false)}>
              {result.isLoading || result.isRefreshing ? 'Show products' : `Show ${pluralize(count, 'product')}`}
            </Button>
          </div>
        }
      >
        {panel('sheet')}
      </Dialog>
    </div>
  );
}

// ---------- Filter controls ----------

function FilterPanel({ prefix, filters, facets, showBrands, set }: { prefix: string; filters: Filters; facets: Facets; showBrands: boolean; set: (patch: QueryPatch) => void }) {
  const uid = useId();
  const name = (group: string) => `${prefix}-${group}-${uid}`;
  const toggleBrand = (id: string) => {
    const next = filters.brands.includes(id) ? filters.brands.filter((x) => x !== id) : [...filters.brands, id];
    set({ brands: next.join(',') || undefined });
  };

  return (
    <div className="flex flex-col">
      <FilterGroup title="Price">
        <RadioOption name={name('price')} label="Any price" checked={!filters.price} onChange={() => set({ price: undefined })} />
        {PRICE_BUCKETS.map((bucket) => (
          <RadioOption key={bucket.id} name={name('price')} label={bucket.label} checked={filters.price?.id === bucket.id} onChange={() => set({ price: bucket.id })} />
        ))}
      </FilterGroup>

      {showBrands ? (
        <FilterGroup title="Brand">
          {facets.brands.map(({ brand, count }) => (
            <Checkbox
              key={brand.id}
              checked={filters.brands.includes(brand.id)}
              onChange={() => toggleBrand(brand.id)}
              label={
                <>
                  {brand.name} <span className="tabular text-muted">({count})</span>
                </>
              }
            />
          ))}
        </FilterGroup>
      ) : null}

      {facets.hasDiet ? (
        <FilterGroup title="Diet">
          <RadioOption name={name('diet')} label="Any" checked={!filters.diet} onChange={() => set({ diet: undefined })} />
          {DIETS.map((d) => (
            <RadioOption key={d.value} name={name('diet')} label={d.label} checked={filters.diet === d.value} onChange={() => set({ diet: d.value })} />
          ))}
        </FilterGroup>
      ) : null}

      <FilterGroup title="Availability and offers">
        <Checkbox label="In stock only" checked={filters.inStock} onChange={(e) => set({ stock: e.target.checked ? '1' : undefined })} />
        <Checkbox label="On offer" checked={filters.onOffer} onChange={(e) => set({ offer: e.target.checked ? '1' : undefined })} />
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="border-t border-hairline-soft py-4 first:border-t-0 first:pt-0">
      <p id={id} className="mb-1 text-title-sm text-ink">
        {title}
      </p>
      {children}
    </div>
  );
}

function RadioOption({ name, label, checked, onChange }: { name: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-body-sm text-body">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="size-5 shrink-0 accent-[var(--fh-primary)]" />
      <span>{label}</span>
    </label>
  );
}
