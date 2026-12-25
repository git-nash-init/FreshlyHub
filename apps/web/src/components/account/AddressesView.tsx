'use client';

import { SERVICE_AREAS, findServiceArea, formatPhone, useAddressStore, useAuthStore, validatePhone, validatePincode, type Address, type AddressLabel } from '@freshlyhub/core';
import { Badge, Button, Card, Checkbox, ConfirmDialog, Dialog, EmptyState, Input, Select, cn, useToast } from '@freshlyhub/ui-web';
import { Briefcase, House, MapPin, PencilSimple, Plus, Trash, type Icon } from '@phosphor-icons/react';
import { useId, useState, type FormEvent } from 'react';
import { formatAddress } from './order-parts';
import { AccountPage } from './shared';

const LABELS: { value: AddressLabel; label: string; icon: Icon }[] = [
  { value: 'home', label: 'Home', icon: House },
  { value: 'work', label: 'Work', icon: Briefcase },
  { value: 'other', label: 'Other', icon: MapPin },
];
const labelMeta = (value: AddressLabel) => LABELS.find((l) => l.value === value) ?? LABELS[2];

interface Draft {
  label: AddressLabel;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  area: string;
  pincode: string;
  isDefault: boolean;
}
type Errors = Partial<Record<keyof Draft, string>>;

function validate(d: Draft): Errors {
  const errors: Errors = {};
  if (d.name.trim().length < 2) errors.name = 'Enter the name of the person receiving the order.';
  errors.phone = validatePhone(d.phone);
  if (d.line1.trim().length < 5) errors.line1 = 'Enter the flat or house number and building name.';
  if (!d.area) errors.area = 'Choose your area. We deliver only to the areas listed.';
  const pinError = validatePincode(d.pincode);
  if (pinError) errors.pincode = pinError;
  else {
    const served = findServiceArea(d.pincode);
    const chosen = SERVICE_AREAS.find((a) => a.area === d.area);
    if (!served) errors.pincode = `We do not deliver to ${d.pincode.trim()} yet. Use the pincode of one of the listed areas.`;
    else if (chosen && served.area !== chosen.area) errors.pincode = `${chosen.area} uses pincode ${chosen.pincode}. ${d.pincode.trim()} is ${served.area}.`;
  }
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Errors;
}

function AddressForm({ address, onDone }: { address?: Address; onDone: () => void }) {
  const toast = useToast();
  const formId = useId();
  const user = useAuthStore((s) => s.user);
  const isFirst = useAddressStore((s) => s.addresses.length === 0);
  const [draft, setDraft] = useState<Draft>({
    label: address?.label ?? 'home',
    name: address?.name ?? user?.name ?? '',
    phone: address?.phone ?? user?.phone ?? '',
    line1: address?.line1 ?? '',
    line2: address?.line2 ?? '',
    landmark: address?.landmark ?? '',
    area: address?.area ?? '',
    pincode: address?.pincode ?? '',
    isDefault: address?.isDefault ?? isFirst,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next = validate(draft);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const firstInvalid = (Object.keys(draft) as (keyof Draft)[]).find((k) => next[k]);
      if (firstInvalid) document.getElementById(`${formId}-${firstInvalid}`)?.focus();
      return;
    }
    setBusy(true);
    window.setTimeout(() => {
      const store = useAddressStore.getState();
      const fields = {
        label: draft.label,
        name: draft.name.trim(),
        phone: draft.phone.replace(/\D/g, '').slice(-10),
        line1: draft.line1.trim(),
        line2: draft.line2.trim() || undefined,
        landmark: draft.landmark.trim() || undefined,
        area: draft.area,
        city: 'Guwahati',
        pincode: draft.pincode.trim(),
      };
      if (address) {
        store.update(address.id, fields);
        if (draft.isDefault && !address.isDefault) store.setDefault(address.id);
        toast('Address updated.', { tone: 'success' });
      } else {
        // No geocoder in this build: new addresses take the city centre until the pin is set at checkout.
        store.add({ ...fields, lat: 26.16, lng: 91.78, isDefault: draft.isDefault });
        toast('Address saved.', { tone: 'success' });
      }
      onDone();
    }, 600);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-1.5 text-caption text-body">Save as</legend>
        <div className="flex flex-wrap gap-2">
          {LABELS.map((l) => (
            <label key={l.value} className={cn('flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-caption transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink', draft.label === l.value ? 'border-ink bg-ink text-canvas' : 'border-hairline text-ink hover:border-ink')}>
              <input type="radio" name="address-label" value={l.value} checked={draft.label === l.value} onChange={() => set('label', l.value)} className="sr-only" />
              <l.icon className="size-4" aria-hidden="true" />
              {l.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input id={`${formId}-name`} label="Receiver's name" autoComplete="name" value={draft.name} maxLength={60} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <Input id={`${formId}-phone`} label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" value={draft.phone} maxLength={10} error={errors.phone} onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))} />
      </div>
      <Input id={`${formId}-line1`} label="Flat or house number, building" autoComplete="address-line1" value={draft.line1} maxLength={80} error={errors.line1} onChange={(e) => set('line1', e.target.value)} />
      <Input id={`${formId}-line2`} label="Street or bylane (optional)" autoComplete="address-line2" value={draft.line2} maxLength={80} onChange={(e) => set('line2', e.target.value)} />
      <Input id={`${formId}-landmark`} label="Landmark (optional)" value={draft.landmark} maxLength={80} hint="Something a delivery partner can spot from the road." onChange={(e) => set('landmark', e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id={`${formId}-area`}
          label="Area"
          value={draft.area}
          error={errors.area}
          onChange={(e) => {
            const area = SERVICE_AREAS.find((a) => a.area === e.target.value);
            setDraft((d) => ({ ...d, area: e.target.value, pincode: area?.pincode ?? d.pincode }));
            setErrors((x) => ({ ...x, area: undefined, pincode: undefined }));
          }}
        >
          <option value="">Choose an area</option>
          {SERVICE_AREAS.map((a) => (
            <option key={a.pincode} value={a.area}>
              {a.area}
            </option>
          ))}
        </Select>
        <Input id={`${formId}-pincode`} label="Pincode" inputMode="numeric" autoComplete="postal-code" value={draft.pincode} maxLength={6} error={errors.pincode} hint="Filled in when you choose an area." onChange={(e) => set('pincode', e.target.value.replace(/\D/g, ''))} />
      </div>
      <p className="text-caption-sm text-muted">City: Guwahati, Assam</p>
      <Checkbox label="Use as my default address" checked={draft.isDefault} disabled={address?.isDefault || isFirst} onChange={(e) => set('isDefault', e.target.checked)} />
      {address?.isDefault ? <p className="-mt-3 text-caption-sm text-muted">This is your default. To change it, set another address as default.</p> : null}

      <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onDone} disabled={busy}>
          Discard
        </Button>
        <Button type="submit" loading={busy}>
          Save address
        </Button>
      </div>
    </form>
  );
}

function AddressCard({ address, onEdit, onDelete }: { address: Address; onEdit: () => void; onDelete: () => void }) {
  const toast = useToast();
  const meta = labelMeta(address.label);
  const area = findServiceArea(address.pincode);
  return (
    <Card as="li" className="flex flex-col p-4">
      <div className="flex items-center gap-2">
        <meta.icon className="size-5 text-body" aria-hidden="true" />
        <h2 className="text-title-md text-ink">{meta.label}</h2>
        {address.isDefault ? <Badge tone="success">Default</Badge> : null}
      </div>
      <p className="mt-2 text-title-sm text-ink">{address.name}</p>
      <p className="mt-0.5 text-body-sm text-body">{formatAddress(address)}</p>
      <p className="tabular mt-0.5 text-body-sm text-muted">{formatPhone(address.phone)}</p>
      <p className="mt-2 text-caption-sm text-muted">{area ? `Delivery in about ${area.etaMin} min` : 'Outside our delivery area right now'}</p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button variant="secondary" onClick={onEdit} icon={<PencilSimple className="size-4" aria-hidden="true" />} aria-label={`Edit ${meta.label} address`}>
          Edit
        </Button>
        {!address.isDefault ? (
          <Button
            variant="ghost"
            aria-label={`Set ${meta.label} address as default`}
            onClick={() => {
              useAddressStore.getState().setDefault(address.id);
              toast(`${meta.label} is now your default address.`, { tone: 'success' });
            }}
          >
            Set as default
          </Button>
        ) : null}
        <Button variant="danger" onClick={onDelete} icon={<Trash className="size-4" aria-hidden="true" />} aria-label={`Delete ${meta.label} address`}>
          Delete
        </Button>
      </div>
    </Card>
  );
}

function Addresses({ onAdd, editing, setEditing }: { onAdd: () => void; editing: Address | 'new' | null; setEditing: (a: Address | 'new' | null) => void }) {
  const toast = useToast();
  const addresses = useAddressStore((s) => s.addresses);
  const [deleting, setDeleting] = useState<Address | null>(null);
  const sorted = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  return (
    <>
      {sorted.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MapPin />}
            title="No saved addresses"
            body="Save an address once and choose it at checkout in one tap."
            action={
              <Button onClick={onAdd} icon={<Plus className="size-4" aria-hidden="true" />}>
                Add address
              </Button>
            }
          />
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {sorted.map((address) => (
            <AddressCard key={address.id} address={address} onEdit={() => setEditing(address)} onDelete={() => setDeleting(address)} />
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing && editing !== 'new' ? 'Edit address' : 'Add address'} description="We deliver across ten areas of Guwahati." size="lg">
        {editing !== null ? <AddressForm key={editing === 'new' ? 'new' : editing.id} address={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} /> : null}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          useAddressStore.getState().remove(deleting.id);
          toast('Address deleted.');
          setDeleting(null);
        }}
        destructive
        title={deleting ? `Delete ${labelMeta(deleting.label).label} address?` : 'Delete address?'}
        confirmLabel="Delete address"
        cancelLabel="Keep address"
        body={
          deleting ? (
            <>
              <p>
                &quot;{deleting.name}, {formatAddress(deleting)}&quot; will be removed from your account and from checkout.
              </p>
              <p className="mt-2">{deleting.isDefault && addresses.length > 1 ? 'It is your default, so another saved address becomes the default. ' : ''}Orders already placed to this address are not affected.</p>
            </>
          ) : null
        }
      />
    </>
  );
}

export function AddressesView() {
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const count = useAddressStore((s) => s.addresses.length);
  return (
    <AccountPage
      title="Addresses"
      description="Saved places for delivery. Your default is chosen first at checkout."
      rows={2}
      rowClassName="h-44"
      actions={
        count > 0 ? (
          <Button onClick={() => setEditing('new')} icon={<Plus className="size-4" aria-hidden="true" />}>
            Add address
          </Button>
        ) : null
      }
    >
      <Addresses onAdd={() => setEditing('new')} editing={editing} setEditing={setEditing} />
    </AccountPage>
  );
}
