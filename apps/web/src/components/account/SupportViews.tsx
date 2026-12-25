'use client';

import {
  DEFAULT_SETTINGS, formatDate, formatDateTime, timeAgo, useChatStore, useOrderStore, useSupportStore, type SupportTicket, type TicketCategory, type TicketPriority,
} from '@freshlyhub/core';
import { Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, Input, Notice, Select, Textarea, useToast } from '@freshlyhub/ui-web';
import { ChatCircleText, EnvelopeSimple, Headset, Phone, Plus, Question } from '@phosphor-icons/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { MessageList } from './Conversation';
import { AccountPage, DataGate, ListSkeleton, NotFoundState, PageHeader, SectionTitle, useNow } from './shared';

const STATUS: Record<SupportTicket['status'], { label: string; tone: 'warning' | 'info' | 'success' | 'neutral' }> = {
  open: { label: 'Open', tone: 'warning' },
  in_progress: { label: 'In progress', tone: 'info' },
  resolved: { label: 'Resolved', tone: 'success' },
  closed: { label: 'Closed', tone: 'neutral' },
};
const CATEGORY: Record<TicketCategory, string> = {
  order_issue: 'Order issue',
  payment: 'Payment or refund',
  app_problem: 'App or website problem',
  partner_request: 'Selling or delivering with us',
  feedback: 'Feedback or suggestion',
  other: 'Something else',
};
const PRIORITY: Record<TicketPriority, string> = { low: 'Low', medium: 'Normal', high: 'High', urgent: 'Urgent' };
const PRIORITY_HINT: Record<TicketPriority, string> = {
  low: 'A question or suggestion with no deadline.',
  medium: 'Something is wrong, but no order is affected right now.',
  high: 'It is affecting an order or a payment.',
  urgent: 'An order is on the way right now and something is wrong.',
};

// ---------- List ----------

function ContactOptions() {
  const router = useRouter();
  const openChat = () => {
    const id = useChatStore.getState().open({ id: 'chat-support', with: 'support', title: 'FreshlyHub support', subtitle: 'Usually replies in 2 minutes' });
    router.push(`/account/messages/${id}`);
  };
  const tile = 'flex min-h-[72px] items-center gap-3 rounded-md border border-hairline p-4 text-left transition-colors hover:border-ink';
  return (
    <section aria-labelledby="support-contact">
      <SectionTitle id="support-contact">Other ways to reach us</SectionTitle>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        <li>
          <button type="button" onClick={openChat} className={`${tile} w-full`}>
            <ChatCircleText className="size-5 shrink-0 text-body" aria-hidden="true" />
            <span>
              <span className="block text-title-sm text-ink">Chat with support</span>
              <span className="block text-caption-sm text-muted">Usually replies in 2 minutes</span>
            </span>
          </button>
        </li>
        <li>
          <a href={`tel:${DEFAULT_SETTINGS.supportPhone.replace(/\s/g, '')}`} className={tile}>
            <Phone className="size-5 shrink-0 text-body" aria-hidden="true" />
            <span>
              <span className="block text-title-sm text-ink">Call us</span>
              <span className="tabular block text-caption-sm text-muted">{DEFAULT_SETTINGS.supportPhone}</span>
            </span>
          </a>
        </li>
        <li>
          <a href={`mailto:${DEFAULT_SETTINGS.supportEmail}`} className={tile}>
            <EnvelopeSimple className="size-5 shrink-0 text-body" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-title-sm text-ink">Email us</span>
              <span className="block truncate text-caption-sm text-muted">{DEFAULT_SETTINGS.supportEmail}</span>
            </span>
          </a>
        </li>
        <li>
          <Link href="/faq" className={tile}>
            <Question className="size-5 shrink-0 text-body" aria-hidden="true" />
            <span>
              <span className="block text-title-sm text-ink">Read the FAQ</span>
              <span className="block text-caption-sm text-muted">Delivery, payments, refunds and your account</span>
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}

function TicketList() {
  const tickets = useSupportStore((s) => s.tickets);
  const now = useNow(60000);
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="support-requests">
        <SectionTitle id="support-requests">Your requests</SectionTitle>
        {tickets.length === 0 ? (
          <Card className="mt-3">
            <EmptyState
              icon={<Headset />}
              title="No support requests"
              body="If something goes wrong with an order, a payment or the site, tell us and we will sort it out."
              action={
                <ButtonLink href="/account/support/new" icon={<Plus className="size-4" aria-hidden="true" />}>
                  New request
                </ButtonLink>
              }
            />
          </Card>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {tickets.map((ticket) => {
              const last = ticket.messages[ticket.messages.length - 1];
              const status = STATUS[ticket.status];
              return (
                <li key={ticket.id}>
                  <Link href={`/account/support/${ticket.id}`} className="block rounded-md border border-hairline p-4 transition-colors hover:border-ink">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="tabular text-caption text-muted">
                        {ticket.number}, {CATEGORY[ticket.category]}
                      </span>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </span>
                    <span className="mt-1 block text-title-md text-ink">{ticket.subject}</span>
                    {last ? (
                      <span className="mt-1 line-clamp-2 block text-body-sm text-body">
                        {last.from === 'me' ? 'You: ' : 'Support: '}
                        {last.text}
                      </span>
                    ) : null}
                    <span className="tabular mt-2 block text-caption-sm text-muted">
                      Opened {formatDate(ticket.createdAt)}
                      {last ? `, last update ${timeAgo(last.at, new Date(now)).toLowerCase()}` : ''}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <ContactOptions />
    </div>
  );
}

export function SupportListView() {
  const hasTickets = useSupportStore((s) => s.tickets.length > 0);
  return (
    <AccountPage
      title="Support"
      description="Raise a request and follow our replies here."
      rows={3}
      rowClassName="h-28"
      actions={
        hasTickets ? (
          <ButtonLink href="/account/support/new" icon={<Plus className="size-4" aria-hidden="true" />}>
            New request
          </ButtonLink>
        ) : null
      }
    >
      <TicketList />
    </AccountPage>
  );
}

// ---------- New request ----------

interface Draft {
  orderId: string;
  category: TicketCategory;
  priority: TicketPriority;
  subject: string;
  description: string;
}

function NewTicketForm({ orderId }: { orderId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const orders = useOrderStore((s) => s.orders);
  // The form mounts after saved state has loaded, so the order named in the link can be looked up right away.
  const [draft, setDraft] = useState<Draft>(() => {
    const order = useOrderStore.getState().orders.find((o) => o.id === orderId);
    return { orderId: order?.id ?? '', category: order ? 'order_issue' : 'other', priority: 'medium', subject: order ? `Problem with order ${order.number}` : '', description: '' };
  });
  const [errors, setErrors] = useState<{ subject?: string; description?: string }>({});
  const [busy, setBusy] = useState(false);
  const unknownOrder = !!orderId && !orders.some((o) => o.id === orderId);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (key === 'subject' || key === 'description') setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next: typeof errors = {};
    if (draft.subject.trim().length < 5) next.subject = 'Give the request a short title, at least 5 characters. For example "Charged twice for one order".';
    if (draft.description.trim().length < 20) next.description = 'Describe what happened in at least 20 characters so we can help without asking again.';
    setErrors(next);
    if (next.subject || next.description) return;
    setBusy(true);
    window.setTimeout(() => {
      const order = orders.find((o) => o.id === draft.orderId);
      const ticket = useSupportStore.getState().create({
        subject: draft.subject.trim(),
        category: draft.category,
        priority: draft.priority,
        description: order ? `About order ${order.number}.\n${draft.description.trim()}` : draft.description.trim(),
      });
      toast(`Request ${ticket.number} sent. We will reply here.`, { tone: 'success' });
      router.replace(`/account/support/${ticket.id}`);
    }, 800);
  };

  return (
    <form onSubmit={submit} noValidate className="flex max-w-2xl flex-col gap-5">
      {unknownOrder ? <Notice tone="warning">The order in the link is not on this account, so it has not been attached. Choose the right order below if there is one.</Notice> : null}
      <Select label="Which order is this about? (optional)" value={draft.orderId} onChange={(e) => set('orderId', e.target.value)}>
        <option value="">Not about an order</option>
        {orders.map((o) => (
          <option key={o.id} value={o.id}>
            {o.number}, placed {formatDate(o.placedAt)}
          </option>
        ))}
      </Select>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="What is it about?" value={draft.category} onChange={(e) => set('category', e.target.value as TicketCategory)}>
          {(Object.keys(CATEGORY) as TicketCategory[]).map((c) => (
            <option key={c} value={c}>
              {CATEGORY[c]}
            </option>
          ))}
        </Select>
        <Select label="How urgent is it?" value={draft.priority} hint={PRIORITY_HINT[draft.priority]} onChange={(e) => set('priority', e.target.value as TicketPriority)}>
          {(Object.keys(PRIORITY) as TicketPriority[]).map((p) => (
            <option key={p} value={p}>
              {PRIORITY[p]}
            </option>
          ))}
        </Select>
      </div>
      <Input label="Subject" value={draft.subject} maxLength={80} error={errors.subject} onChange={(e) => set('subject', e.target.value)} />
      <Textarea label="What happened?" value={draft.description} maxLength={1000} rows={6} error={errors.description} hint={`Include amounts, item names and times if you have them. ${draft.description.length} of 1,000 characters.`} onChange={(e) => set('description', e.target.value)} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href="/account/support" variant="ghost" size="lg">
          Back to support
        </ButtonLink>
        <Button type="submit" size="lg" loading={busy}>
          Send request
        </Button>
      </div>
    </form>
  );
}

export function SupportNewView({ orderId }: { orderId?: string }) {
  return (
    <AccountPage title="New support request" description="Tell us what went wrong and we will reply here and by notification." rows={4} rowClassName="h-14">
      <NewTicketForm orderId={orderId} />
    </AccountPage>
  );
}

// ---------- One request ----------

function Ticket({ ticket }: { ticket: SupportTicket }) {
  const toast = useToast();
  const [reply, setReply] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);
  const status = STATUS[ticket.status];
  const closed = ticket.status === 'closed';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (reply.trim().length < 2) {
      setError('Write your reply before sending.');
      return;
    }
    setBusy(true);
    window.setTimeout(() => {
      useSupportStore.getState().reply(ticket.id, reply.trim());
      setReply('');
      setBusy(false);
      toast('Reply sent.', { tone: 'success' });
    }, 500);
  };

  return (
    <>
      <header className="mb-5">
        <p className="tabular text-caption text-muted">Request {ticket.number}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-display-lg text-ink">{ticket.subject}</h1>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <p className="tabular mt-1.5 text-body-sm text-muted">
          {CATEGORY[ticket.category]}, {PRIORITY[ticket.priority].toLowerCase()} priority, opened {formatDateTime(ticket.createdAt)}
        </p>
      </header>

      <div className="overflow-hidden rounded-md border border-hairline">
        <MessageList className="max-h-[52dvh] min-h-40" messages={ticket.messages} themName="FreshlyHub support" />
      </div>

      {closed ? (
        <div className="mt-5 flex flex-col items-start gap-3">
          <Notice tone="info" className="w-full">
            This request is closed, so it cannot take new replies. If the problem comes back, raise a new request and mention {ticket.number}.
          </Notice>
          <ButtonLink href="/account/support/new">New request</ButtonLink>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-3">
          {ticket.status === 'resolved' ? <Notice tone="success">We marked this as resolved. Reply below if it is not fixed, or close the request.</Notice> : null}
          <Textarea
            label="Your reply"
            value={reply}
            maxLength={1000}
            rows={3}
            error={error}
            onChange={(e) => {
              setReply(e.target.value);
              setError(undefined);
            }}
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button variant="danger" onClick={() => setClosing(true)}>
              Close request
            </Button>
            <Button type="submit" loading={busy}>
              Send reply
            </Button>
          </div>
        </form>
      )}

      <p className="mt-6 text-caption-sm text-muted">
        Need an answer sooner? Call{' '}
        <a href={`tel:${DEFAULT_SETTINGS.supportPhone.replace(/\s/g, '')}`} className="tabular font-semibold text-ink underline underline-offset-2">
          {DEFAULT_SETTINGS.supportPhone}
        </a>
      </p>

      <ConfirmDialog
        open={closing}
        onClose={() => setClosing(false)}
        onConfirm={() => {
          useSupportStore.getState().close(ticket.id);
          setClosing(false);
          toast(`Request ${ticket.number} closed.`);
        }}
        destructive
        title={`Close request ${ticket.number}?`}
        confirmLabel="Close request"
        cancelLabel="Keep it open"
        body={
          <>
            <p>We stop working on &quot;{ticket.subject}&quot; and you can no longer reply to it.{reply.trim() ? ' The reply you have typed but not sent will be lost.' : ''}</p>
            <p className="mt-2">The conversation stays here for you to read. A closed request cannot be reopened.</p>
          </>
        }
      />
    </>
  );
}

export function TicketView({ id }: { id: string }) {
  const ticket = useSupportStore((s) => s.tickets.find((t) => t.id === id));
  return (
    <DataGate
      skeleton={
        <>
          <PageHeader title="Support request" />
          <ListSkeleton rows={3} rowClassName="h-24" />
        </>
      }
    >
      {ticket ? <Ticket ticket={ticket} /> : <NotFoundState title="We could not find this request" body="The link may be wrong, or the request belongs to a different account." href="/account/support" action="See your requests" />}
    </DataGate>
  );
}
