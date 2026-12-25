'use client';

import { formatDate, pluralize, useOrderStore, type Order } from '@freshlyhub/core';
import { Button, ButtonLink, Chip, Notice, Textarea, cn, useToast } from '@freshlyhub/ui-web';
import { Star } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ItemThumbs, OrderScaffold, canRate, getRider } from './order-parts';
import { BackLink, HIT_AREA, PageHeader } from './shared';

const STAR_WORDS = ['', 'Poor', 'Below average', 'Okay', 'Good', 'Excellent'];
const GOOD_TAGS = ['Fresh produce', 'Well packed', 'Arrived on time', 'Polite delivery partner', 'Followed my instructions'];
const PROBLEM_TAGS = ['Not fresh', 'Poorly packed', 'Arrived late', 'Item missing', 'Wrong item', 'Instructions ignored'];

/** Five radio buttons drawn as stars, so arrow keys, screen readers and touch all work without extra code. */
function StarInput({ name, legend, value, onChange, error }: { name: string; legend: string; value: number; onChange: (value: number) => void; error?: string }) {
  return (
    <fieldset aria-invalid={!!error || undefined}>
      <legend className="text-title-md text-ink">{legend}</legend>
      <div className="mt-1 flex items-center gap-3">
        <div className="-ml-1.5 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-sm p-1.5 text-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-0 has-[:focus-visible]:outline-ink">
              <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
              <Star weight={n <= value ? 'fill' : 'regular'} className={cn('size-8', n > value && 'text-border-strong')} aria-hidden="true" />
              <span className="sr-only">
                {n} out of 5, {STAR_WORDS[n]}
              </span>
            </label>
          ))}
        </div>
        <span className="text-body-sm text-muted" aria-hidden="true">
          {value > 0 ? STAR_WORDS[value] : 'Not rated yet'}
        </span>
      </div>
      {error ? (
        <p className="mt-1 text-caption-sm text-error" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

function RateForm({ order }: { order: Order }) {
  const router = useRouter();
  const toast = useToast();
  const rider = getRider(order);
  const [items, setItems] = useState(order.rating?.items ?? 0);
  const [delivery, setDelivery] = useState(order.rating?.delivery ?? 0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState(order.rating?.comment ?? '');
  const [errors, setErrors] = useState<{ items?: string; delivery?: string }>({});
  const [busy, setBusy] = useState(false);

  const lowest = Math.min(items || 5, delivery || 5);
  const tagOptions = lowest <= 3 ? PROBLEM_TAGS : GOOD_TAGS;
  const activeTags = tags.filter((t) => tagOptions.includes(t));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next: typeof errors = {};
    if (items === 0) next.items = 'Choose 1 to 5 stars for your order.';
    if (rider && delivery === 0) next.delivery = `Choose 1 to 5 stars for ${rider.name.split(' ')[0]}.`;
    setErrors(next);
    if (next.items || next.delivery) return;
    setBusy(true);
    const firstRating = !order.rating;
    window.setTimeout(() => {
      const text = [activeTags.join(', '), comment.trim()].filter(Boolean).join('. ');
      useOrderStore.getState().rate(order.id, { items, delivery: rider ? delivery : items, comment: text || undefined });
      toast(firstRating ? 'Rating saved. 10 points added to your account.' : 'Rating updated.', { tone: 'success' });
      router.push(`/order/${order.id}`);
    }, 600);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-hairline p-4">
        <ItemThumbs items={order.items} max={4} />
        <p className="tabular min-w-0 text-body-sm text-body">
          {pluralize(order.bill.itemCount, 'item')}
          {order.deliveredAt ? `, delivered ${formatDate(order.deliveredAt)}` : ''}
        </p>
      </div>

      <StarInput
        name="rate-order"
        legend="How was your order?"
        value={items}
        error={errors.items}
        onChange={(v) => {
          setItems(v);
          setErrors((x) => ({ ...x, items: undefined }));
        }}
      />

      {rider ? (
        <StarInput
          name="rate-rider"
          legend={`How was the delivery by ${rider.name}?`}
          value={delivery}
          error={errors.delivery}
          onChange={(v) => {
            setDelivery(v);
            setErrors((x) => ({ ...x, delivery: undefined }));
          }}
        />
      ) : null}

      <fieldset>
        <legend className="text-title-md text-ink">{lowest <= 3 ? 'What went wrong?' : 'What stood out?'}</legend>
        <p className="mt-0.5 text-caption-sm text-muted">Optional. Choose any that apply.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {tagOptions.map((tag) => (
            <Chip key={tag} className={HIT_AREA} selected={tags.includes(tag)} onClick={() => setTags((list) => (list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag]))}>
              {tag}
            </Chip>
          ))}
        </div>
      </fieldset>

      <Textarea label="Add a comment (optional)" value={comment} maxLength={300} rows={3} hint={`${comment.length} of 300 characters.`} onChange={(e) => setComment(e.target.value)} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href={`/order/${order.id}`} variant="ghost" size="lg">
          Not now
        </ButtonLink>
        <Button type="submit" size="lg" loading={busy}>
          {order.rating ? 'Update rating' : 'Submit rating'}
        </Button>
      </div>
    </form>
  );
}

function Rate({ order }: { order: Order }) {
  return (
    <>
      <BackLink href={`/order/${order.id}`} label="Order details" />
      <PageHeader title="Rate your order" description={`Order ${order.number}. ${order.rating ? 'You can change the rating you gave.' : 'Your first rating of an order earns 10 points.'}`} />
      {canRate(order) ? (
        <RateForm order={order} />
      ) : (
        <>
          <Notice tone="info">{order.status === 'cancelled' ? 'This order was cancelled, so there is nothing to rate.' : 'You can rate this order once it has been delivered.'}</Notice>
          <ButtonLink href={`/order/${order.id}`} className="mt-5">
            Back to order
          </ButtonLink>
        </>
      )}
    </>
  );
}

export function RateView({ id }: { id: string }) {
  return (
    <OrderScaffold id={id} narrow>
      {(order) => <Rate order={order} />}
    </OrderScaffold>
  );
}
