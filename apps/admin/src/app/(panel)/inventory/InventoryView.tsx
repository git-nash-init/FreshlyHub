'use client';

import { useAdminStore, type InventoryRow, type Product, type ProductVariant } from '@freshlyhub/core';
import { Badge, Button, ButtonLink, EmptyState, Tabs, useToast } from '@freshlyhub/ui-web';
import { DownloadSimple, MagnifyingGlass, Stack } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { downloadCsv } from '@/components/catalog/csv';
import { LEVEL_LABELS, LEVEL_TONES, inventoryLevel, type InventoryLevel } from '@/components/catalog/extras';
import { InlineNumber, TextField } from '@/components/catalog/fields';
import { todayIso } from '@/components/catalog/hooks';
import { Thumb } from '@/components/catalog/ImagePicker';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';

interface StockLine {
  row: InventoryRow;
  product: Product;
  variant: ProductVariant;
  level: InventoryLevel;
}

type TabValue = 'all' | 'low' | 'out';

export function InventoryView({ initialStore }: { initialStore?: string }) {
  const stores = useAdminStore((s) => s.stores);
  const products = useAdminStore((s) => s.products);
  const inventory = useAdminStore((s) => s.inventory);
  const setInventory = useAdminStore((s) => s.setInventory);
  const toast = useToast();

  const [storeId, setStoreId] = useState(() => (initialStore && stores.some((s) => s.id === initialStore) ? initialStore : (stores[0]?.id ?? '')));
  const [tab, setTab] = useState<TabValue>('all');
  const [query, setQuery] = useState('');

  const store = stores.find((s) => s.id === storeId);
  const productById = new Map(products.map((p) => [p.id, p]));

  const storeLines: StockLine[] = [];
  for (const row of inventory) {
    if (row.storeId !== storeId) continue;
    const product = productById.get(row.productId);
    const variant = product?.variants.find((v) => v.id === row.variantId);
    if (product && variant) storeLines.push({ row, product, variant, level: inventoryLevel(row) });
  }
  const lowCount = storeLines.filter((l) => l.level === 'low').length;
  const outCount = storeLines.filter((l) => l.level === 'out').length;

  const q = query.trim().toLowerCase();
  const lines = storeLines.filter((l) => (tab === 'all' || l.level === tab) && (!q || `${l.product.name} ${l.variant.label}`.toLowerCase().includes(q)));

  const exportCsv = () => {
    if (!store) return;
    const sorted = [...lines].sort((a, b) => a.product.name.localeCompare(b.product.name));
    downloadCsv(
      `inventory-${store.id}-${todayIso()}.csv`,
      ['Store', 'Product', 'Pack size', 'Stock', 'Reorder level', 'Status'],
      sorted.map((l) => [store.name, l.product.name, l.variant.label, l.row.stock, l.row.reorderLevel, LEVEL_LABELS[l.level]]),
    );
    toast(`Exported ${sorted.length} stock ${sorted.length === 1 ? 'row' : 'rows'} for ${store.name}`, { tone: 'success' });
  };

  const columns: Column<StockLine>[] = [
    {
      key: 'product',
      header: 'Product',
      sortValue: (l) => l.product.name.toLowerCase(),
      cell: (l) => (
        <span className="flex items-center gap-3">
          <Thumb imageKey={l.product.image} categoryId={l.product.categoryId} />
          <Link href={`/products/${l.product.id}`} className="max-w-[280px] truncate font-semibold text-ink hover:underline">
            {l.product.name}
          </Link>
        </span>
      ),
    },
    { key: 'pack', header: 'Pack size', cell: (l) => l.variant.label },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      sortValue: (l) => l.row.stock,
      cell: (l) => (
        <InlineNumber
          label={`Stock for ${l.product.name}, ${l.variant.label}`}
          value={l.row.stock}
          max={9999}
          onCommit={(next) => {
            if (next === undefined) return;
            setInventory(l.row.productId, l.row.variantId, next);
            toast(`Stock for ${l.product.name} (${l.variant.label}) set to ${next}`, { tone: 'success' });
          }}
        />
      ),
    },
    { key: 'reorder', header: 'Reorder at', align: 'right', hideBelow: 'md', sortValue: (l) => l.row.reorderLevel, cell: (l) => l.row.reorderLevel },
    { key: 'status', header: 'Status', sortValue: (l) => (l.level === 'out' ? 0 : l.level === 'low' ? 1 : 2), cell: (l) => <Badge tone={LEVEL_TONES[l.level]}>{LEVEL_LABELS[l.level]}</Badge> },
  ];

  if (stores.length === 0) {
    return (
      <>
        <PageHeader title="Inventory" description="Stock held at each store and hub." />
        <Panel>
          <EmptyState icon={<Stack />} title="No stores to hold stock" body="Stock is counted per store. There are no stores in this workspace, so there is nothing to show. Resetting the demo data in Settings restores the sample stores." action={<ButtonLink href="/settings">Open settings</ButtonLink>} />
        </Panel>
      </>
    );
  }

  const emptyMessage = q
    ? `No stock rows match "${query.trim()}". Check the spelling or clear the search.`
    : tab === 'low'
      ? 'Nothing is running low at this store.'
      : tab === 'out'
        ? 'Nothing is out of stock at this store.'
        : 'No products are stocked at this store yet. Products appear here once they are sold from it.';

  return (
    <>
      <PageHeader
        title="Inventory"
        description="Stock held at each store and hub, one row per pack size. Type a new count and press Enter, or move to the next field, to save it."
        actions={
          <>
            <FilterSelect label="Store" value={storeId} onChange={setStoreId} options={stores.map((s) => ({ value: s.id, label: s.name }))} />
            <Button variant="secondary" icon={<DownloadSimple className="size-4" />} disabled={lines.length === 0} onClick={exportCsv}>
              Export CSV
            </Button>
          </>
        }
      />

      <Panel flush>
        <Tabs<TabValue>
          label="Stock level"
          className="px-5"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'all', label: 'All stock', count: storeLines.length },
            { value: 'low', label: 'Low stock', count: lowCount },
            { value: 'out', label: 'Out of stock', count: outCount },
          ]}
        />
        <DataTable
          label={`Stock at ${store?.name ?? 'this store'}`}
          rows={lines}
          columns={columns}
          rowKey={(l) => `${l.row.productId}:${l.row.variantId}`}
          initialSort={{ key: 'product', direction: 'asc' }}
          pageSize={15}
          toolbar={
            <>
              <TextField className="col-span-2 w-full md:max-w-xs" label="Search stock" hideLabel type="search" placeholder="Search products or pack sizes" prefix={<MagnifyingGlass className="size-4" aria-hidden="true" />} value={query} onChange={(e) => setQuery(e.target.value)} />
              <span className="tabular col-span-2 text-caption text-muted md:ml-auto">
                {lines.length} {lines.length === 1 ? 'row' : 'rows'}
              </span>
            </>
          }
          empty={emptyMessage}
        />
      </Panel>
      <p className="mt-3 text-caption-sm text-muted">A pack size is Low when its count is at or below the reorder level, and Out at zero. Setting a count to zero also marks that size out of stock in the shop. The CSV contains the rows listed above, across all pages.</p>
    </>
  );
}
