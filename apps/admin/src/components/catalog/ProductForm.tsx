'use client';

import { discountPercent, formatPrice, makeId, useAdminStore, type Product, type ProductTag } from '@freshlyhub/core';
import { Badge, Button, Checkbox, ConfirmDialog, DealTag, IconButton, Notice, ProductCard, useToast } from '@freshlyhub/ui-web';
import { Plus, Trash } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { FormSection, Panel } from '@/components/kit';
import { ALL_TAGS, DIET_LABELS, TAG_LABELS } from './extras';
import { FieldGroup, SelectField, TextAreaField, TextField } from './fields';
import { parseNumber, slugify, uniqueId, useBusy } from './hooks';
import { ImageKeyField } from './ImagePicker';
import { SaveBar } from './SaveBar';
import { saveProductWithInventory } from './store-helpers';
import { useUnsavedGuard } from './useUnsavedGuard';

interface VariantDraft {
  id: string;
  label: string;
  price: string;
  mrp: string;
  inStock: boolean;
}

interface HighlightDraft {
  key: string;
  label: string;
  value: string;
}

interface Draft {
  name: string;
  categoryId: string;
  subcategoryId: string;
  brandId: string;
  storeId: string;
  diet: Product['diet'];
  description: string;
  image: string;
  variants: VariantDraft[];
  highlights: HighlightDraft[];
  tags: ProductTag[];
  maxQty: string;
}

const MAX_NAME = 80;
const MAX_DESCRIPTION = 600;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function toDraft(product?: Product): Draft {
  if (!product) {
    return {
      name: '', categoryId: '', subcategoryId: '', brandId: '', storeId: '', diet: 'veg', description: '', image: '',
      variants: [{ id: 'v1', label: '', price: '', mrp: '', inStock: true }],
      highlights: [],
      tags: [],
      maxQty: '6',
    };
  }
  return {
    name: product.name,
    categoryId: product.categoryId,
    subcategoryId: product.subcategoryId,
    brandId: product.brandId,
    storeId: product.storeId,
    diet: product.diet,
    description: product.description,
    image: product.image,
    variants: product.variants.map((v) => ({ id: v.id, label: v.label, price: String(v.price), mrp: String(v.mrp), inStock: v.inStock })),
    highlights: product.highlights.map((h, i) => ({ key: `h${i}`, label: h.label, value: h.value })),
    tags: product.tags,
    maxQty: String(product.maxQty),
  };
}

const isMoney = (text: string) => /^\d+(\.\d{1,2})?$/.test(text.trim());

/** The one rule checked as the user types, before any save attempt. */
function priceAboveMrp(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const v of draft.variants) {
    const price = isMoney(v.price) ? Number(v.price) : undefined;
    const mrp = isMoney(v.mrp) ? Number(v.mrp) : undefined;
    if (price && mrp && price > mrp) errors[`${v.id}-price`] = `The price cannot be more than the MRP of ${formatPrice(mrp)}.`;
  }
  return errors;
}

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = draft.name.trim();
  if (!name) errors.name = 'Enter the product name.';
  else if (name.length < 2) errors.name = 'The name needs at least 2 characters.';
  else if (name.length > MAX_NAME) errors.name = `Keep the name to ${MAX_NAME} characters or fewer.`;
  if (!draft.categoryId) errors.categoryId = 'Choose a category.';
  if (!draft.subcategoryId) errors.subcategoryId = draft.categoryId ? 'Choose a subcategory.' : 'Choose a category first, then a subcategory.';
  if (!draft.brandId) errors.brandId = 'Choose a brand.';
  if (!draft.storeId) errors.storeId = 'Choose the store or hub that sells this product.';
  if (draft.description.length > MAX_DESCRIPTION) errors.description = `Keep the description to ${MAX_DESCRIPTION} characters or fewer.`;
  if (!draft.image) errors.image = 'Choose a photo. Products without one are easy to miss in the shop.';

  if (draft.variants.length === 0) errors.variants = 'Add at least one pack size. A product cannot be sold without one.';
  const labels = draft.variants.map((v) => v.label.trim().toLowerCase());
  draft.variants.forEach((v, i) => {
    const label = v.label.trim();
    if (!label) errors[`${v.id}-label`] = 'Enter the pack size, for example 500 g.';
    else if (labels.indexOf(label.toLowerCase()) !== i) errors[`${v.id}-label`] = 'Another pack size already uses this label.';
    const price = parseNumber(v.price);
    const mrp = parseNumber(v.mrp);
    if (!v.price.trim()) errors[`${v.id}-price`] = 'Enter the selling price.';
    else if (!isMoney(v.price) || !price) errors[`${v.id}-price`] = 'Enter an amount above zero, such as 45 or 45.50.';
    if (!v.mrp.trim()) errors[`${v.id}-mrp`] = 'Enter the MRP printed on the pack.';
    else if (!isMoney(v.mrp) || !mrp) errors[`${v.id}-mrp`] = 'Enter an amount above zero, such as 58 or 58.50.';
  });
  for (const [key, message] of Object.entries(priceAboveMrp(draft))) errors[key] ??= message;

  draft.highlights.forEach((h) => {
    if (!h.label.trim() || !h.value.trim()) errors[`${h.key}-row`] = 'Fill in both the label and the value, or remove this row.';
  });

  if (!/^\d+$/.test(draft.maxQty.trim()) || Number(draft.maxQty) < 1 || Number(draft.maxQty) > 50) errors.maxQty = 'Enter a whole number from 1 to 50.';
  return errors;
}

/** The add and edit form for a product. Pass no product to create a new one. */
export function ProductForm({ product }: { product?: Product }) {
  const isNew = !product;
  const categories = useAdminStore((s) => s.categories);
  const brands = useAdminStore((s) => s.brands);
  const stores = useAdminStore((s) => s.stores);
  const products = useAdminStore((s) => s.products);
  const router = useRouter();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const fileId = useId();

  const [baseline, setBaseline] = useState<Draft>(() => toDraft(product));
  const [draft, setDraft] = useState<Draft>(baseline);
  const [submitted, setSubmitted] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, run] = useBusy();
  const [upload, setUpload] = useState<{ url: string; name: string }>();
  const [uploadError, setUploadError] = useState<string>();

  useEffect(() => {
    if (!upload) return;
    return () => URL.revokeObjectURL(upload.url);
  }, [upload]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const { dialog: leaveDialog } = useUnsavedGuard(dirty && !saving, isNew ? 'this new product' : (product?.name ?? 'this product'));

  const allErrors = validate(draft);
  // Messages appear after the first save attempt, except a price above its MRP, which is flagged as it is typed.
  const errors: Record<string, string> = submitted ? allErrors : priceAboveMrp(draft);

  const patch = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));
  const patchVariant = (id: string, changes: Partial<VariantDraft>) => setDraft((d) => ({ ...d, variants: d.variants.map((v) => (v.id === id ? { ...v, ...changes } : v)) }));
  const patchHighlight = (key: string, changes: Partial<HighlightDraft>) => setDraft((d) => ({ ...d, highlights: d.highlights.map((h) => (h.key === key ? { ...h, ...changes } : h)) }));

  const addVariant = () => {
    const id = makeId('v');
    setDraft((d) => ({ ...d, variants: [...d.variants, { id, label: '', price: '', mrp: '', inStock: true }] }));
  };
  const addHighlight = () => {
    const key = makeId('h');
    setDraft((d) => ({ ...d, highlights: [...d.highlights, { key, label: '', value: '' }] }));
  };

  const category = categories.find((c) => c.id === draft.categoryId);
  const subcategories = category?.subcategories ?? [];

  const onFile = (file: File | undefined) => {
    setUploadError(undefined);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('That file is not an image. Choose a JPG, PNG or WebP file.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('That image is larger than 5 MB. Choose a smaller file.');
      return;
    }
    setUpload({ url: URL.createObjectURL(file), name: file.name });
  };

  const build = (from: Draft): Product => {
    const base = product ?? {
      id: uniqueId(slugify(from.name), products.map((p) => p.id)),
      rating: 0,
      ratingCount: 0,
      popularity: 0,
      createdAt: new Date().toISOString(),
    };
    return {
      ...base,
      name: from.name.trim(),
      categoryId: from.categoryId,
      subcategoryId: from.subcategoryId,
      brandId: from.brandId,
      storeId: from.storeId,
      diet: from.diet,
      description: from.description.trim(),
      image: from.image,
      variants: from.variants.map((v) => ({ id: v.id, label: v.label.trim(), price: Number(v.price), mrp: Number(v.mrp), inStock: v.inStock })),
      highlights: from.highlights.map((h) => ({ label: h.label.trim(), value: h.value.trim() })),
      tags: ALL_TAGS.filter((tag) => from.tags.includes(tag)),
      maxQty: Number(from.maxQty),
    };
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const count = Object.keys(allErrors).length;
    if (count > 0) {
      toast(count === 1 ? 'One field needs fixing before this product can be saved.' : `${count} fields need fixing before this product can be saved.`, { tone: 'error' });
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const snapshot = draft;
    void run(() => {
      const saved = build(snapshot);
      saveProductWithInventory(saved);
      if (isNew) {
        toast(`Product ${saved.name} added`, { tone: 'success' });
        router.replace(`/products/${saved.id}`);
      } else {
        toast(`Product ${saved.name} saved`, { tone: 'success' });
        setBaseline(snapshot);
        setSubmitted(false);
      }
    });
  };

  const previewVariants = draft.variants.map((v) => {
    const price = parseNumber(v.price) ?? 0;
    return { id: v.id, label: v.label.trim() || 'Pack size', price, mrp: Math.max(parseNumber(v.mrp) ?? price, price), inStock: v.inStock };
  });
  const preview: Product = {
    id: product?.id ?? 'preview',
    name: draft.name.trim() || 'Product name',
    categoryId: draft.categoryId,
    subcategoryId: draft.subcategoryId,
    brandId: draft.brandId,
    storeId: draft.storeId,
    image: draft.image,
    variants: previewVariants.length > 0 ? previewVariants : [{ id: 'none', label: 'Pack size', price: 0, mrp: 0, inStock: false }],
    rating: product?.rating ?? 0,
    ratingCount: product?.ratingCount ?? 0,
    tags: draft.tags,
    description: draft.description,
    highlights: [],
    diet: draft.diet,
    maxQty: Number(draft.maxQty) || 1,
    popularity: product?.popularity ?? 0,
    createdAt: product?.createdAt ?? '',
  };
  const shownVariant = preview.variants.find((v) => v.inStock) ?? preview.variants[0];

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Panel>
          <FormSection title="Basics" description="What the product is and where it sits in the shop.">
            <TextField label="Product name" value={draft.name} onChange={(e) => patch({ name: e.target.value })} error={errors.name} maxLength={MAX_NAME + 20} placeholder="Tomato, local" autoComplete="off" />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Category" value={draft.categoryId} onChange={(e) => patch({ categoryId: e.target.value, subcategoryId: '' })} error={errors.categoryId}>
                <option value="">Choose a category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </SelectField>
              <SelectField label="Subcategory" value={draft.subcategoryId} onChange={(e) => patch({ subcategoryId: e.target.value })} error={errors.subcategoryId} disabled={!category} hint={category ? undefined : 'Choose a category to see its subcategories.'}>
                <option value="">{category ? 'Choose a subcategory' : 'No category chosen'}</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </SelectField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Brand" value={draft.brandId} onChange={(e) => patch({ brandId: e.target.value })} error={errors.brandId}>
                <option value="">Choose a brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </SelectField>
              <SelectField label="Sold from" value={draft.storeId} onChange={(e) => patch({ storeId: e.target.value })} error={errors.storeId}>
                <option value="">Choose a store or hub</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </SelectField>
            </div>
            <SelectField label="Diet mark" value={draft.diet} onChange={(e) => patch({ diet: e.target.value as Product['diet'] })} hint="Shown beside the name on the product page.">
              {(Object.keys(DIET_LABELS) as Product['diet'][]).map((diet) => (
                <option key={diet} value={diet}>
                  {DIET_LABELS[diet]}
                </option>
              ))}
            </SelectField>
            <TextAreaField label="Description" value={draft.description} onChange={(e) => patch({ description: e.target.value })} error={errors.description} counter={{ used: draft.description.length, max: MAX_DESCRIPTION }} rows={4} placeholder="Where it comes from, how it tastes, what it is good for." />
          </FormSection>

          <FormSection title="Photo" description="Products use a photo from the shared photo set, picked by its key.">
            <ImageKeyField label="Product photo" value={draft.image} onChange={(image) => patch({ image })} error={errors.image} categoryId={draft.categoryId || undefined} />
            <div>
              <label htmlFor={fileId} className="mb-1.5 block text-caption text-body">
                Preview a photo from this computer
              </label>
              <input
                id={fileId}
                type="file"
                accept="image/*"
                aria-describedby={`${fileId}-note`}
                onChange={(e) => {
                  onFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="block w-full text-body-sm text-body file:mr-3 file:h-9 file:cursor-pointer file:rounded-sm file:border file:border-solid file:border-ink file:bg-canvas file:px-3.5 file:text-caption file:font-semibold file:text-ink hover:file:bg-surface-soft"
              />
              {uploadError ? (
                <p className="mt-1.5 text-caption-sm text-error" role="alert">
                  {uploadError}
                </p>
              ) : null}
              {upload ? (
                <div className="mt-3 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a local blob URL, shown only as a preview */}
                  <img src={upload.url} alt={`Local preview of ${upload.name}`} className="size-16 shrink-0 rounded-sm border border-hairline object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-body-sm text-ink">{upload.name}</p>
                    <Badge tone="warning">Preview only, not saved</Badge>
                  </div>
                  <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setUpload(undefined)}>
                    Remove preview
                  </Button>
                </div>
              ) : null}
              <Notice tone="warning" className="mt-3">
                <span id={`${fileId}-note`}>Uploading needs a backend, which this build does not have. A file chosen here is previewed in this browser only and is not saved with the product. The photo customers see is the one picked by key above.</span>
              </Notice>
            </div>
          </FormSection>

          <FormSection title="Pack sizes and prices" description="Each pack size is sold and stocked separately. The price can never be above the MRP.">
            {draft.variants.map((v, index) => {
              const price = parseNumber(v.price);
              const mrp = parseNumber(v.mrp);
              const off = price && mrp ? discountPercent({ id: v.id, label: v.label, price, mrp, inStock: v.inStock }) : 0;
              return (
                <fieldset key={v.id} className="rounded-sm border border-hairline p-3">
                  <legend className="sr-only">Pack size {index + 1}</legend>
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_112px_112px]">
                    <TextField label="Pack size" value={v.label} onChange={(e) => patchVariant(v.id, { label: e.target.value })} error={errors[`${v.id}-label`]} placeholder="500 g" autoComplete="off" />
                    <TextField label="Price" prefix={'\u20b9'} inputMode="decimal" value={v.price} onChange={(e) => patchVariant(v.id, { price: e.target.value })} error={errors[`${v.id}-price`]} inputClassName="tabular" autoComplete="off" />
                    <TextField label="MRP" prefix={'\u20b9'} inputMode="decimal" value={v.mrp} onChange={(e) => patchVariant(v.id, { mrp: e.target.value })} error={errors[`${v.id}-mrp`]} inputClassName="tabular" autoComplete="off" />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Checkbox label="In stock" checked={v.inStock} onChange={(e) => patchVariant(v.id, { inStock: e.target.checked })} className="min-h-9" />
                    <span className="text-caption-sm text-muted">
                      {price && mrp && price <= mrp ? (
                        off > 0 ? (
                          <span className="inline-flex items-center gap-1.5">
                            <DealTag percent={off} />
                            <span>
                              Customers save {formatPrice(Math.round((mrp - price) * 100) / 100)} on the MRP.
                            </span>
                          </span>
                        ) : (
                          'No discount on the MRP.'
                        )
                      ) : (
                        'Enter a price and an MRP to see the discount.'
                      )}
                    </span>
                    <IconButton label={`Remove pack size ${v.label.trim() || index + 1}`} size="sm" variant="outline" className="ml-auto" onClick={() => setDraft((d) => ({ ...d, variants: d.variants.filter((x) => x.id !== v.id) }))}>
                      <Trash className="size-4" />
                    </IconButton>
                  </div>
                </fieldset>
              );
            })}
            {errors.variants ? (
              <Notice tone="error">{errors.variants}</Notice>
            ) : null}
            <div>
              <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={addVariant}>
                Add pack size
              </Button>
              <p className="mt-2 text-caption-sm text-muted">Stock counts are kept on the Inventory page. Marking a size out of stock sets its count to zero, and marking an empty size in stock sets its count to the reorder level.</p>
            </div>
          </FormSection>

          <FormSection title="Highlights" description="Short facts shown in a table on the product page, such as source or shelf life.">
            {draft.highlights.length === 0 ? <p className="text-body-sm text-muted">No highlights yet. Add one for each fact a customer would want before buying.</p> : null}
            {draft.highlights.map((h, index) => {
              const rowError = errors[`${h.key}-row`];
              return (
                <div key={h.key}>
                  <div className="flex items-end gap-2">
                    <TextField className="w-2/5" label="Label" hideLabel={index > 0} aria-label={`Highlight ${index + 1} label`} value={h.label} onChange={(e) => patchHighlight(h.key, { label: e.target.value })} placeholder="Source" invalid={!!rowError && !h.label.trim()} autoComplete="off" />
                    <TextField className="flex-1" label="Value" hideLabel={index > 0} aria-label={`Highlight ${index + 1} value`} value={h.value} onChange={(e) => patchHighlight(h.key, { value: e.target.value })} placeholder="Barpeta, Assam" invalid={!!rowError && !h.value.trim()} autoComplete="off" />
                    <IconButton label={`Remove highlight ${h.label.trim() || index + 1}`} variant="outline" onClick={() => setDraft((d) => ({ ...d, highlights: d.highlights.filter((x) => x.key !== h.key) }))}>
                      <Trash className="size-4" />
                    </IconButton>
                  </div>
                  {rowError ? (
                    <p className="mt-1.5 text-caption-sm text-error" role="alert">
                      {rowError}
                    </p>
                  ) : null}
                </div>
              );
            })}
            <div>
              <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={addHighlight}>
                Add highlight
              </Button>
            </div>
          </FormSection>

          <FormSection title="Tags and limits" description="Tags decide which rails and filters the product appears in.">
            <FieldGroup legend="Tags" hint="The Deal tag also lists the product under Flash deals.">
              <div className="grid gap-x-4 sm:grid-cols-3">
                {ALL_TAGS.map((tag) => (
                  <Checkbox key={tag} label={TAG_LABELS[tag]} checked={draft.tags.includes(tag)} onChange={(e) => patch({ tags: e.target.checked ? [...draft.tags, tag] : draft.tags.filter((t) => t !== tag) })} className="min-h-9" />
                ))}
              </div>
            </FieldGroup>
            <TextField className="max-w-[200px]" label="Maximum quantity per order" inputMode="numeric" value={draft.maxQty} onChange={(e) => patch({ maxQty: e.target.value })} error={errors.maxQty} inputClassName="tabular" autoComplete="off" />
          </FormSection>
        </Panel>

        <aside aria-label="Customer preview" className="xl:sticky xl:top-24 xl:self-start">
          <Panel title="Customer preview" description="How the card looks in the shop.">
            <div inert className="pointer-events-none mx-auto w-[188px] pb-3">
              <ProductCard product={preview} href="#" />
            </div>
            <dl className="mt-4 grid gap-1.5 border-t border-hairline pt-4 text-caption-sm text-muted">
              <div className="flex justify-between gap-3">
                <dt>Size on the card</dt>
                <dd className="text-right text-body">{shownVariant?.label}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Pack sizes</dt>
                <dd className="tabular text-right text-body">{draft.variants.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Tags</dt>
                <dd className="text-right text-body">{draft.tags.length > 0 ? ALL_TAGS.filter((t) => draft.tags.includes(t)).map((t) => TAG_LABELS[t]).join(', ') : 'None'}</dd>
              </div>
            </dl>
            <p className="mt-3 text-caption-sm text-muted">The card shows the first pack size that is in stock. A deal tag appears from 5% off the MRP. The preview cannot be clicked.</p>
          </Panel>
        </aside>
      </div>

      <SaveBar dirty={dirty} saving={saving} saveLabel="Save product" alwaysSavable={isNew} onDiscard={() => setConfirmDiscard(true)} note={isNew ? 'Nothing entered yet.' : undefined} />

      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft(baseline);
          setSubmitted(false);
          setConfirmDiscard(false);
          toast(isNew ? 'New product form cleared' : `Changes to ${product?.name ?? 'this product'} discarded`);
        }}
        title="Discard your changes?"
        body={isNew ? 'Everything typed into this form is cleared. Nothing has been saved yet.' : 'The form goes back to the last saved version of this product. This cannot be undone.'}
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
      />
      {leaveDialog}
    </form>
  );
}
