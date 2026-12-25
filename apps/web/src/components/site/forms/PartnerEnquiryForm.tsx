'use client';

import { CATEGORIES, formatPhone, validateEmail, validatePhone, validateRequired } from '@freshlyhub/core';
import { Button, Input, Select, Textarea } from '@freshlyhub/ui-web';
import { FormErrorSummary, FormSuccess } from './FormSuccess';
import { digitsOnly, useSiteForm } from './useSiteForm';

export function PartnerEnquiryForm() {
  const form = useSiteForm(
    { store: '', owner: '', phone: '', email: '', locality: '', category: '', about: '' },
    {
      store: (v) => validateRequired(v, 'the name of your store'),
      owner: (v) => validateRequired(v, 'your name'),
      phone: (v) => validatePhone(v),
      email: (v) => validateEmail(v),
      locality: (v) => validateRequired(v, 'the locality your store is in'),
      category: (v) => (v ? undefined : 'Choose what you mainly sell.'),
    },
  );

  if (form.status === 'sent') {
    return (
      <FormSuccess title="Thank you. Your enquiry is with us" onReset={form.reset} resetLabel="Send another enquiry">
        <p>
          Our partnerships team will call {formatPhone(form.values.phone)} within three working days to arrange a visit to {form.values.store.trim()}.
        </p>
        <p>The visit takes about half an hour. We look at your counter, storage and stock, and answer your questions about pay-outs.</p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={form.onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Input label="Store name" autoComplete="organization" required {...form.field('store')} />
      <Input label="Your name" autoComplete="name" required {...form.field('owner')} />
      <Input label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" required {...form.field('phone')} onChange={(e) => form.setValue('phone', digitsOnly(e.target.value))} />
      <Input label="Email (optional)" type="email" inputMode="email" autoComplete="email" {...form.field('email')} />
      <Input label="Locality" required hint="For example Fancy Bazar, Maligaon or Hatigaon." {...form.field('locality')} />
      <Select label="What do you mainly sell?" required {...form.field('category')}>
        <option value="">Choose a category</option>
        {CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        <option value="other">Something else</option>
      </Select>
      <Textarea label="Anything we should know (optional)" hint="Opening hours, how many orders you could pack in a day, whether you have cold storage." className="sm:col-span-2" {...form.field('about')} />
      <div className="space-y-3 sm:col-span-2">
        <FormErrorSummary count={form.errorCount} />
        <Button type="submit" size="lg" loading={form.status === 'sending'} className="max-sm:w-full">
          Send enquiry
        </Button>
      </div>
    </form>
  );
}
