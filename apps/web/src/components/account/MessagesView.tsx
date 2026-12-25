'use client';

import { SEED_RIDERS, timeAgo, useChatStore, type ChatThread } from '@freshlyhub/core';
import { Avatar, ButtonLink, EmptyState, Skeleton, cn } from '@freshlyhub/ui-web';
import { ChatCircleText } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Composer, MessageList } from './Conversation';
import { DataGate, PageHeader, useNow } from './shared';

const WITH_LABEL: Record<ChatThread['with'], string> = { support: 'Support', store: 'Store', rider: 'Delivery partner', customer: 'Customer' };
// Fixed colours keep white initials readable in both themes.
const WITH_COLOR: Record<ChatThread['with'], string> = { support: '#0C8346', store: '#A8620F', rider: '#1C5A8E', customer: '#7A3E9D' };
const threadColor = (t: ChatThread) => (t.with === 'rider' ? (SEED_RIDERS.find((r) => r.name === t.title)?.avatarColor ?? WITH_COLOR.rider) : WITH_COLOR[t.with]);
const PANE_HEIGHT = 'h-[min(640px,calc(100dvh-240px))] min-h-[420px]';
// On phones the list page grows with its content; from lg up both panes share one fixed-height frame.
const PANE_HEIGHT_DESKTOP = 'lg:h-[min(640px,calc(100dvh-240px))] lg:min-h-[420px]';

function ThreadList({ threads, activeId }: { threads: ChatThread[]; activeId?: string }) {
  const now = useNow(60000);
  return (
    <nav aria-label="Conversations" className="h-full overflow-y-auto">
      <ul className="divide-y divide-hairline-soft">
        {threads.map((t) => {
          const last = t.messages[t.messages.length - 1];
          const current = t.id === activeId;
          return (
            <li key={t.id}>
              <Link href={`/account/messages/${t.id}`} aria-current={current ? 'page' : undefined} className={cn('flex items-start gap-3 px-4 py-3.5 transition-colors', current ? 'bg-surface-strong' : 'hover:bg-surface-soft')}>
                <Avatar name={t.title} color={threadColor(t)} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-title-sm text-ink">{t.title}</span>
                    {last ? <span className="tabular shrink-0 text-caption-sm text-muted">{timeAgo(last.at, new Date(now))}</span> : null}
                  </span>
                  <span className="block truncate text-caption-sm text-muted">{WITH_LABEL[t.with]}</span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span className={cn('min-w-0 flex-1 truncate text-body-sm', t.unread > 0 ? 'font-semibold text-ink' : 'text-body')}>{last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'No messages yet'}</span>
                    {t.unread > 0 ? (
                      <span className="tabular shrink-0 rounded-full bg-ink px-1.5 py-px text-badge text-canvas">
                        {t.unread}
                        <span className="sr-only"> unread</span>
                      </span>
                    ) : null}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Thread({ thread }: { thread: ChatThread }) {
  const send = useChatStore((s) => s.send);
  const markRead = useChatStore((s) => s.markRead);
  const [typing, setTyping] = useState(false);
  const last = thread.messages[thread.messages.length - 1];

  // Reading the conversation clears its unread count, including for replies that arrive while it is open.
  useEffect(() => {
    if (thread.unread > 0) markRead(thread.id);
  }, [thread.id, thread.unread, markRead]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-hairline px-4 py-3">
        <Avatar name={thread.title} color={threadColor(thread)} size={40} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-title-md text-ink">{thread.title}</h2>
          <p className="truncate text-caption-sm text-muted">{thread.subtitle}</p>
        </div>
        {thread.orderId ? (
          <ButtonLink href={`/order/${thread.orderId}`} variant="ghost">
            View order
          </ButtonLink>
        ) : null}
      </header>
      <MessageList
        className="min-h-0 flex-1"
        messages={thread.messages}
        themName={thread.title}
        typing={typing && last?.from === 'me'}
        empty={`Say hello to ${thread.title}. Replies usually arrive within a couple of minutes.`}
      />
      <Composer
        label={`Message to ${thread.title}`}
        placeholder="Write a message"
        onSend={(text) => {
          send(thread.id, text);
          // The store answers after about 1.4 seconds; show that someone is replying until then.
          setTyping(true);
          window.setTimeout(() => setTyping(false), 1500);
        }}
      />
    </div>
  );
}

function Messages({ threadId }: { threadId?: string }) {
  const threads = useChatStore((s) => s.threads);
  const active = threads.find((t) => t.id === threadId);

  if (threads.length === 0) {
    return <EmptyState icon={<ChatCircleText />} title="No conversations yet" body="Chats with support, stores and delivery partners will show here." action={<ButtonLink href="/account/support">Go to support</ButtonLink>} />;
  }

  return (
    <div className={cn('overflow-hidden rounded-md border border-hairline lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]', threadId ? PANE_HEIGHT : PANE_HEIGHT_DESKTOP)}>
      <div className={cn('min-h-0 lg:border-r lg:border-hairline', threadId && 'hidden lg:block')}>
        <ThreadList threads={threads} activeId={threadId} />
      </div>
      <div className={cn('min-h-0', threadId ? 'h-full' : 'hidden lg:block')}>
        {active ? (
          <Thread key={active.id} thread={active} />
        ) : threadId ? (
          <EmptyState icon={<ChatCircleText />} title="We could not find this conversation" body="It may have been removed. Your other conversations are still listed." action={<ButtonLink href="/account/messages">See all messages</ButtonLink>} />
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center">
            <p className="max-w-xs text-body-sm text-muted">Choose a conversation from the list to read it and reply.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function MessagesView({ threadId }: { threadId?: string }) {
  return (
    <>
      <PageHeader title="Messages" description="Chats with support, stores and your delivery partners." className={threadId ? 'max-lg:mb-3' : undefined} />
      <DataGate skeleton={<Skeleton className={cn('w-full rounded-md', PANE_HEIGHT)} />}>
        <Messages threadId={threadId} />
      </DataGate>
    </>
  );
}
