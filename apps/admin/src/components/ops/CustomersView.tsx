'use client';

import { formatDate, formatPhone, formatPrice, useAdminStore, type Customer } from '@freshlyhub/core';
import { Avatar } from '@freshlyhub/ui-web';
import { useState } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';
import { CustomerStatusBadge } from './status';

type StatusFilter = 'all' | Customer['status'];
const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All customers' },
  { value: 'active', label: 'Active' },
  { value: 'blocked', label: 'Blocked' },
];

export function CustomersView() {
  const customers = useAdminStore((s) => s.customers);
  const [status, setStatus] = useState<StatusFilter>('all');
  const rows = customers.filter((c) => status === 'all' || c.status === status);

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Name',
      sortValue: (c) => c.name,
      cell: (c) => (
        <span className="inline-flex items-center gap-2.5 align-middle">
          <Avatar name={c.name} size={28} />
          {c.name}
        </span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      cell: (c) => (
        <span className="block">
          <span className="tabular block whitespace-nowrap">{formatPhone(c.phone)}</span>
          <span className="block text-caption-sm text-muted">{c.area}</span>
        </span>
      ),
    },
    { key: 'orders', header: 'Orders', align: 'right', sortValue: (c) => c.orders, cell: (c) => c.orders },
    { key: 'spend', header: 'Total spent', align: 'right', sortValue: (c) => c.spend, cell: (c) => formatPrice(c.spend) },
    { key: 'wallet', header: 'Wallet', align: 'right', hideBelow: 'md', sortValue: (c) => c.walletBalance, cell: (c) => formatPrice(c.walletBalance) },
    { key: 'status', header: 'Status', sortValue: (c) => c.status, cell: (c) => <CustomerStatusBadge status={c.status} /> },
    { key: 'joined', header: 'Joined', hideBelow: 'lg', sortValue: (c) => Date.parse(c.joinedAt), cell: (c) => <span className="tabular whitespace-nowrap">{formatDate(c.joinedAt)}</span> },
  ];

  return (
    <>
      <PageHeader title="Customers" description="Everyone who has ordered from FreshlyHub. Open a customer to see their orders, adjust their wallet or block the account." />
      <Panel flush>
        <DataTable
          label="Customers"
          rows={rows}
          columns={columns}
          rowKey={(c) => c.id}
          rowHref={(c) => `/customers/${c.id}`}
          searchText={(c) => `${c.name} ${c.phone} ${c.email ?? ''} ${c.area}`}
          searchPlaceholder="Search by name, phone, email or area"
          initialSort={{ key: 'spend', direction: 'desc' }}
          toolbar={<FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />}
          empty={customers.length === 0 ? 'No customers yet. They appear here after their first order.' : 'No customers have this status.'}
        />
      </Panel>
    </>
  );
}
