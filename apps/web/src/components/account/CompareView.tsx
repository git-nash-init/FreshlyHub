'use client';

import { MAX_COMPARE, discountPercent, formatPrice, getBrand, getCategory, getProduct, getStore, useWishlistStore, type Product } from '@freshlyhub/core';
import { AddButton, Button, ButtonLink, EmptyState, Photo, Skeleton, useToast } from '@freshlyhub/ui-web';
import { Scales, X } from '@phosphor-icons/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DataGate, PageHeader } from './shared';

const DIET_LABEL: Record<Product['diet'], string> = { veg: 'Vegetarian', nonveg: 'Non-vegetarian', none: 'Not applicable' };
const firstVariant = (p: Product) => p.variants.find((v) => v.inStock) ?? p.variants[0]!;

interface Row {
  label: string;
  cell: (p: Product) => ReactNode;
}

function buildRows(products: Product[]): Row[] {
  const rows: Row[] = [
    {
      label: 'Price',
      cell: (p) => {
        const v = firstVariant(p);
        return (
          <>
            <span className="text-title-md text-ink">{formatPrice(v.price)}</span>
            {v.mrp > v.price ? (
              <span className="ml-1.5 text-caption-sm text-muted">
                <span className="sr-only">MRP </span>
                <s>{formatPrice(v.mrp)}</s>
              </span>
            ) : null}
          </>
        );
      },
    },
    { label: 'Pack size', cell: (p) => (p.variants.length > 1 ? `${firstVariant(p).label} (${p.variants.length} sizes)` : firstVariant(p).label) },
    { label: 'Discount', cell: (p) => (discountPercent(firstVariant(p)) > 0 ? `${discountPercent(firstVariant(p))}% off MRP` : 'None') },
    { label: 'Rating', cell: (p) => (p.ratingCount > 0 ? `${p.rating.toFixed(1)} out of 5 (${p.ratingCount} ratings)` : 'Not rated yet') },
    { label: 'Availability', cell: (p) => (p.variants.some((v) => v.inStock) ? 'In stock' : 'Out of stock') },
    { label: 'Brand', cell: (p) => getBrand(p.brandId)?.name ?? 'Unbranded' },
    { label: 'Category', cell: (p) => getCategory(p.categoryId)?.name ?? 'Other' },
    { label: 'Sold by', cell: (p) => getStore(p.storeId)?.name ?? 'FreshlyHub' },
    { label: 'Diet', cell: (p) => DIET_LABEL[p.diet] },
    { label: 'Most you can order', cell: (p) => `${p.maxQty} per order` },
  ];
  // Product facts differ by category; list every fact any of the compared products has, in first-seen order.
  const facts: string[] = [];
  for (const p of products) for (const h of p.highlights) if (!facts.includes(h.label)) facts.push(h.label);
  for (const fact of facts) rows.push({ label: fact, cell: (p) => p.highlights.find((h) => h.label === fact)?.value ?? 'Not listed' });
  return rows;
}

function Compare({ products }: { products: Product[] }) {
  const toast = useToast();
  const toggleCompare = useWishlistStore((s) => s.toggleCompare);

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Scales />}
        title="Nothing to compare yet"
        body={`Choose "Compare" on up to ${MAX_COMPARE} products in your wishlist to see price, pack size and details side by side.`}
        action={
          <>
            <ButtonLink href="/account/wishlist">Go to wishlist</ButtonLink>
            <ButtonLink href="/shop" variant="ghost">
              Browse the shop
            </ButtonLink>
          </>
        }
      />
    );
  }

  const rows = buildRows(products);
  const stickyHead = 'sticky left-0 z-10 w-28 min-w-28 border-r border-hairline bg-canvas sm:w-40 sm:min-w-40';

  return (
    <>
      {products.length === 1 ? <p className="mb-4 rounded-sm bg-surface-soft px-3.5 py-2.5 text-body-sm text-body">Add one or two more products from your wishlist to compare them with this one.</p> : null}
      {/* The wrapper scrolls sideways on narrow screens; the first column stays put so each value keeps its label. */}
      <div className="overflow-x-auto rounded-md border border-hairline" tabIndex={0} role="region" aria-label="Product comparison table">
        <table className="w-full border-collapse text-left text-body-sm">
          <caption className="sr-only">Comparison of {products.map((p) => p.name).join(', ')}</caption>
          <thead>
            <tr>
              <th scope="col" className={`${stickyHead} p-3 align-bottom text-caption text-muted`}>
                Product
              </th>
              {products.map((p) => (
                <th key={p.id} scope="col" className="w-48 min-w-44 p-3 align-top font-normal">
                  <div className="relative">
                    <Link href={`/product/${p.id}`} className="block rounded-md" tabIndex={-1} aria-hidden="true">
                      <Photo imageKey={p.image} alt="" categoryId={p.categoryId} className="aspect-square w-full rounded-md" />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Remove ${p.name} from compare`}
                      onClick={() => {
                        toggleCompare(p.id);
                        toast(`${p.name} removed from compare.`);
                      }}
                      className="absolute right-1.5 top-1.5 flex size-9 items-center justify-center rounded-full bg-canvas text-ink shadow-float after:absolute after:-inset-1 after:content-['']"
                    >
                      <X weight="bold" className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <Link href={`/product/${p.id}`} className="mt-2 line-clamp-2 block text-title-sm text-ink hover:underline">
                    {p.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-hairline-soft">
                <th scope="row" className={`${stickyHead} p-3 align-top text-caption text-muted`}>
                  {row.label}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="tabular p-3 align-top text-ink">
                    {row.cell(p)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-hairline-soft">
              <th scope="row" className={`${stickyHead} p-3 align-middle text-caption text-muted`}>
                Add to cart
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-3 align-middle">
                  <AddButton product={p} onNotify={(x) => toast(`We will tell you when ${x.name} is back in stock.`)} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

export function CompareView() {
  const compareIds = useWishlistStore((s) => s.compareIds);
  const clearCompare = useWishlistStore((s) => s.clearCompare);
  const products = compareIds.flatMap((id) => getProduct(id) ?? []);
  return (
    <>
      <PageHeader
        title="Compare products"
        description={`Up to ${MAX_COMPARE} products side by side. ${products.length} chosen.`}
        actions={
          products.length > 0 ? (
            <Button variant="ghost" onClick={clearCompare}>
              Clear all
            </Button>
          ) : null
        }
      />
      <DataGate skeleton={<Skeleton className="h-96 w-full rounded-md" />}>
        <Compare products={products} />
      </DataGate>
    </>
  );
}
