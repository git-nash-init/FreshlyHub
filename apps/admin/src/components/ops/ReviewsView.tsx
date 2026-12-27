'use client';

import { formatDate, useAdminStore, type AdminReview } from '@freshlyhub/core';
import { Button, ConfirmDialog, Dialog, Textarea, useToast } from '@freshlyhub/ui-web';
import { Star } from '@phosphor-icons/react';
import { useId, useState, type FormEvent } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, StatCard, type Column } from '@/components/kit';
import { ReviewStatusBadge } from './status';
import { useReturnFocus } from './ui';

type StatusFilter = 'all' | 'needs_reply' | AdminReview['status'];
type RatingFilter = 'all' | '5' | '4' | '3' | '2' | '1';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All reviews' },
  { value: 'needs_reply', label: 'Waiting for a reply' },
  { value: 'published', label: 'Published' },
  { value: 'hidden', label: 'Hidden' },
];
const RATING_OPTIONS: { value: RatingFilter; label: string }[] = [{ value: 'all', label: 'Any rating' }, ...(['5', '4', '3', '2', '1'] as const).map((value) => ({ value, label: `${value} ${value === '1' ? 'star' : 'stars'}` }))];

const needsReply = (review: AdminReview) => review.status === 'published' && !review.storeReply;

/** Stars in ink, with the number beside them so the rating never depends on counting shapes. */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} weight={n <= rating ? 'fill' : 'regular'} className={n <= rating ? 'size-3.5 text-ink' : 'size-3.5 text-muted-soft'} />
        ))}
      </span>
      <span className="tabular text-caption text-body">
        {rating} <span className="sr-only">out of 5</span>
      </span>
    </span>
  );
}

function ReplyDialog({ review, onClose }: { review: AdminReview; onClose: () => void }) {
  const formId = useId();
  useReturnFocus();
  const replyReview = useAdminStore((s) => s.replyReview);
  const toast = useToast();
  const [text, setText] = useState(review.storeReply ?? '');
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const reply = text.trim();
    if (!reply) return setError('Write the reply before publishing it.');
    if (reply.length < 10) return setError('A public reply needs at least 10 characters.');
    replyReview(review.id, reply);
    toast(`Reply published on ${review.author}'s review of ${review.productName}`, { tone: 'success' });
    onClose();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={review.storeReply ? 'Edit public reply' : 'Reply in public'}
      description={`${review.author} on ${review.productName}`}
      size="md"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            Go back
          </Button>
          <Button type="submit" form={formId}>
            Publish reply
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="grid gap-4">
        <blockquote className="rounded-sm bg-surface-soft px-3.5 py-3">
          <Stars rating={review.rating} />
          <p className="mt-1.5 text-body-sm text-body">{review.comment}</p>
        </blockquote>
        <Textarea
          label="Your reply"
          rows={4}
          maxLength={500}
          hint="Shown under the review on the product page, signed as FreshlyHub."
          value={text}
          error={error}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(undefined);
          }}
        />
      </form>
    </Dialog>
  );
}

export function ReviewsView() {
  const reviews = useAdminStore((s) => s.reviews);
  const setReviewStatus = useAdminStore((s) => s.setReviewStatus);
  const toast = useToast();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [rating, setRating] = useState<RatingFilter>('all');
  const [replyId, setReplyId] = useState<string | null>(null);
  const [hideId, setHideId] = useState<string | null>(null);

  // The store keeps two states, published and hidden, so the queue leads with what still needs a person: no reply yet, lowest rating first.
  const queue = [...reviews].sort((a, b) => Number(needsReply(b)) - Number(needsReply(a)) || a.rating - b.rating || Date.parse(b.date) - Date.parse(a.date));
  const rows = queue.filter((r) => (rating === 'all' || r.rating === Number(rating)) && (status === 'all' || (status === 'needs_reply' ? needsReply(r) : r.status === status)));
  const replying = replyId ? reviews.find((r) => r.id === replyId) : undefined;
  const hiding = hideId ? reviews.find((r) => r.id === hideId) : undefined;
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const columns: Column<AdminReview>[] = [
    { key: 'product', header: 'Product', cell: (r) => <span className="block min-w-[9rem] max-w-[13rem] text-title-sm text-ink">{r.productName}</span> },
    { key: 'rating', header: 'Rating', cell: (r) => <Stars rating={r.rating} /> },
    {
      key: 'review',
      header: 'Review',
      mobile: 'full',
      cell: (r) => (
        <span className="block max-w-md md:min-w-[14rem]">
          <span className="block text-body">{r.comment}</span>
          {r.storeReply ? <span className="mt-1 block border-l-2 border-hairline pl-2 text-caption-sm text-muted">FreshlyHub replied: {r.storeReply}</span> : null}
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      hideBelow: 'md',
      cell: (r) => (
        <span className="block whitespace-nowrap">
          <span className="block">{r.author}</span>
          <span className="tabular block text-caption-sm text-muted">{formatDate(r.date)}</span>
        </span>
      ),
    },
    { key: 'status', header: 'Status', cell: (r) => <ReviewStatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Action',
      cell: (r) => (
        <span className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setReplyId(r.id)}>
            {r.storeReply ? 'Edit reply' : 'Reply'}
          </Button>
          {r.status === 'published' ? (
            <Button size="sm" variant="ghost" onClick={() => setHideId(r.id)}>
              Hide
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => {
                setReviewStatus(r.id, 'published');
                toast(`Review by ${r.author} on ${r.productName} approved and published`, { tone: 'success' });
              }}
            >
              Approve
            </Button>
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Reviews" description="Product reviews from customers. Reviews without a reply come first, lowest rating at the top." />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard label="Waiting for a reply" value={String(reviews.filter(needsReply).length)} hint="Published with no public reply" />
        <StatCard label="Average rating" value={reviews.length ? average.toFixed(1) : 'None yet'} hint={`Across ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`} />
        <StatCard label="Hidden" value={String(reviews.filter((r) => r.status === 'hidden').length)} hint="Not shown on product pages" />
      </div>
      <Panel flush>
        <DataTable
          label="Product reviews"
          rows={rows}
          columns={columns}
          rowKey={(r) => r.id}
          pageSize={10}
          searchText={(r) => `${r.productName} ${r.author} ${r.comment}`}
          searchPlaceholder="Search by product, customer or text"
          toolbar={
            <>
              <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
              <FilterSelect label="Rating" value={rating} onChange={setRating} options={RATING_OPTIONS} />
            </>
          }
          empty={reviews.length === 0 ? 'No reviews yet. They appear here once customers rate what they bought.' : 'No reviews match these filters. Set both filters back to see every review.'}
        />
      </Panel>

      {replying ? <ReplyDialog review={replying} onClose={() => setReplyId(null)} /> : null}

      <ConfirmDialog
        open={!!hiding}
        onClose={() => setHideId(null)}
        title="Hide this review"
        body={hiding ? `${hiding.author}'s review of ${hiding.productName} will be taken off the product page and will stop counting towards its rating. You can approve it again later.` : ''}
        confirmLabel="Hide review"
        cancelLabel="Keep it published"
        destructive
        onConfirm={() => {
          if (!hiding) return;
          setReviewStatus(hiding.id, 'hidden');
          toast(`Review by ${hiding.author} on ${hiding.productName} hidden`);
          setHideId(null);
        }}
      />
    </>
  );
}
