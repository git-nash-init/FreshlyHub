'use client';

import { timeAgo, useNotificationStore, type AppNotification, type NotificationKind } from '@freshlyhub/core';
import { Button, ButtonLink, EmptyState, cn } from '@freshlyhub/ui-web';
import { Bell, CaretRight, Checks, Info, Package, Tag, Wallet, type Icon } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { DataGate, ListSkeleton, PageHeader, useNow } from './shared';

const KIND: Record<NotificationKind, { icon: Icon; label: string }> = {
  order: { icon: Package, label: 'Order update' },
  offer: { icon: Tag, label: 'Offer' },
  wallet: { icon: Wallet, label: 'Wallet' },
  system: { icon: Info, label: 'Service update' },
};

/** Notification links are written for every app; these few point at screens that live elsewhere on the web. */
const HREF_MAP: Record<string, string> = { '/wallet': '/account/wallet', '/points': '/account/points', '/deals': '/offers', '/inbox': '/account/messages', '/refer': '/account/refer' };
const webHref = (href: string | undefined) => (href ? (HREF_MAP[href] ?? href) : undefined);

function NotificationRow({ item, now }: { item: AppNotification; now: number }) {
  const router = useRouter();
  const markRead = useNotificationStore((s) => s.markRead);
  const meta = KIND[item.kind];
  const href = webHref(item.href);

  const body = (
    <>
      <span className={cn('relative flex size-10 shrink-0 items-center justify-center rounded-full', item.read ? 'bg-surface-soft text-muted' : 'bg-surface-strong text-ink')} aria-hidden="true">
        <meta.icon className="size-5" weight={item.read ? 'regular' : 'fill'} />
        {!item.read ? <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-canvas bg-primary" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className={cn('text-title-sm', item.read ? 'font-medium text-body' : 'text-ink')}>{item.title}</span>
          {!item.read ? <span className="rounded-full bg-ink px-1.5 py-px text-badge text-canvas">New</span> : null}
        </span>
        <span className="mt-0.5 block text-body-sm text-body">{item.body}</span>
        <span className="tabular mt-1 block text-caption-sm text-muted">
          {meta.label}, {timeAgo(item.at, new Date(now))}
        </span>
      </span>
      {href ? <CaretRight className="mt-1 size-4 shrink-0 text-muted" aria-hidden="true" /> : null}
    </>
  );

  const rowBase = 'flex w-full items-start gap-3 rounded-sm px-2 py-3.5 text-left';
  const rowClass = `${rowBase} transition-colors hover:bg-surface-soft`;
  return (
    <li>
      {href ? (
        <button
          type="button"
          className={rowClass}
          onClick={() => {
            markRead(item.id);
            router.push(href);
          }}
        >
          {body}
        </button>
      ) : item.read ? (
        <div className={rowBase}>{body}</div>
      ) : (
        <button type="button" className={rowClass} onClick={() => markRead(item.id)} aria-label={`${item.title}. Mark as read`}>
          {body}
        </button>
      )}
    </li>
  );
}

function Group({ title, items, now }: { title: string; items: AppNotification[]; now: number }) {
  if (items.length === 0) return null;
  const id = `notifications-${title.toLowerCase()}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="px-2 text-title-sm text-muted">
        {title}
      </h2>
      <ul className="mt-1 divide-y divide-hairline-soft">
        {items.map((item) => (
          <NotificationRow key={item.id} item={item} now={now} />
        ))}
      </ul>
    </section>
  );
}

function Notifications() {
  const items = useNotificationStore((s) => s.items);
  const now = useNow(60000);
  if (items.length === 0) {
    return <EmptyState icon={<Bell />} title="No notifications" body="Order updates, refunds and offers will show here." action={<ButtonLink href="/shop">Browse the shop</ButtonLink>} />;
  }
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const today = items.filter((n) => new Date(n.at).getTime() >= startOfToday);
  const earlier = items.filter((n) => new Date(n.at).getTime() < startOfToday);
  return (
    <div className="-mx-2 flex flex-col gap-6">
      <Group title="Today" items={today} now={now} />
      <Group title="Earlier" items={earlier} now={now} />
    </div>
  );
}

export function NotificationsView() {
  const unread = useNotificationStore((s) => s.items.reduce((n, item) => n + (item.read ? 0 : 1), 0));
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  return (
    <>
      <PageHeader
        title="Notifications"
        description={unread > 0 ? `${unread} unread.` : 'You are all caught up.'}
        actions={
          <Button variant="secondary" onClick={markAllRead} disabled={unread === 0} icon={<Checks className="size-4" aria-hidden="true" />}>
            Mark all as read
          </Button>
        }
      />
      <DataGate skeleton={<ListSkeleton rows={4} />}>
        <Notifications />
      </DataGate>
    </>
  );
}
