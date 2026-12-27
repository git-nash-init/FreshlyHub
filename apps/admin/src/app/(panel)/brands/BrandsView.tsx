'use client';

import { pluralize, useAdminStore, type Brand } from '@freshlyhub/core';
import { Badge, Button, ButtonLink, Checkbox, ConfirmDialog, Dialog, EmptyState, IconButton, Notice, useToast } from '@freshlyhub/ui-web';
import { PencilSimple, Plus, Tag, Trash } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { DialogActions, TextField } from '@/components/catalog/fields';
import { slugify, uniqueId, useBusy } from '@/components/catalog/hooks';
import { DataTable, PageHeader, Panel, type Column } from '@/components/kit';

function BrandForm({ brand, onDone }: { brand?: Brand; onDone: () => void }) {
  const brands = useAdminStore((s) => s.brands);
  const saveBrand = useAdminStore((s) => s.saveBrand);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState(brand?.name ?? '');
  const [origin, setOrigin] = useState(brand?.origin ?? '');
  const [isLocal, setIsLocal] = useState(brand?.isLocal ?? true);

  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = 'Enter the brand name.';
  else if (brands.some((b) => b.id !== brand?.id && b.name.trim().toLowerCase() === name.trim().toLowerCase())) errors.name = 'Another brand already has this name.';
  if (!origin.trim()) errors.origin = 'Enter where the brand is from, for example Jorhat, Assam.';
  const shown = submitted ? errors : {};

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    void run(() => {
      saveBrand({ id: brand?.id ?? uniqueId(slugify(name), brands.map((b) => b.id)), name: name.trim(), origin: origin.trim(), isLocal });
      toast(brand ? `Brand ${name.trim()} saved` : `Brand ${name.trim()} added`, { tone: 'success' });
      onDone();
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <TextField label="Brand name" value={name} onChange={(e) => setName(e.target.value)} error={shown.name} placeholder="Luit Tea Co." autoComplete="off" />
      <TextField label="Origin" value={origin} onChange={(e) => setOrigin(e.target.value)} error={shown.origin} placeholder="Jorhat, Assam" hint="Shown on product pages as the source." autoComplete="off" />
      <Checkbox label="This is a local brand from Assam or the North East" checked={isLocal} onChange={(e) => setIsLocal(e.target.checked)} />
      <DialogActions>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {brand ? 'Save brand' : 'Add brand'}
        </Button>
      </DialogActions>
    </form>
  );
}

export function BrandsView() {
  const brands = useAdminStore((s) => s.brands);
  const products = useAdminStore((s) => s.products);
  const deleteBrand = useAdminStore((s) => s.deleteBrand);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [editing, setEditing] = useState<Brand | 'new'>();
  const [deleting, setDeleting] = useState<Brand>();
  const [blocked, setBlocked] = useState<Brand>();

  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.brandId, (counts.get(p.brandId) ?? 0) + 1);
  const countOf = (id: string) => counts.get(id) ?? 0;

  const columns: Column<Brand>[] = [
    { key: 'name', header: 'Brand', sortValue: (b) => b.name.toLowerCase(), cell: (b) => <span className="font-semibold text-ink">{b.name}</span> },
    { key: 'origin', header: 'Origin', sortValue: (b) => b.origin.toLowerCase(), cell: (b) => b.origin },
    { key: 'local', header: 'Type', hideBelow: 'md', sortValue: (b) => (b.isLocal ? 0 : 1), cell: (b) => <Badge tone={b.isLocal ? 'success' : 'neutral'}>{b.isLocal ? 'Local' : 'National'}</Badge> },
    {
      key: 'products',
      header: 'Products',
      align: 'right',
      sortValue: (b) => countOf(b.id),
      cell: (b) =>
        countOf(b.id) > 0 ? (
          <Link href={`/products?brand=${encodeURIComponent(b.id)}`} className="inline-block underline underline-offset-2 hover:text-ink pointer-coarse:-m-2.5 pointer-coarse:p-2.5" aria-label={`${pluralize(countOf(b.id), 'product')} from ${b.name}`}>
            {countOf(b.id)}
          </Link>
        ) : (
          0
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (b) => (
        <span className="inline-flex items-center gap-0.5">
          <IconButton label={`Edit ${b.name}`} size="sm" onClick={() => setEditing(b)}>
            <PencilSimple className="size-4" />
          </IconButton>
          <IconButton label={`Delete ${b.name}`} size="sm" onClick={() => (countOf(b.id) > 0 ? setBlocked(b) : setDeleting(b))}>
            <Trash className="size-4" />
          </IconButton>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Brands"
        description="The makers and house labels behind the catalogue. Customers can filter the shop by brand."
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing('new')}>
            Add brand
          </Button>
        }
      />

      <Panel flush>
        {brands.length === 0 ? (
          <EmptyState icon={<Tag />} title="No brands yet" body="Add a brand before adding products. Every product belongs to one." action={<Button onClick={() => setEditing('new')}>Add brand</Button>} />
        ) : (
          <DataTable label="Brands" rows={brands} columns={columns} rowKey={(b) => b.id} searchText={(b) => `${b.name} ${b.origin}`} searchPlaceholder="Search brands" initialSort={{ key: 'name', direction: 'asc' }} />
        )}
      </Panel>

      <Dialog open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Add brand' : `Edit ${editing?.name ?? 'brand'}`} size="sm">
        {editing ? <BrandForm key={editing === 'new' ? 'new' : editing.id} brand={editing === 'new' ? undefined : editing} onDone={() => setEditing(undefined)} /> : null}
      </Dialog>

      <Dialog
        open={!!blocked}
        onClose={() => setBlocked(undefined)}
        title={`${blocked?.name ?? 'This brand'} cannot be deleted yet`}
        size="sm"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setBlocked(undefined)}>
              Close
            </Button>
            {blocked ? <ButtonLink href={`/products?brand=${encodeURIComponent(blocked.id)}`}>View its products</ButtonLink> : null}
          </div>
        }
      >
        {blocked ? (
          <Notice tone="warning">
            {pluralize(countOf(blocked.id), 'product still carries', 'products still carry')} the {blocked.name} brand. Deleting it now would leave them without a brand in the shop. Move those products to another brand or delete them first.
          </Notice>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = deleting;
          if (!target) return;
          void run(() => {
            deleteBrand(target.id);
            setDeleting(undefined);
            toast(`Brand ${target.name} deleted`, { tone: 'success' });
          });
        }}
        title={`Delete ${deleting?.name ?? 'this brand'}?`}
        body="The brand is removed from the catalogue and from the brand filter in the shop. No products use it. This cannot be undone."
        confirmLabel="Delete brand"
        cancelLabel="Keep brand"
        destructive
      />
    </>
  );
}
