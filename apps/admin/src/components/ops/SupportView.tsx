'use client';

import { timeAgo, useAdminStore, type SupportTicket, type TicketPriority } from '@freshlyhub/core';
import { Tabs } from '@freshlyhub/ui-web';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';
import { PRIORITY_LABEL, PRIORITY_RANK, PriorityBadge, TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL, TicketStatusBadge } from './status';
import { useNow } from './time';
import { ActiveFilterNote } from './ui';

type StatusTab = 'all' | SupportTicket['status'];
export type PriorityFilter = 'all' | 'urgent_high' | TicketPriority;

const TABS: StatusTab[] = ['all', 'open', 'in_progress', 'resolved', 'closed'];
const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'Any priority' },
  { value: 'urgent_high', label: 'Urgent and high' },
  ...(['urgent', 'high', 'medium', 'low'] as const).map((value) => ({ value, label: PRIORITY_LABEL[value] })),
];

const lastActivity = (ticket: SupportTicket) => ticket.messages[ticket.messages.length - 1]?.at ?? ticket.createdAt;
/** The customer wrote last, so the ticket is waiting on staff. */
const awaitingReply = (ticket: SupportTicket) => ticket.messages[ticket.messages.length - 1]?.from === 'me' && (ticket.status === 'open' || ticket.status === 'in_progress');

export function SupportView({ initialPriority = 'all' }: { initialPriority?: PriorityFilter }) {
  const tickets = useAdminStore((s) => s.tickets);
  const router = useRouter();
  const now = useNow(60000);
  const [tab, setTab] = useState<StatusTab>('all');
  const [priority, setPriority] = useState<PriorityFilter>(initialPriority);

  const byPriority = tickets.filter((t) => priority === 'all' || (priority === 'urgent_high' ? t.priority === 'urgent' || t.priority === 'high' : t.priority === priority));
  const rows = byPriority.filter((t) => tab === 'all' || t.status === tab);
  const cameFromDashboard = initialPriority === 'urgent_high' && priority === 'urgent_high';

  const columns: Column<SupportTicket>[] = [
    { key: 'number', header: 'Ticket', sortValue: (t) => t.number, cell: (t) => t.number },
    {
      key: 'subject',
      header: 'Subject',
      cell: (t) => (
        <span className="block min-w-[12rem] max-w-sm">
          <span className="block truncate text-ink">{t.subject}</span>
          <span className="block text-caption-sm text-muted">
            {TICKET_CATEGORY_LABEL[t.category]}
            {awaitingReply(t) ? ', waiting for our reply' : ''}
          </span>
        </span>
      ),
    },
    { key: 'customer', header: 'Customer', hideBelow: 'md', sortValue: (t) => t.customerName ?? '', cell: (t) => t.customerName ?? <span className="text-muted">Not signed in</span> },
    { key: 'priority', header: 'Priority', sortValue: (t) => PRIORITY_RANK[t.priority], cell: (t) => <PriorityBadge priority={t.priority} /> },
    { key: 'status', header: 'Status', cell: (t) => <TicketStatusBadge status={t.status} /> },
    { key: 'messages', header: 'Messages', align: 'right', hideBelow: 'lg', cell: (t) => t.messages.length },
    { key: 'updated', header: 'Last activity', sortValue: (t) => Date.parse(lastActivity(t)), cell: (t) => <span className="tabular whitespace-nowrap">{timeAgo(lastActivity(t), new Date(now))}</span> },
  ];

  return (
    <>
      <PageHeader title="Support tickets" description="Questions and complaints from customers and partners. Open a ticket to reply or change its status." />
      {cameFromDashboard ? (
        <ActiveFilterNote
          onClear={() => {
            setPriority('all');
            router.replace('/support');
          }}
        >
          Showing tickets marked urgent or high priority.
        </ActiveFilterNote>
      ) : null}
      <Panel flush>
        <Tabs label="Filter tickets by status" value={tab} onChange={setTab} className="px-5" items={TABS.map((value) => ({ value, label: value === 'all' ? 'All' : TICKET_STATUS_LABEL[value], count: byPriority.filter((t) => value === 'all' || t.status === value).length }))} />
        <DataTable
          label="Support tickets"
          rows={rows}
          columns={columns}
          rowKey={(t) => t.id}
          rowHref={(t) => `/support/${t.id}`}
          searchText={(t) => `${t.number} ${t.subject} ${t.customerName ?? ''}`}
          searchPlaceholder="Search by ticket number, subject or customer"
          initialSort={{ key: 'updated', direction: 'desc' }}
          toolbar={<FilterSelect label="Priority" value={priority} onChange={setPriority} options={PRIORITY_OPTIONS} />}
          empty={tickets.length === 0 ? 'No tickets yet. They appear here when someone writes to support.' : 'No tickets match this status and priority. Try another tab or choose any priority.'}
        />
      </Panel>
    </>
  );
}
