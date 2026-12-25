'use client';

import { useAdminStore } from '@freshlyhub/core';
import { Badge, ButtonLink, ConfirmDialog, EmptyState, KeyValue, Rating, useToast } from '@freshlyhub/ui-web';
import { Storefront } from '@phosphor-icons/react';
import { useRef, useState, type FormEvent } from 'react';
import { inventoryLevel, prepMinutes, type AdminStore } from '@/components/catalog/extras';
import { Switch, TextField } from '@/components/catalog/fields';
import { useBusy } from '@/components/catalog/hooks';
import { ImageKeyField } from '@/components/catalog/ImagePicker';
import { MapPreview, projectLatLng } from '@/components/catalog/MapPreview';
import { SaveBar } from '@/components/catalog/SaveBar';
import { useUnsavedGuard } from '@/components/catalog/useUnsavedGuard';
import { FormSection, PageHeader, Panel } from '@/components/kit';

interface Draft {
  name: string;
  address: string;
  area: string;
  opensAt: string;
  closesAt: string;
  speciality: string;
  image: string;
  isOpen: boolean;
  prepMin: string;
}

const toDraft = (store: AdminStore): Draft => ({
  name: store.name,
  address: store.address,
  area: store.area,
  opensAt: store.opensAt,
  closesAt: store.closesAt,
  speciality: store.speciality,
  image: store.image,
  isOpen: store.isOpen,
  prepMin: String(prepMinutes(store)),
});

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.name.trim()) errors.name = 'Enter the store name.';
  if (!draft.address.trim()) errors.address = 'Enter the street address riders collect from.';
  if (!draft.area.trim()) errors.area = 'Enter the neighbourhood, for example Zoo Road.';
  if (!TIME.test(draft.opensAt)) errors.opensAt = 'Enter the opening time.';
  if (!TIME.test(draft.closesAt)) errors.closesAt = 'Enter the closing time.';
  else if (TIME.test(draft.opensAt) && draft.closesAt <= draft.opensAt) errors.closesAt = `Closing time must be later than the ${draft.opensAt} opening time.`;
  if (draft.speciality.length > 80) errors.speciality = 'Keep the speciality line to 80 characters or fewer.';
  if (!/^\d+$/.test(draft.prepMin.trim()) || Number(draft.prepMin) < 1 || Number(draft.prepMin) > 90) errors.prepMin = 'Enter a whole number of minutes from 1 to 90.';
  return errors;
}

function StoreForm({ store }: { store: AdminStore }) {
  const stores = useAdminStore((s) => s.stores);
  const products = useAdminStore((s) => s.products);
  const inventory = useAdminStore((s) => s.inventory);
  const saveStore = useAdminStore((s) => s.saveStore);
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [baseline, setBaseline] = useState<Draft>(() => toDraft(store));
  const [draft, setDraft] = useState<Draft>(baseline);
  const [submitted, setSubmitted] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, run] = useBusy();

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const { dialog: leaveDialog } = useUnsavedGuard(dirty && !saving, store.name);
  const allErrors = validate(draft);
  const errors = submitted ? allErrors : {};
  const patch = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  const productCount = products.filter((p) => p.storeId === store.id).length;
  const rows = inventory.filter((r) => r.storeId === store.id);
  const low = rows.filter((r) => inventoryLevel(r) === 'low').length;
  const out = rows.filter((r) => inventoryLevel(r) === 'out').length;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(allErrors).length > 0) {
      toast('Fix the highlighted fields before saving this store.', { tone: 'error' });
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const snapshot = draft;
    void run(() => {
      const next: AdminStore = { ...store, name: snapshot.name.trim(), address: snapshot.address.trim(), area: snapshot.area.trim(), opensAt: snapshot.opensAt, closesAt: snapshot.closesAt, speciality: snapshot.speciality.trim(), image: snapshot.image, isOpen: snapshot.isOpen, prepMin: Number(snapshot.prepMin) };
      saveStore(next);
      setBaseline(snapshot);
      setSubmitted(false);
      toast(`Store ${next.name} saved`, { tone: 'success' });
    });
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel>
          <FormSection title="Details" description="What customers and delivery partners see for this location.">
            <TextField label="Store name" value={draft.name} onChange={(e) => patch({ name: e.target.value })} error={errors.name} autoComplete="off" />
            <TextField label="Address" value={draft.address} onChange={(e) => patch({ address: e.target.value })} error={errors.address} hint="Riders navigate to this address to collect orders." autoComplete="off" />
            <TextField label="Area" value={draft.area} onChange={(e) => patch({ area: e.target.value })} error={errors.area} className="max-w-xs" autoComplete="off" />
            <TextField label="Speciality" value={draft.speciality} onChange={(e) => patch({ speciality: e.target.value })} error={errors.speciality} counter={{ used: draft.speciality.length, max: 80 }} hint="One line on what this location is best for." autoComplete="off" />
            <ImageKeyField label="Store photo" value={draft.image} onChange={(image) => patch({ image })} wide />
          </FormSection>

          <FormSection title="Hours and availability" description="Orders are accepted only while the store is open and inside its hours.">
            <div className="grid max-w-sm grid-cols-2 gap-4">
              <TextField label="Opens at" type="time" value={draft.opensAt} onChange={(e) => patch({ opensAt: e.target.value })} error={errors.opensAt} inputClassName="tabular" />
              <TextField label="Closes at" type="time" value={draft.closesAt} onChange={(e) => patch({ closesAt: e.target.value })} error={errors.closesAt} inputClassName="tabular" />
            </div>
            <Switch label="Taking orders" description="Turn this off to close the store straight away, for example during a power cut or a stock count." checked={draft.isOpen} onChange={(isOpen) => patch({ isOpen })} onLabel="Open" offLabel="Closed" />
            <TextField className="max-w-[200px]" label="Prep time" suffix="min" inputMode="numeric" value={draft.prepMin} onChange={(e) => patch({ prepMin: e.target.value })} error={errors.prepMin} hint="Minutes to pack an order before a rider can collect it." inputClassName="tabular" autoComplete="off" />
          </FormSection>
        </Panel>

        <div className="grid content-start gap-6">
          <Panel title="At this location">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone={store.kind === 'hub' ? 'dark' : 'neutral'}>{store.kind === 'hub' ? 'Hub' : 'Partner store'}</Badge>
              <Badge tone={store.isOpen ? 'success' : 'error'}>{store.isOpen ? 'Open' : 'Closed'}</Badge>
              <Rating value={store.rating} count={store.ratingCount} />
            </div>
            <KeyValue label="Products sold from here" value={productCount} />
            <KeyValue label="Stock rows" value={rows.length} />
            <KeyValue label="Low stock" value={low} />
            <KeyValue label="Out of stock" value={out} />
            <KeyValue label="Typical delivery time" value={`${store.etaMin} min`} />
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href={`/inventory?store=${encodeURIComponent(store.id)}`} variant="secondary" size="sm">
                Open inventory
              </ButtonLink>
              <ButtonLink href={`/products?store=${encodeURIComponent(store.id)}`} variant="ghost" size="sm">
                View products
              </ButtonLink>
            </div>
          </Panel>

          <MapPreview
            label={`Drawn map showing ${store.name} in ${store.area}, with the other stores marked`}
            pins={stores.map((s) => ({ id: s.id, ...projectLatLng(s.lat, s.lng), label: s.id === store.id ? (draft.name.trim() || s.name) : s.area, highlighted: s.id === store.id }))}
          />
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} saveLabel="Save store" onDiscard={() => setConfirmDiscard(true)} />

      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft(baseline);
          setSubmitted(false);
          setConfirmDiscard(false);
          toast(`Changes to ${store.name} discarded`);
        }}
        title="Discard your changes?"
        body="The form goes back to the last saved details for this store. This cannot be undone."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
      />
      {leaveDialog}
    </form>
  );
}

export function StoreEditView({ id }: { id: string }) {
  const store = useAdminStore((s) => s.stores.find((x) => x.id === id)) as AdminStore | undefined;

  if (!store) {
    return (
      <>
        <PageHeader title="Store not found" back={{ href: '/stores', label: 'Stores and hubs' }} />
        <Panel>
          <EmptyState icon={<Storefront />} title="There is no store with this address" body={`No store or hub has the id "${id}". The link may be mistyped.`} action={<ButtonLink href="/stores">Back to stores and hubs</ButtonLink>} />
        </Panel>
      </>
    );
  }

  return (
    <>
      <PageHeader title={store.name} description={`${store.kind === 'hub' ? 'FreshlyHub hub' : 'Partner store'} in ${store.area}.`} back={{ href: '/stores', label: 'Stores and hubs' }} />
      <StoreForm key={store.id} store={store} />
    </>
  );
}
