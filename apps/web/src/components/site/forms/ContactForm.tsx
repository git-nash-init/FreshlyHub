'use client';

import { formatPhone, validateEmail, validatePhone, validateRequired } from '@freshlyhub/core';
import { Button, Input, Select, Textarea } from '@freshlyhub/ui-web';
import { FormErrorSummary, FormSuccess } from './FormSuccess';
import { digitsOnly, useSiteForm } from './useSiteForm';

const TOPICS = ['A problem with an order', 'A payment or refund', 'Delivery to my area', 'Delivering with FreshlyHub', 'Selling through FreshlyHub', 'Something else'];

export function ContactForm({ urgentPhone }: { urgentPhone: string }) {
  const form = useSiteForm(
    { name: '', phone: '', email: '', topic: '', order: '', message: '' },
    {
      name: (v) => validateRequired(v, 'your name'),
      phone: (v) => validatePhone(v),
      email: (v) => validateEmail(v),
      topic: (v) => (v ? undefined : 'Choose what this is about.'),
      order: (v) => (!v.trim() || /^FH-?\d{6}$/i.test(v.trim()) ? undefined : 'Order numbers look like FH-123456. Leave this empty if you do not have one.'),
      message: (v) => (v.trim().length === 0 ? 'Tell us what you need help with.' : v.trim().length < 10 ? 'Add a little more detail so we can help the first time.' : undefined),
    },
  );

  if (form.status === 'sent') {
    return (
      <FormSuccess title="Message received" onReset={form.reset} resetLabel="Send another message">
        <p>
          We reply within a few hours between 6 am and 11:30 pm, by a call or text to {formatPhone(form.values.phone)}
          {form.values.email.trim() ? ` or an email to ${form.values.email.trim()}` : ''}.
        </p>
        <p>If this is about an order that is on its way right now, call {urgentPhone} instead. It is quicker.</p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={form.onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Input label="Your name" autoComplete="name" required {...form.field('name')} />
      <Input label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" required {...form.field('phone')} onChange={(e) => form.setValue('phone', digitsOnly(e.target.value))} />
      <Input label="Email (optional)" type="email" inputMode="email" autoComplete="email" {...form.field('email')} />
      <Select label="What is this about?" required {...form.field('topic')}>
        <option value="">Choose a topic</option>
        {TOPICS.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </Select>
      <Input label="Order number (optional)" placeholder="FH-123456" autoCapitalize="characters" hint="It is at the top of the order page and in your confirmation text." className="sm:col-span-2" {...form.field('order')} />
      <Textarea label="How can we help?" required rows={5} className="sm:col-span-2" {...form.field('message')} />
      <div className="space-y-3 sm:col-span-2">
        <FormErrorSummary count={form.errorCount} />
        <Button type="submit" size="lg" loading={form.status === 'sending'} className="max-sm:w-full">
          Send message
        </Button>
      </div>
    </form>
  );
}
