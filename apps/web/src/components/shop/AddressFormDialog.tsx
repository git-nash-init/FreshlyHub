'use client';

import {
  SERVICE_AREAS, STORES, useAddressStore, useAuthStore, validatePhone, type Address, type AddressLabel,
} from '@freshlyhub/core';
import { Button, Checkbox, Chip, Dialog, Input, Select } from '@freshlyhub/ui-web';
import { Briefcase, House, MapPin } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

const LABELS: { value: AddressLabel; label: string; icon: typeof House }[] = [
  { value: 'home', label: 'Home', icon: House },
  { value: 'work', label: 'Work', icon: Briefcase },
  { value: 'other', label: 'Other', icon: MapPin },
];

interface AddressValues {
  label: AddressLabel;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  pincode: string;
  isDefault: boolean;
}

type AddressErrors = Partial<Record<'name' | 'phone' | 'line1' | 'pincode', string>>;

function validate(v: AddressValues): AddressErrors {
  const errors: AddressErrors = {};
  if (!v.name.trim()) errors.name = 'Enter the name of the person receiving the order.';
  else if (v.name.trim().length < 2) errors.name = 'Enter the full name, at least 2 letters.';
  const phone = validatePhone(v.phone);
  if (phone) errors.phone = phone;
  if (!v.line1.trim()) errors.line1 = 'Enter the flat or house number and the building name.';
  else if (v.line1.trim().length < 5) errors.line1 = 'Add a little more detail, such as the flat number and building.';
  if (!v.pincode) errors.pincode = 'Choose your area. We deliver only to the areas in this list.';
  return errors;
}

export interface AddressFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** Pass an address to edit it. Leave empty to add a new one. */
  address?: Address;
  /** Called with the saved address after it is stored. */
  onSaved?: (address: Address) => void;
}

/** Add or edit a delivery address. The area comes from the places FreshlyHub delivers to. */
export function AddressFormDialog({ open, onClose, address, onSaved }: AddressFormDialogProps) {
  const formId = useId();
  const [saving, setSaving] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const add = useAddressStore((s) => s.add);
  const update = useAddressStore((s) => s.update);
  const setDefault = useAddressStore((s) => s.setDefault);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const save = (values: AddressValues) => {
    if (saving) return;
    setSaving(true);
    // Stands in for the request that would save the address.
    timer.current = window.setTimeout(() => {
      const area = SERVICE_AREAS.find((a) => a.pincode === values.pincode) ?? SERVICE_AREAS[0]!;
      const store = STORES.find((s) => s.id === area.storeId) ?? STORES[0]!;
      const fields = {
        label: values.label,
        name: values.name.trim(),
        phone: values.phone,
        line1: values.line1.trim(),
        line2: values.line2.trim() || undefined,
        landmark: values.landmark.trim() || undefined,
        area: area.area,
        city: 'Guwahati',
        pincode: area.pincode,
      };
      let saved: Address;
      if (address) {
        update(address.id, fields);
        if (values.isDefault && !address.isDefault) setDefault(address.id);
        saved = { ...address, ...fields, isDefault: values.isDefault || address.isDefault };
      } else {
        saved = add({ ...fields, lat: store.lat, lng: store.lng, isDefault: values.isDefault || undefined });
      }
      setSaving(false);
      onSaved?.(saved);
      onClose();
    }, 500);
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!saving) onClose();
      }}
      title={address ? 'Edit address' : 'Add a delivery address'}
      size="md"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {address ? 'Save changes' : 'Save address'}
          </Button>
        </div>
      }
    >
      <AddressFields formId={formId} address={address} disabled={saving} onSubmit={save} />
    </Dialog>
  );
}

function AddressFields({ formId, address, disabled, onSubmit }: { formId: string; address?: Address; disabled: boolean; onSubmit: (values: AddressValues) => void }) {
  const user = useAuthStore((s) => s.user);
  const browsing = useAddressStore((s) => s.browsingArea);
  const hasAddresses = useAddressStore((s) => s.addresses.length > 0);
  const [values, setValues] = useState<AddressValues>(() => ({
    label: address?.label ?? 'home',
    name: address?.name ?? user?.name ?? '',
    phone: address?.phone ?? user?.phone ?? '',
    line1: address?.line1 ?? '',
    line2: address?.line2 ?? '',
    landmark: address?.landmark ?? '',
    pincode: address?.pincode ?? (SERVICE_AREAS.some((a) => a.pincode === browsing?.pincode) ? (browsing?.pincode ?? '') : ''),
    isDefault: address?.isDefault ?? !hasAddresses,
  }));
  const [errors, setErrors] = useState<AddressErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const change = <K extends keyof AddressValues>(key: K, value: AddressValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (submitted) setErrors(validate(next));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setSubmitted(true);
    const first = (['name', 'phone', 'line1', 'pincode'] as const).find((k) => found[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSubmit(values);
  };

  return (
    <form id={formId} onSubmit={submit} noValidate>
      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-4">
        <div role="group" aria-label="Save this address as">
          <p className="mb-1.5 text-caption text-body">Save this address as</p>
          <div className="flex flex-wrap gap-2">
            {LABELS.map(({ value, label, icon: Glyph }) => (
              <Chip key={value} selected={values.label === value} onClick={() => change('label', value)} className="max-md:h-11!">
                <Glyph className="size-4" aria-hidden="true" />
                {label}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Receiver's name" name="name" value={values.name} onChange={(e) => change('name', e.target.value)} error={errors.name} autoComplete="name" maxLength={60} />
          <Input
            label="Mobile number"
            name="phone"
            prefix="+91"
            value={values.phone}
            onChange={(e) => change('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            error={errors.phone}
            inputMode="numeric"
            autoComplete="tel-national"
            hint="The delivery partner calls this number if they cannot find you."
          />
        </div>
        <Input label="Flat, house number and building" name="line1" value={values.line1} onChange={(e) => change('line1', e.target.value)} error={errors.line1} autoComplete="address-line1" maxLength={80} />
        <Input label="Street or locality (optional)" name="line2" value={values.line2} onChange={(e) => change('line2', e.target.value)} autoComplete="address-line2" maxLength={80} />
        <Input label="Landmark (optional)" name="landmark" value={values.landmark} onChange={(e) => change('landmark', e.target.value)} maxLength={80} hint="Something nearby that is easy to spot, such as a shop or a temple." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Area" name="pincode" value={values.pincode} onChange={(e) => change('pincode', e.target.value)} error={errors.pincode}>
            <option value="">Choose your area</option>
            {SERVICE_AREAS.map((a) => (
              <option key={a.pincode} value={a.pincode}>
                {a.area}, {a.pincode}
              </option>
            ))}
          </Select>
          <Input label="City" value="Guwahati" readOnly disabled hint="We deliver in Guwahati only for now." />
        </div>
        <Checkbox label="Use this as my default address" checked={values.isDefault} disabled={!!address?.isDefault} onChange={(e) => change('isDefault', e.target.checked)} />
      </fieldset>
    </form>
  );
}
