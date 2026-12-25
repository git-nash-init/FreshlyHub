'use client';

import { discountPercent, formatPrice, useAdminStore, type Product } from '@freshlyhub/core';
import { Badge, Button, ConfirmDialog, DealTag, Dialog, EmptyState, Notice, useToast } from '@freshlyhub/ui-web';
import { Lightning, MagnifyingGlass, Plus } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { STOCK_LABELS, STOCK_TONES, stockState } from '@/components/catalog/extras';
import { TextField } from '@/components/catalog/fields';
import { useNow } from '@/components/catalog/hooks';
import { Thumb } from '@/components/catalog/ImagePicker';
import { DataTable, PageHeader, Panel, type Column } from '@/components/kit';

const bestDiscount = (product: Product) => Math.max(0, ...product.variants.map(discountPercent));
const firstVariant = (product: Product) => product.variants.find((v) => v.inStock) ?? product.variants[0];

function toLocalInput(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function countdown(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  if (days > 0) return `${days} d ${hours} h`;
  if (hours > 0) return `${hours} h ${mins} min`;
  return `${Math.max(1, mins)} min`;
}

function EndTimePanel() {
  const now = useNow(30000);
  // Preview only: starts at six hours from when the page opened.
  const [endsAt, setEndsAt] = useState(() => toLocalInput(Date.now() + 6 * 3600000));
  const end = endsAt ? new Date(endsAt).getTime() : NaN;
  const remaining = end - now;

  return (
    <Panel title="Deal end time" description="When the countdown on the deals rail reaches zero.">
      <div className="grid gap-4">
        <TextField label="Deals end at" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} error={!endsAt || Number.isNaN(end) ? 'Choose a date and time.' : undefined} inputClassName="tabular" />
        <div className="rounded-sm bg-surface-soft p-4" aria-live="polite">
          <p className="text-caption-sm text-muted">Countdown preview</p>
          {Number.isNaN(end) ? (
            <p className="mt-1 text-body-sm text-muted">No end time chosen.</p>
          ) : remaining <= 0 ? (
            <p className="mt-1 text-title-sm text-error">That time has passed. Customers would see the deals as ended.</p>
          ) : (
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-xs bg-deal px-2 py-1 text-title-sm text-deal-ink">
              <Lightning weight="fill" className="size-4" aria-hidden="true" />
              <span className="tabular">Ends in {countdown(remaining)}</span>
            </p>
          )}
        </div>
        <Notice tone="warning">The end time is a preview. The catalogue has no field for it yet, so it is kept on this page only, resets when you leave, and customers do not see it. The deal list itself is saved.</Notice>
      </div>
    </Panel>
  );
}

function ProductPicker({ products, onAdd }: { products: Product[]; onAdd: (product: Product) => void }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const candidates = products.filter((p) => !p.tags.includes('deal'));
  const shown = [...(q ? candidates.filter((p) => p.name.toLowerCase().includes(q)) : candidates)].sort((a, b) => bestDiscount(b) - bestDiscount(a) || a.name.localeCompare(b.name));

  return (
    <div>
      <TextField className="mb-3" label="Search products" hideLabel type="search" placeholder="Search products" prefix={<MagnifyingGlass className="size-4" aria-hidden="true" />} value={query} onChange={(e) => setQuery(e.target.value)} />
      {candidates.length === 0 ? (
        <p className="py-8 text-center text-body-sm text-muted">Every product in the catalogue is already a deal.</p>
      ) : shown.length === 0 ? (
        <p className="py-8 text-center text-body-sm text-muted">No product matches &quot;{query.trim()}&quot;. Check the spelling or clear the search.</p>
      ) : (
        <ul className="divide-y divide-hairline-soft">
          {shown.slice(0, 40).map((p) => {
            const off = bestDiscount(p);
            const v = firstVariant(p);
            return (
              <li key={p.id} className="flex items-center gap-3 py-2.5">
                <Thumb imageKey={p.image} categoryId={p.categoryId} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-title-sm text-ink">{p.name}</p>
                  <p className="tabular text-caption-sm text-muted">
                    {v ? `${v.label}, ${formatPrice(v.price)}` : 'No pack sizes'}
                    {off > 0 ? `, ${off}% off the MRP` : ', no discount set'}
                  </p>
                </div>
                <Button variant="secondary" size="sm" aria-label={`Add ${p.name} to flash deals`} onClick={() => onAdd(p)}>
                  Add to deals
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {shown.length > 40 ? <p className="mt-3 text-caption-sm text-muted">Showing the first 40 of {shown.length}. Search to narrow the list.</p> : null}
      <p className="mt-3 text-caption-sm text-muted">Products with the biggest discount are listed first.</p>
    </div>
  );
}

export function DealsView() {
  const products = useAdminStore((s) => s.products);
  const saveProduct = useAdminStore((s) => s.saveProduct);
  const toast = useToast();
  const [picking, setPicking] = useState(false);
  const [removing, setRemoving] = useState<Product>();

  const deals = products.filter((p) => p.tags.includes('deal'));
  const undiscounted = deals.filter((p) => bestDiscount(p) === 0).length;

  const addDeal = (product: Product) => {
    saveProduct({ ...product, tags: [...product.tags, 'deal'] });
    toast(`${product.name} added to flash deals`, { tone: 'success' });
  };

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: 'Product',
      sortValue: (p) => p.name.toLowerCase(),
      cell: (p) => (
        <span className="flex items-center gap-3">
          <Thumb imageKey={p.image} categoryId={p.categoryId} />
          <Link href={`/products/${p.id}`} className="max-w-[260px] truncate font-semibold text-ink hover:underline">
            {p.name}
          </Link>
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      sortValue: (p) => firstVariant(p)?.price ?? 0,
      cell: (p) => {
        const v = firstVariant(p);
        return v ? (
          <span className="whitespace-nowrap">
            <span className="text-ink">{formatPrice(v.price)}</span>
            {v.mrp > v.price ? <span className="ml-1.5 text-caption-sm text-muted line-through">{formatPrice(v.mrp)}</span> : null}
            <span className="block text-caption-sm text-muted">{v.label}</span>
          </span>
        ) : (
          'No pack sizes'
        );
      },
    },
    { key: 'discount', header: 'Discount', sortValue: (p) => bestDiscount(p), cell: (p) => (bestDiscount(p) > 0 ? <DealTag percent={bestDiscount(p)} /> : <Badge tone="warning">No discount set</Badge>) },
    { key: 'stock', header: 'Stock', hideBelow: 'md', sortValue: (p) => stockState(p), cell: (p) => <Badge tone={STOCK_TONES[stockState(p)]}>{STOCK_LABELS[stockState(p)]}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (p) => (
        <Button variant="ghost" size="sm" aria-label={`Remove ${p.name} from flash deals`} onClick={() => setRemoving(p)}>
          Remove from deals
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Flash deals"
        description="Products carrying the Deal tag. They appear on the deals rail and the deals page with their discount on the MRP."
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setPicking(true)}>
            Add products
          </Button>
        }
      />

      {undiscounted > 0 ? (
        <Notice tone="warning" className="mb-6">
          {undiscounted === 1 ? 'One deal has' : `${undiscounted} deals have`} no discount: the price equals the MRP, so customers see no saving. Lower the price on the product page, or remove the product from deals.
        </Notice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel flush className="self-start">
          {deals.length === 0 ? (
            <EmptyState icon={<Lightning />} title="No flash deals running" body="Add products to show them on the deals rail. Pick ones whose price is below the MRP so the saving is visible." action={<Button onClick={() => setPicking(true)}>Add products</Button>} />
          ) : (
            <DataTable label="Flash deals" rows={deals} columns={columns} rowKey={(p) => p.id} searchText={(p) => p.name} searchPlaceholder="Search deals" initialSort={{ key: 'discount', direction: 'desc' }} />
          )}
        </Panel>
        <EndTimePanel />
      </div>

      <Dialog open={picking} onClose={() => setPicking(false)} title="Add products to flash deals" description="Each product you add gets the Deal tag straight away." size="lg">
        {picking ? <ProductPicker products={products} onAdd={addDeal} /> : null}
      </Dialog>

      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(undefined)}
        onConfirm={() => {
          if (!removing) return;
          saveProduct({ ...removing, tags: removing.tags.filter((t) => t !== 'deal') });
          toast(`${removing.name} removed from flash deals`, { tone: 'success' });
          setRemoving(undefined);
        }}
        title={`Remove ${removing?.name ?? 'this product'} from flash deals?`}
        body="The product loses its Deal tag and leaves the deals rail. Its price and MRP stay as they are, and it remains on sale in the shop."
        confirmLabel="Remove from deals"
        cancelLabel="Keep in deals"
      />
    </>
  );
}
