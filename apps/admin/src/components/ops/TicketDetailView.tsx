'use client';

import { formatDateTime, formatPhone, formatPrice, useAdminStore, type SupportTicket } from '@freshlyhub/core';
import { Button, Notice, Textarea, buttonClass, cn, useToast } from '@freshlyhub/ui-web';
import { CaretDown } from '@phosphor-icons/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { FilterSelect, PageHeader, Panel } from '@/components/kit';
import { OrderStatusBadge, PriorityBadge, TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL, TicketStatusBadge } from './status';
import { Fact, Facts, Person, RecordNotFound, TextLink } from './ui';

const CANNED: { title: string; text: string }[] = [
  { title: 'Looking into it', text: 'Thank you for writing in. We are looking into this now and will update you within the hour.' },
  { title: 'Ask for a photo', text: 'We are sorry about the trouble with your order. Could you share a photo of the item from the order page, under "Report a problem"? It helps us settle this quickly.' },
  { title: 'Refund issued', text: 'We have refunded the amount to your original payment method. It usually reflects in 3 to 5 working days.' },
  { title: 'Duplicate charge', text: 'We can see the duplicate charge. The extra amount will be reversed to your bank in 3 to 5 working days.' },
  { title: 'Feedback noted', text: 'We have shared your feedback with the team. Thank you for helping us improve FreshlyHub.' },
];

const STATUS_OPTIONS = (['open', 'in_progress', 'resolved', 'closed'] as const).map((value) => ({ value, label: TICKET_STATUS_LABEL[value] }));

/** Button that opens a short menu of saved replies. Arrow keys move through it, Escape closes it. */
function CannedReplies({ onPick, disabled }: { onPick: (text: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button ref={trigger} type="button" className={buttonClass('secondary', 'sm')} disabled={disabled} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Canned replies
        <CaretDown className="size-3.5" aria-hidden="true" />
      </button>
      {open ? (
        <ul role="menu" aria-label="Canned replies" onKeyDown={onMenuKey} className="absolute bottom-full left-0 z-20 mb-2 w-72 max-w-[calc(100vw-3rem)] rounded-sm border border-hairline bg-surface-card py-1 shadow-float">
          {CANNED.map((reply, i) => (
            <li key={reply.title} role="none">
              <button
                type="button"
                role="menuitem"
                autoFocus={i === 0}
                className="block w-full px-3.5 py-2 text-left hover:bg-surface-soft focus-visible:bg-surface-soft"
                onClick={() => {
                  onPick(reply.text);
                  setOpen(false);
                  trigger.current?.focus();
                }}
              >
                <span className="block text-title-sm text-ink">{reply.title}</span>
                <span className="block truncate text-caption-sm text-muted">{reply.text}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function TicketDetailView({ id }: { id: string }) {
  const ticket = useAdminStore((s) => s.tickets.find((t) => t.id === id));
  const customers = useAdminStore((s) => s.customers);
  const orders = useAdminStore((s) => s.orders);
  const replyTicket = useAdminStore((s) => s.replyTicket);
  const setTicketStatus = useAdminStore((s) => s.setTicketStatus);
  const toast = useToast();
  const [reply, setReply] = useState('');
  const [error, setError] = useState<string>();

  if (!ticket) {
    return <RecordNotFound title="Ticket not found" body="This ticket does not exist, or the demo data was reset. Go back to the queue and open it from there." backHref="/support" backLabel="Back to support tickets" />;
  }

  const customer = customers.find((c) => c.name === ticket.customerName);
  const orderNumber = `${ticket.subject} ${ticket.messages.map((m) => m.text).join(' ')}`.match(/FH-\d+/)?.[0];
  const order = orderNumber ? orders.find((o) => o.number === orderNumber) : undefined;
  const closed = ticket.status === 'closed';
  const author = ticket.customerName ?? 'Customer';

  const send = () => {
    const text = reply.trim();
    if (!text) return setError('Write a reply before sending it.');
    replyTicket(ticket.id, text);
    toast(ticket.status === 'open' ? `Reply sent on ${ticket.number}, ticket moved to in progress` : `Reply sent on ${ticket.number}`, { tone: 'success' });
    setReply('');
    setError(undefined);
  };

  const changeStatus = (status: SupportTicket['status']) => {
    if (status === ticket.status) return;
    setTicketStatus(ticket.id, status);
    toast(`${ticket.number} marked as ${TICKET_STATUS_LABEL[status].toLowerCase()}`, { tone: status === 'resolved' ? 'success' : 'default' });
  };

  return (
    <>
      <PageHeader
        title={ticket.subject}
        back={{ href: '/support', label: 'Support tickets' }}
        description={`${ticket.number}, opened ${formatDateTime(ticket.createdAt)} by ${author}.`}
        actions={
          <>
            <PriorityBadge priority={ticket.priority} />
            <TicketStatusBadge status={ticket.status} />
          </>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel title="Conversation" description={`${ticket.messages.length} ${ticket.messages.length === 1 ? 'message' : 'messages'}`}>
          <ol className="grid gap-4">
            {ticket.messages.map((message) => {
              const staff = message.from === 'them';
              return (
                <li key={message.id} className={cn('flex flex-col', staff ? 'items-end' : 'items-start')}>
                  <p className="mb-1 text-caption-sm text-muted">
                    {staff ? 'FreshlyHub support' : author}, <span className="tabular">{formatDateTime(message.at)}</span>
                  </p>
                  <p className={cn('max-w-[85%] whitespace-pre-wrap rounded-md px-3.5 py-2.5 text-body-sm sm:max-w-[75%]', staff ? 'bg-primary-tint text-ink' : 'bg-surface-soft text-ink')}>{message.text}</p>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 border-t border-hairline pt-5">
            {closed ? (
              <Notice tone="info">This ticket is closed. Change its status to open or in progress to reply.</Notice>
            ) : (
              <>
                <Textarea
                  label={`Reply to ${author}`}
                  rows={4}
                  maxLength={1000}
                  placeholder="Write a reply. The customer sees it in the app and gets a notification."
                  value={reply}
                  error={error}
                  onChange={(e) => {
                    setReply(e.target.value);
                    if (error) setError(undefined);
                  }}
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <CannedReplies
                    onPick={(text) => {
                      setReply((current) => (current.trim() ? `${current.trim()}\n\n${text}` : text));
                      setError(undefined);
                    }}
                  />
                  <Button size="md" onClick={send}>
                    Send reply
                  </Button>
                </div>
              </>
            )}
          </div>
        </Panel>

        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Panel title="Ticket">
            <FilterSelect label="Status" value={ticket.status} onChange={changeStatus} options={STATUS_OPTIONS} />
            <Facts className="mt-5">
              <Fact label="Ticket number">
                <span className="tabular">{ticket.number}</span>
              </Fact>
              <Fact label="Category">{TICKET_CATEGORY_LABEL[ticket.category]}</Fact>
              <Fact label="Priority">
                <PriorityBadge priority={ticket.priority} />
              </Fact>
              <Fact label="Opened">{formatDateTime(ticket.createdAt)}</Fact>
            </Facts>
          </Panel>

          <Panel title="Customer">
            {customer ? (
              <>
                <Person name={customer.name} size={40} href={`/customers/${customer.id}`} sub={formatPhone(customer.phone)} />
                <Facts className="mt-5">
                  <Fact label="Area">{customer.area}</Fact>
                  <Fact label="Orders">
                    <span className="tabular">{customer.orders}</span>
                  </Fact>
                  <Fact label="Total spent">
                    <span className="tabular">{formatPrice(customer.spend)}</span>
                  </Fact>
                  <Fact label="Account">{customer.status === 'active' ? 'Active' : 'Blocked'}</Fact>
                </Facts>
              </>
            ) : (
              <p className="text-body-sm text-muted">{ticket.customerName ? `${ticket.customerName} wrote in but has no customer profile yet.` : 'This ticket was raised without signing in.'}</p>
            )}
          </Panel>

          <Panel title="Linked order">
            {order ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <TextLink href={`/orders/${order.id}`}>{order.number}</TextLink>
                  <OrderStatusBadge status={order.status} />
                </div>
                <Facts className="mt-4">
                  <Fact label="Placed">{formatDateTime(order.placedAt)}</Fact>
                  <Fact label="Total">
                    <span className="tabular">{formatPrice(order.bill.total)}</span>
                  </Fact>
                </Facts>
              </>
            ) : (
              <p className="text-body-sm text-muted">{orderNumber ? `The ticket mentions ${orderNumber}, which is not in the console.` : 'No order is mentioned in this ticket.'}</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
