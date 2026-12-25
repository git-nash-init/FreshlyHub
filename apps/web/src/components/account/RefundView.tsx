'use client';

import { REFUND_REASONS, formatPrice, pluralize, useOrderStore, type Order, type OrderItem } from '@freshlyhub/core';
import { Button, ButtonLink, Card, Checkbox, KeyValue, Notice, RadioRow, Textarea } from '@freshlyhub/ui-web';
import { Camera, CheckCircle, X } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { OrderScaffold, RefundStatusCard } from './order-parts';
import { BackLink, PageHeader, RadioGroup } from './shared';

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MIN_DESCRIPTION = 10;

interface PhotoDraft {
  id: string;
  name: string;
  url: string;
}

const itemKey = (item: OrderItem) => `${item.productId}:${item.variantId}`;

function RefundForm({ order, onSent }: { order: Order; onSent: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [photoError, setPhotoError] = useState<string>();
  const [errors, setErrors] = useState<{ items?: string; reason?: string; description?: string }>({});
  const [busy, setBusy] = useState(false);

  // Previews are object URLs held in memory only; release them when the form goes away.
  const livePhotos = useRef<PhotoDraft[]>([]);
  useEffect(() => {
    livePhotos.current = photos;
  }, [photos]);
  useEffect(() => () => livePhotos.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const chosen = order.items.filter((item) => selected.includes(itemKey(item)));
  const itemsValue = chosen.reduce((sum, item) => sum + item.price * item.qty, 0);
  // Never more than was paid for the items once a coupon is taken off.
  const paidForItems = Math.max(0, order.bill.itemTotal - order.bill.couponDiscount);
  const amount = Math.min(itemsValue, paidForItems);
  const capped = amount < itemsValue;

  const toggleItem = (key: string) => {
    setSelected((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]));
    setErrors((x) => ({ ...x, items: undefined }));
  };

  const addPhotos = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    const room = MAX_PHOTOS - photos.length;
    const images = files.filter((f) => f.type.startsWith('image/'));
    const small = images.filter((f) => f.size <= MAX_PHOTO_BYTES);
    const accepted = small.slice(0, room);
    if (images.length < files.length) setPhotoError('Only image files can be added. Choose a JPG, PNG or WebP photo.');
    else if (small.length < images.length) setPhotoError('Each photo must be 5 MB or smaller. Choose a smaller file.');
    else if (small.length > room) setPhotoError(`You can add up to ${MAX_PHOTOS} photos. Only the first ${pluralize(room, 'photo')} ${room === 1 ? 'was' : 'were'} added.`);
    else setPhotoError(undefined);
    if (accepted.length > 0) setPhotos((list) => [...list, ...accepted.map((file, i) => ({ id: `${file.name}-${file.lastModified}-${list.length + i}`, name: file.name, url: URL.createObjectURL(file) }))]);
  };

  const removePhoto = (id: string) => {
    setPhotos((list) => {
      const gone = list.find((p) => p.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return list.filter((p) => p.id !== id);
    });
    setPhotoError(undefined);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next: typeof errors = {};
    if (chosen.length === 0) next.items = 'Select at least one item that had a problem.';
    if (!reason) next.reason = 'Choose what went wrong.';
    if (description.trim().length < MIN_DESCRIPTION) next.description = `Describe the problem in at least ${MIN_DESCRIPTION} characters, for example "Two tomatoes were crushed".`;
    setErrors(next);
    if (next.items || next.reason || next.description) return;
    setBusy(true);
    window.setTimeout(() => {
      const itemList = chosen.map((item) => `${item.name} (${item.variantLabel}) x${item.qty}`).join(', ');
      useOrderStore.getState().requestRefund(order.id, { reason, note: `${description.trim()} Items: ${itemList}.`, photos: photos.map((p) => p.name), amount });
      onSent();
    }, 900);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-7">
      <fieldset aria-invalid={!!errors.items || undefined}>
        <legend className="mb-1 text-title-sm text-ink">Which items had a problem?</legend>
        <div className="divide-y divide-hairline-soft rounded-md border border-hairline px-4">
          {order.items.map((item) => {
            const key = itemKey(item);
            return (
              <Checkbox
                key={key}
                checked={selected.includes(key)}
                onChange={() => toggleItem(key)}
                className="py-2 [&>span]:flex-1"
                label={
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-title-sm text-ink">
                      {item.name}
                      <span className="ml-1.5 text-caption-sm font-normal text-muted">
                        {item.variantLabel}, quantity {item.qty}
                      </span>
                    </span>
                    <span className="tabular text-body-sm text-ink">{formatPrice(item.price * item.qty)}</span>
                  </span>
                }
              />
            );
          })}
        </div>
        {errors.items ? (
          <p className="mt-2 text-caption-sm text-error" role="alert">
            {errors.items}
          </p>
        ) : null}
      </fieldset>

      <RadioGroup legend="What went wrong?" error={errors.reason}>
        {REFUND_REASONS.map((r) => (
          <RadioRow
            key={r}
            name="refund-reason"
            value={r}
            label={r}
            checked={reason === r}
            onChange={() => {
              setReason(r);
              setErrors((x) => ({ ...x, reason: undefined }));
            }}
          />
        ))}
      </RadioGroup>

      <Textarea
        label="Describe the problem"
        value={description}
        maxLength={400}
        error={errors.description}
        hint="A sentence or two is enough. Up to 400 characters."
        onChange={(e) => {
          setDescription(e.target.value);
          setErrors((x) => ({ ...x, description: undefined }));
        }}
      />

      <div>
        <h2 className="text-title-sm text-ink">Photos (optional)</h2>
        <p className="mt-0.5 text-caption-sm text-muted">Up to {MAX_PHOTOS} photos, 5 MB each. A clear photo of the item helps us decide faster.</p>
        <ul className="mt-3 flex flex-wrap gap-3">
          {photos.map((photo) => (
            <li key={photo.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview, never uploaded */}
              <img src={photo.url} alt={`Photo to send: ${photo.name}`} className="size-24 rounded-md border border-hairline object-cover" />
              <button type="button" aria-label={`Remove photo ${photo.name}`} onClick={() => removePhoto(photo.id)} className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-full bg-ink text-canvas shadow-float after:absolute after:-inset-1.5 after:content-['']">
                <X weight="bold" className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
          {photos.length < MAX_PHOTOS ? (
            <li>
              <label className="flex size-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border-strong text-caption text-body transition-colors hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
                <Camera className="size-6" aria-hidden="true" />
                Add photo
                <input type="file" accept="image/*" multiple className="sr-only" onChange={addPhotos} />
              </label>
            </li>
          ) : null}
        </ul>
        <p className="mt-2 text-caption-sm text-muted" aria-live="polite">
          {photos.length} of {MAX_PHOTOS} photos added.
        </p>
        {photoError ? (
          <p className="mt-1 text-caption-sm text-error" role="alert">
            {photoError}
          </p>
        ) : null}
      </div>

      <Card as="section" className="p-4">
        <h2 className="text-title-md text-ink">Refund amount</h2>
        <div className="mt-1">
          <KeyValue label={chosen.length > 0 ? `Price of ${pluralize(chosen.length, 'selected item')}` : 'No items selected yet'} value={formatPrice(itemsValue)} />
          {capped ? <KeyValue label="Coupon discount already taken off" value={`\u2212${formatPrice(itemsValue - amount)}`} /> : null}
          <div className="my-1 border-t border-hairline" />
          <KeyValue bold label="You would get back" value={formatPrice(amount)} />
        </div>
        <p className="mt-2 text-caption-sm text-muted">Approved refunds reach your FreshlyHub wallet within an hour.</p>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href={`/order/${order.id}`} variant="ghost" size="lg">
          Back to order
        </ButtonLink>
        <Button type="submit" size="lg" loading={busy}>
          {amount > 0 ? `Request ${formatPrice(amount)} refund` : 'Request refund'}
        </Button>
      </div>
    </form>
  );
}

function Refund({ order }: { order: Order }) {
  const [justSent, setJustSent] = useState(false);
  const back = <BackLink href={`/order/${order.id}`} label="Order details" />;

  if (order.refund) {
    return (
      <>
        {back}
        {justSent ? (
          <div className="mb-6 flex items-start gap-3" role="status">
            <CheckCircle weight="fill" className="mt-1 size-8 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h1 className="text-display-lg text-ink md:text-display-xl">Refund request sent</h1>
              <p className="mt-1 text-body-sm text-muted">
                We have your request for {formatPrice(order.refund.amount)} on order {order.number}. You will get a notification when it has been reviewed. Approved refunds reach your wallet within an hour.
              </p>
            </div>
          </div>
        ) : (
          <PageHeader title="Refund request" description={`Order ${order.number}`} />
        )}
        <RefundStatusCard refund={order.refund} />
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href={`/order/${order.id}`}>Back to order</ButtonLink>
          <ButtonLink href="/shop" variant="ghost">
            Keep shopping
          </ButtonLink>
        </div>
      </>
    );
  }

  if (order.status !== 'delivered') {
    return (
      <>
        {back}
        <PageHeader title="Request a refund" description={`Order ${order.number}`} />
        <Notice tone="warning">
          {order.status === 'cancelled' ? 'This order was cancelled, so there are no delivered items to refund. Any payment has already gone back to your wallet.' : 'Refunds can be requested once an order is delivered. If something is wrong before then, our support team can help.'}
        </Notice>
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href={`/order/${order.id}`}>Back to order</ButtonLink>
          <ButtonLink href={`/account/support/new?orderId=${order.id}`} variant="ghost">
            Get help
          </ButtonLink>
        </div>
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader title="Request a refund" description={`Order ${order.number}. Tell us which items were missing, damaged or wrong.`} />
      <RefundForm order={order} onSent={() => setJustSent(true)} />
    </>
  );
}

export function RefundView({ id }: { id: string }) {
  return (
    <OrderScaffold id={id} narrow>
      {(order) => <Refund order={order} />}
    </OrderScaffold>
  );
}
