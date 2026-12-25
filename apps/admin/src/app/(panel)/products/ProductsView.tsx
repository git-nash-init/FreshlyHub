'use client';

import { formatPrice, makeId, useAdminStore, type Product } from '@freshlyhub/core';
import { Badge, ButtonLink, ConfirmDialog, EmptyState, IconButton, Rating, useToast } from '@freshlyhub/ui-web';
import { Copy, Package, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { STOCK_LABELS, STOCK_TONES, TAG_LABELS, priceRange, stockState, type StockState } from '@/components/catalog/extras';
import { uniqueId, useBusy } from '@/components/catalog/hooks';
import { Thumb } from '@/components/catalog/ImagePicker';
import { saveProductWithInventory } from '@/components/catalog/store-helpers';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';

type StockFilter = 'all' | StockState;

export function ProductsView({ initialCategory, initialBrand, initialStore }: { initialCategory?: string; initialBrand?: string; initialStore?: string }) {
  const products = useAdminStore((s) => s.products);
  const categories = useAdminStore((s) => s.categories);
  const brands = useAdminStore((s) => s.brands);
  const stores = useAdminStore((s) => s.stores);
  const deleteProduct = useAdminStore((s) => s.deleteProduct);
  const toast = useToast();

  const [category, setCategory] = useState(initialCategory && categories.some((c) => c.id === initialCategory) ? initialCategory : 'all');
  const [brand, setBrand] = useState(initialBrand && brands.some((b) => b.id === initialBrand) ? initialBrand : 'all');
  const [store, setStore] = useState(initialStore && stores.some((s) => s.id === initialStore) ? initialStore : 'all');
  const [stock, setStock] = useState<StockFilter>('all');
  const [deleting, setDeleting] = useState<Product>();
  const [busy, run] = useBusy();

  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const storeName = new Map(stores.map((s) => [s.id, s.name]));

  const rows = products.filter((p) => (category === 'all' || p.categoryId === category) && (brand === 'all' || p.brandId === brand) && (store === 'all' || p.storeId === store) && (stock === 'all' || stockState(p) === stock));
  const filtered = category !== 'all' || brand !== 'all' || store !== 'all' || stock !== 'all';
  const clearFilters = () => {
    setCategory('all');
    setBrand('all');
    setStore('all');
    setStock('all');
  };

  const duplicate = (product: Product) => {
    const id = uniqueId(`${product.id}-copy`, products.map((p) => p.id));
    const copy: Product = {
      ...product,
      id,
      name: `${product.name} (copy)`,
      variants: product.variants.map((v) => ({ ...v, id: makeId('v') })),
      tags: product.tags.filter((t) => t !== 'bestseller'),
      rating: 0,
      ratingCount: 0,
      popularity: 0,
      createdAt: new Date().toISOString(),
    };
    saveProductWithInventory(copy);
    toast(`Product ${product.name} duplicated as ${copy.name}`, { tone: 'success' });
  };

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: 'Product',
      sortValue: (p) => p.name.toLowerCase(),
      cell: (p) => (
        <span className="flex items-center gap-3">
          <Thumb imageKey={p.image} categoryId={p.categoryId} />
          <span className="min-w-0">
            <span className="block max-w-[260px] truncate">{p.name}</span>
            <span className="block text-caption-sm font-normal text-muted">{brandName.get(p.brandId) ?? 'Brand removed'}</span>
          </span>
        </span>
      ),
    },
    { key: 'category', header: 'Category', hideBelow: 'md', sortValue: (p) => categoryName.get(p.categoryId) ?? '', cell: (p) => categoryName.get(p.categoryId) ?? <span className="text-error">Category removed</span> },
    { key: 'store', header: 'Store', hideBelow: 'lg', sortValue: (p) => storeName.get(p.storeId) ?? '', cell: (p) => storeName.get(p.storeId) ?? 'Store removed' },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      sortValue: (p) => priceRange(p).min,
      cell: (p) => {
        const { min, max } = priceRange(p);
        return <span className="whitespace-nowrap text-ink">{min === max ? formatPrice(min) : `${formatPrice(min)} to ${formatPrice(max)}`}</span>;
      },
    },
    { key: 'stock', header: 'Stock', sortValue: (p) => stockState(p), cell: (p) => <Badge tone={STOCK_TONES[stockState(p)]}>{STOCK_LABELS[stockState(p)]}</Badge> },
    {
      key: 'tags',
      header: 'Tags',
      hideBelow: 'lg',
      cell: (p) =>
        p.tags.length > 0 ? (
          <span className="flex max-w-[160px] flex-wrap gap-1">
            {p.tags.map((t) => (
              <Badge key={t} tone={t === 'deal' ? 'deal' : 'neutral'}>
                {TAG_LABELS[t]}
              </Badge>
            ))}
          </span>
        ) : (
          <span className="text-muted">None</span>
        ),
    },
    { key: 'rating', header: 'Rating', align: 'right', hideBelow: 'lg', sortValue: (p) => (p.ratingCount > 0 ? p.rating : 0), cell: (p) => (p.ratingCount > 0 ? <Rating value={p.rating} count={p.ratingCount} /> : <span className="text-muted">No ratings</span>) },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (p) => (
        <span className="relative z-10 inline-flex items-center justify-end gap-0.5">
          <Link href={`/products/${p.id}`} aria-label={`Edit ${p.name}`} title={`Edit ${p.name}`} className="inline-flex size-8 items-center justify-center rounded-full text-ink hover:bg-surface-strong">
            <PencilSimple className="size-4" />
          </Link>
          <IconButton label={`Duplicate ${p.name}`} size="sm" onClick={() => duplicate(p)}>
            <Copy className="size-4" />
          </IconButton>
          <IconButton label={`Delete ${p.name}`} size="sm" onClick={() => setDeleting(p)}>
            <Trash className="size-4" />
          </IconButton>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Products"
        description="Everything customers can buy. Open a product to change its price, pack sizes, photo or tags."
        actions={
          <ButtonLink href="/products/new" icon={<Plus className="size-4" weight="bold" />}>
            Add product
          </ButtonLink>
        }
      />

      {products.length === 0 ? (
        <Panel>
          <EmptyState icon={<Package />} title="No products yet" body="Add the first product to start building the catalogue. Categories, brands and a store need to exist first." action={<ButtonLink href="/products/new">Add product</ButtonLink>} />
        </Panel>
      ) : (
        <Panel flush>
          <DataTable
            label="Products"
            rows={rows}
            columns={columns}
            rowKey={(p) => p.id}
            rowHref={(p) => `/products/${p.id}`}
            searchText={(p) => `${p.name} ${brandName.get(p.brandId) ?? ''} ${categoryName.get(p.categoryId) ?? ''} ${p.id}`}
            searchPlaceholder="Search products"
            initialSort={{ key: 'name', direction: 'asc' }}
            pageSize={12}
            toolbar={
              <>
                <FilterSelect label="Category" value={category} onChange={setCategory} options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
                <FilterSelect label="Brand" value={brand} onChange={setBrand} options={[{ value: 'all', label: 'All brands' }, ...brands.map((b) => ({ value: b.id, label: b.name }))]} />
                <FilterSelect label="Store" value={store} onChange={setStore} options={[{ value: 'all', label: 'All stores' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]} />
                <FilterSelect<StockFilter>
                  label="Stock"
                  value={stock}
                  onChange={setStock}
                  options={[
                    { value: 'all', label: 'Any' },
                    { value: 'in', label: STOCK_LABELS.in },
                    { value: 'partial', label: STOCK_LABELS.partial },
                    { value: 'out', label: STOCK_LABELS.out },
                  ]}
                />
                <span className="tabular ml-auto text-caption text-muted">
                  {rows.length} of {products.length}
                </span>
              </>
            }
            empty={
              filtered ? (
                <span>
                  No products match these filters.{' '}
                  <button type="button" className="font-semibold text-ink underline underline-offset-2" onClick={clearFilters}>
                    Clear filters
                  </button>
                </span>
              ) : (
                'No products yet.'
              )
            }
          />
        </Panel>
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = deleting;
          if (!target) return;
          void run(() => {
            deleteProduct(target.id);
            setDeleting(undefined);
            toast(`Product ${target.name} deleted`, { tone: 'success' });
          });
        }}
        title={`Delete ${deleting?.name ?? 'this product'}?`}
        body="The product leaves the catalogue and its stock rows are removed. Past orders keep their own record of the item. This cannot be undone."
        confirmLabel="Delete product"
        cancelLabel="Keep product"
        destructive
      />
    </>
  );
}
