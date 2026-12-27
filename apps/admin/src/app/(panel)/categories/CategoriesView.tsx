'use client';

import { makeId, pluralize, useAdminStore, type Category } from '@freshlyhub/core';
import { Button, ButtonLink, ConfirmDialog, Dialog, EmptyState, IconButton, Notice, cn, useToast } from '@freshlyhub/ui-web';
import * as Icons from '@phosphor-icons/react';
import { ArrowDown, ArrowUp, CaretDown, CaretRight, MagnifyingGlass, PencilSimple, Plus, SquaresFour, Trash } from '@phosphor-icons/react';
import Link from 'next/link';
import { Fragment, useState, type FormEvent } from 'react';
import { DialogActions, TextField } from '@/components/catalog/fields';
import { slugify, uniqueId, useBusy } from '@/components/catalog/hooks';
import { ImageKeyField, Thumb } from '@/components/catalog/ImagePicker';
import { moveCategory } from '@/components/catalog/store-helpers';
import { PageHeader, Panel } from '@/components/kit';

type IconComponent = React.ComponentType<{ className?: string }>;
const ICONS = Icons as unknown as Record<string, IconComponent | undefined>;
const NOT_ICONS = new Set(['IconContext', 'IconBase', 'SSR']);
const isIconName = (name: string) => /^[A-Z][A-Za-z0-9]+$/.test(name) && !NOT_ICONS.has(name) && typeof ICONS[name] === 'object';

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Found = isIconName(name) ? ICONS[name] : undefined;
  const Resolved = Found ?? Icons.Circle;
  return <Resolved className={className} />;
}

interface SubDraft {
  key: string;
  /** Present for subcategories that already exist, so products keep pointing at them. */
  id?: string;
  name: string;
}

function CategoryForm({ category, onDone }: { category?: Category; onDone: () => void }) {
  const categories = useAdminStore((s) => s.categories);
  const products = useAdminStore((s) => s.products);
  const saveCategory = useAdminStore((s) => s.saveCategory);
  const toast = useToast();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState(category?.name ?? '');
  const [shortName, setShortName] = useState(category?.shortName ?? '');
  const [blurb, setBlurb] = useState(category?.blurb ?? '');
  const [icon, setIcon] = useState(category?.icon ?? '');
  const [image, setImage] = useState(category?.image ?? '');
  const [subs, setSubs] = useState<SubDraft[]>(() => (category ? category.subcategories.map((s) => ({ key: s.id, id: s.id, name: s.name })) : [{ key: 'new-1', name: '' }]));

  const usedBy = (subId: string | undefined) => (category && subId ? products.filter((p) => p.categoryId === category.id && p.subcategoryId === subId).length : 0);

  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = 'Enter the category name.';
  else if (categories.some((c) => c.id !== category?.id && c.name.trim().toLowerCase() === name.trim().toLowerCase())) errors.name = 'Another category already has this name.';
  if (!shortName.trim()) errors.shortName = 'Enter a short name for the home screen strip.';
  else if (shortName.trim().length > 10) errors.shortName = 'Keep the short name to 10 characters so it fits under the icon.';
  if (!icon.trim()) errors.icon = 'Enter a Phosphor icon name, for example Carrot.';
  else if (!isIconName(icon.trim())) errors.icon = `There is no Phosphor icon called "${icon.trim()}". Names are case sensitive, for example Carrot, Fish or Coffee.`;
  if (!image) errors.image = 'Choose a photo for the category tile.';
  const filled = subs.filter((s) => s.name.trim());
  if (filled.length === 0) errors.subs = 'Add at least one subcategory. Every product is filed under one.';
  else if (subs.some((s) => !s.name.trim())) errors.subs = 'Name every subcategory, or remove the empty rows.';
  else if (new Set(filled.map((s) => s.name.trim().toLowerCase())).size !== filled.length) errors.subs = 'Two subcategories have the same name. Give each its own.';
  const shown = submitted ? errors : {};

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    void run(() => {
      const id = category?.id ?? uniqueId(slugify(name), categories.map((c) => c.id));
      const taken = new Set(subs.map((s) => s.id).filter((x): x is string => !!x));
      const subcategories = subs.map((s) => {
        if (s.id) return { id: s.id, name: s.name.trim() };
        const subId = uniqueId(slugify(s.name), taken);
        taken.add(subId);
        return { id: subId, name: s.name.trim() };
      });
      saveCategory({ id, slug: category?.slug ?? id, name: name.trim(), shortName: shortName.trim(), icon: icon.trim(), image, blurb: blurb.trim(), subcategories });
      toast(category ? `Category ${name.trim()} saved` : `Category ${name.trim()} added`, { tone: 'success' });
      onDone();
    });
  };

  const addSub = () => {
    const key = makeId('sub');
    setSubs((list) => [...list, { key, name: '' }]);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
        <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} error={shown.name} placeholder="Fruits & Vegetables" autoComplete="off" />
        <TextField label="Short name" value={shortName} onChange={(e) => setShortName(e.target.value)} error={shown.shortName} placeholder="Fresh" autoComplete="off" />
      </div>
      <TextField label="One-line description" value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="Picked this morning from farms around Kamrup" hint="Shown under the category name. Optional." autoComplete="off" />
      <TextField label="Icon name" value={icon} onChange={(e) => setIcon(e.target.value)} error={shown.icon} placeholder="Carrot" hint="A Phosphor icon name, written as on phosphoricons.com. The icon appears inside the field when the name is recognised." prefix={<CategoryIcon name={icon.trim()} className="size-4" />} autoComplete="off" spellCheck={false} />
      <ImageKeyField label="Category photo" value={image} onChange={setImage} error={shown.image} />

      <fieldset>
        <legend className="mb-1.5 text-caption text-body">Subcategories</legend>
        <ul className="grid gap-2">
          {subs.map((sub, index) => {
            const count = usedBy(sub.id);
            return (
              <li key={sub.key}>
                <div className="flex items-center gap-2">
                  <TextField className="flex-1" label={`Subcategory ${index + 1}`} hideLabel value={sub.name} onChange={(e) => setSubs((list) => list.map((s) => (s.key === sub.key ? { ...s, name: e.target.value } : s)))} placeholder="Fresh vegetables" invalid={!!shown.subs && !sub.name.trim()} autoComplete="off" />
                  <IconButton label={count > 0 ? `${sub.name} cannot be removed while products use it` : `Remove subcategory ${sub.name.trim() || index + 1}`} variant="outline" disabled={count > 0} onClick={() => setSubs((list) => list.filter((s) => s.key !== sub.key))}>
                    <Trash className="size-4" />
                  </IconButton>
                </div>
                {count > 0 ? <p className="mt-1 text-caption-sm text-muted">{pluralize(count, 'product')} filed here, so it cannot be removed. Move them to another subcategory first.</p> : null}
              </li>
            );
          })}
        </ul>
        {shown.subs ? (
          <p className="mt-1.5 text-caption-sm text-error" role="alert">
            {shown.subs}
          </p>
        ) : null}
        <Button variant="secondary" size="sm" className="mt-3" icon={<Plus className="size-4" />} onClick={addSub}>
          Add subcategory
        </Button>
      </fieldset>

      <DialogActions>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {category ? 'Save category' : 'Add category'}
        </Button>
      </DialogActions>
    </form>
  );
}

export function CategoriesView() {
  const categories = useAdminStore((s) => s.categories);
  const products = useAdminStore((s) => s.products);
  const deleteCategory = useAdminStore((s) => s.deleteCategory);
  const toast = useToast();
  const [busy, run] = useBusy();

  const [expanded, setExpanded] = useState<string[]>([]);
  const [editing, setEditing] = useState<Category | 'new'>();
  const [deleting, setDeleting] = useState<Category>();
  const [blocked, setBlocked] = useState<Category>();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const shown = categories.map((category, index) => ({ category, index })).filter(({ category }) => !q || `${category.name} ${category.shortName} ${category.subcategories.map((s) => s.name).join(' ')}`.toLowerCase().includes(q));

  const countIn = (categoryId: string, subId?: string) => products.filter((p) => p.categoryId === categoryId && (!subId || p.subcategoryId === subId)).length;
  const toggle = (id: string) => setExpanded((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const move = (index: number, delta: number) => {
    const category = categories[index];
    if (!category) return;
    moveCategory(index, delta);
    toast(`${category.name} moved to position ${index + delta + 1} of ${categories.length}`, { tone: 'success' });
  };

  return (
    <>
      <PageHeader
        title="Categories"
        description="The aisles of the shop, in the order customers see them. Each category holds subcategories, and every product is filed under one."
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing('new')}>
            Add category
          </Button>
        }
      />

      <Panel flush>
        {categories.length === 0 ? (
          <EmptyState icon={<SquaresFour />} title="No categories yet" body="Add a category before adding products. Products cannot be saved without one." action={<Button onClick={() => setEditing('new')}>Add category</Button>} />
        ) : (
          <>
          <div className="flex flex-wrap items-center gap-3 border-b border-hairline px-4 py-3 md:px-5">
            <TextField className="w-full md:max-w-xs" label="Search categories" hideLabel type="search" placeholder="Search categories and subcategories" prefix={<MagnifyingGlass className="size-4" aria-hidden="true" />} value={query} onChange={(e) => setQuery(e.target.value)} />
            {q ? <span className="text-caption text-muted">Reordering is paused while a search is active.</span> : null}
          </div>
          <div className="overflow-x-auto">
            <table className="fh-stack w-full min-w-[640px] border-collapse text-left text-body-sm" aria-label="Categories">
              <thead>
                <tr className="border-b border-hairline text-caption text-muted">
                  <th scope="col" className="w-24 px-5 py-3 font-medium">
                    Order
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Category
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    Subcategories
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    Products
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ category, index }) => {
                  const open = expanded.includes(category.id);
                  const total = countIn(category.id);
                  return (
                    <Fragment key={category.id}>
                      <tr className={cn('border-b border-hairline-soft', open && 'bg-surface-soft')}>
                        <td data-label="Order" className="px-5 py-3 align-middle">
                          <span className="inline-flex items-center gap-1">
                            <span className="tabular w-5 text-caption text-muted">{index + 1}</span>
                            <IconButton label={`Move ${category.name} up`} size="sm" disabled={index === 0 || !!q} onClick={() => move(index, -1)}>
                              <ArrowUp className="size-4" />
                            </IconButton>
                            <IconButton label={`Move ${category.name} down`} size="sm" disabled={index === categories.length - 1 || !!q} onClick={() => move(index, 1)}>
                              <ArrowDown className="size-4" />
                            </IconButton>
                          </span>
                        </td>
                        <td data-cell="title" className="px-5 py-3 align-middle">
                          <button type="button" aria-expanded={open} aria-controls={`subs-${category.id}`} onClick={() => toggle(category.id)} className="flex w-full items-center gap-3 rounded-sm text-left">
                            {open ? <CaretDown className="size-4 shrink-0 text-muted" aria-hidden="true" /> : <CaretRight className="size-4 shrink-0 text-muted" aria-hidden="true" />}
                            <Thumb imageKey={category.image} categoryId={category.id} />
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5 font-semibold text-ink">
                                <CategoryIcon name={category.icon} className="size-4 shrink-0" />
                                {category.name}
                              </span>
                              <span className="block max-w-[320px] truncate text-caption-sm text-muted">{category.blurb || `Shown as "${category.shortName}" on the home screen`}</span>
                            </span>
                          </button>
                        </td>
                        <td data-label="Subcategories" className="tabular px-5 py-3 text-right align-middle text-body">{category.subcategories.length}</td>
                        <td data-label="Products" className="tabular px-5 py-3 text-right align-middle text-body">
                          {total > 0 ? (
                            <Link href={`/products?category=${encodeURIComponent(category.id)}`} className="inline-block underline underline-offset-2 hover:text-ink pointer-coarse:-m-2.5 pointer-coarse:p-2.5" aria-label={`${pluralize(total, 'product')} in ${category.name}`}>
                              {total}
                            </Link>
                          ) : (
                            0
                          )}
                        </td>
                        <td data-cell="actions" className="px-5 py-3 text-right align-middle">
                          <span className="inline-flex items-center gap-0.5">
                            <IconButton label={`Edit ${category.name}`} size="sm" onClick={() => setEditing(category)}>
                              <PencilSimple className="size-4" />
                            </IconButton>
                            <IconButton label={`Delete ${category.name}`} size="sm" onClick={() => (total > 0 ? setBlocked(category) : setDeleting(category))}>
                              <Trash className="size-4" />
                            </IconButton>
                          </span>
                        </td>
                      </tr>
                      {open ? (
                        <tr id={`subs-${category.id}`} className="border-b border-hairline-soft bg-surface-soft">
                          <td />
                          <td colSpan={4} data-cell="full" className="px-5 pb-4 pt-0">
                            <ul className="grid gap-1.5 border-l-2 border-hairline pl-4 sm:grid-cols-2">
                              {category.subcategories.map((sub) => (
                                <li key={sub.id} className="flex items-baseline justify-between gap-3 text-body-sm text-body">
                                  <span>{sub.name}</span>
                                  <span className="tabular text-caption-sm text-muted">{pluralize(countIn(category.id, sub.id), 'product')}</span>
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            {shown.length === 0 ? (
              <div className="px-5 py-12 text-center text-body-sm text-muted">
                No category or subcategory matches &quot;{query.trim()}&quot;. Check the spelling, or{' '}
                <button type="button" className="font-semibold text-ink underline underline-offset-2" onClick={() => setQuery('')}>
                  clear the search
                </button>
                .
              </div>
            ) : null}
          </div>
          </>
        )}
      </Panel>

      <Dialog open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Add category' : `Edit ${editing?.name ?? 'category'}`} size="lg">
        {editing ? <CategoryForm key={editing === 'new' ? 'new' : editing.id} category={editing === 'new' ? undefined : editing} onDone={() => setEditing(undefined)} /> : null}
      </Dialog>

      <Dialog
        open={!!blocked}
        onClose={() => setBlocked(undefined)}
        title={`${blocked?.name ?? 'This category'} cannot be deleted yet`}
        size="sm"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setBlocked(undefined)}>
              Close
            </Button>
            {blocked ? <ButtonLink href={`/products?category=${encodeURIComponent(blocked.id)}`}>View its products</ButtonLink> : null}
          </div>
        }
      >
        {blocked ? (
          <Notice tone="warning">
            {pluralize(countIn(blocked.id), 'product is', 'products are')} still filed under {blocked.name}. Deleting it now would leave them without a category in the shop. Move or delete those products first, then delete the category.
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
            deleteCategory(target.id);
            setDeleting(undefined);
            toast(`Category ${target.name} deleted`, { tone: 'success' });
          });
        }}
        title={`Delete ${deleting?.name ?? 'this category'}?`}
        body="The category and its subcategories are removed from the shop. No products use it. This cannot be undone."
        confirmLabel="Delete category"
        cancelLabel="Keep category"
        destructive
      />
    </>
  );
}
