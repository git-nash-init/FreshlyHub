'use client';

import { SERVICE_AREAS, formatPhone, validatePhone, validateRequired } from '@freshlyhub/core';
import { Button, Checkbox, Input, Select } from '@freshlyhub/ui-web';
import { FormErrorSummary, FormSuccess } from './FormSuccess';
import { digitsOnly, useSiteForm } from './useSiteForm';

const VEHICLES = [
  ['bicycle', 'Bicycle'],
  ['e_bike', 'E-bike'],
  ['scooter', 'Scooter'],
  ['motorbike', 'Motorbike'],
] as const;

const HOURS = [
  ['full', 'Most days, 8 hours or more'],
  ['part', 'Most days, 3 to 5 hours'],
  ['weekend', 'Weekends only'],
] as const;

export function RiderApplicationForm() {
  const form = useSiteForm(
    { name: '', phone: '', area: '', vehicle: '', hours: '', adult: '' },
    {
      name: (v) => validateRequired(v, 'your full name'),
      phone: (v) => validatePhone(v),
      area: (v) => (v ? undefined : 'Choose the area you live in or want to ride in.'),
      vehicle: (v) => (v ? undefined : 'Choose what you will deliver on.'),
      hours: (v) => (v ? undefined : 'Choose when you can ride.'),
      adult: (v) => (v ? undefined : 'You need to be 18 or older to deliver with us.'),
    },
  );

  if (form.status === 'sent') {
    return (
      <FormSuccess title={`Application received, ${form.values.name.trim().split(/\s+/)[0]}`} onReset={form.reset} resetLabel="Apply for someone else">
        <p>Someone from the rider team will call {formatPhone(form.values.phone)} within two working days to book your document check at a hub.</p>
        <p>Keep your Aadhaar card and a bank passbook or cancelled cheque ready{form.values.vehicle === 'scooter' || form.values.vehicle === 'motorbike' ? ', along with your driving licence and RC' : ''}.</p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={form.onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Input label="Full name" autoComplete="name" required {...form.field('name')} className="sm:col-span-2" />
      <Input
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        prefix="+91"
        required
        hint="We call this number, so use one you answer."
        {...form.field('phone')}
        onChange={(e) => form.setValue('phone', digitsOnly(e.target.value))}
      />
      <Select label="Your area" required {...form.field('area')}>
        <option value="">Choose an area</option>
        {SERVICE_AREAS.map((a) => (
          <option key={a.pincode} value={a.area}>
            {a.area}
          </option>
        ))}
        <option value="Elsewhere in Guwahati">Somewhere else in Guwahati</option>
      </Select>
      <Select label="What will you deliver on?" required {...form.field('vehicle')}>
        <option value="">Choose a vehicle</option>
        {VEHICLES.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <Select label="When can you ride?" required {...form.field('hours')}>
        <option value="">Choose your hours</option>
        {HOURS.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <div className="sm:col-span-2">
        <Checkbox
          name="adult"
          label="I am 18 or older and have an Android phone with mobile data."
          checked={form.values.adult === 'yes'}
          aria-invalid={form.errors.adult ? true : undefined}
          aria-describedby={form.errors.adult ? 'rider-adult-error' : undefined}
          onChange={(e) => form.setValue('adult', e.target.checked ? 'yes' : '')}
        />
        {form.errors.adult ? (
          <p id="rider-adult-error" role="alert" className="mt-1 text-caption-sm text-error">
            {form.errors.adult}
          </p>
        ) : null}
      </div>
      <div className="space-y-3 sm:col-span-2">
        <FormErrorSummary count={form.errorCount} />
        <Button type="submit" size="lg" loading={form.status === 'sending'} className="max-sm:w-full">
          Send application
        </Button>
      </div>
    </form>
  );
}
