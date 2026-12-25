'use client';

import { formatPhone, formatPrice, useAdminStore, type KycStatus, type Rider } from '@freshlyhub/core';
import { Avatar, ButtonLink } from '@freshlyhub/ui-web';
import { MapTrifold, Star } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';
import { count } from './analytics';
import { KYC_LABEL, KycBadge, OnlineBadge, VEHICLE_LABEL } from './status';
import { ActiveFilterNote } from './ui';

type KycFilter = 'all' | KycStatus;
type OnlineFilter = 'all' | 'online' | 'offline';

const KYC_OPTIONS: { value: KycFilter; label: string }[] = [{ value: 'all', label: 'Any status' }, ...(['in_review', 'approved', 'rejected', 'not_started'] as const).map((value) => ({ value, label: KYC_LABEL[value] }))];
const ONLINE_OPTIONS: { value: OnlineFilter; label: string }[] = [
  { value: 'all', label: 'Everyone' },
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
];

export function RidersView({ initialKyc = 'all' }: { initialKyc?: KycFilter }) {
  const riders = useAdminStore((s) => s.riders);
  const router = useRouter();
  const [kyc, setKyc] = useState<KycFilter>(initialKyc);
  const [online, setOnline] = useState<OnlineFilter>('all');

  const rows = riders.filter((r) => (kyc === 'all' || r.kycStatus === kyc) && (online === 'all' || r.isOnline === (online === 'online')));
  const cameFromDashboard = initialKyc === 'in_review' && kyc === 'in_review';

  const columns: Column<Rider>[] = [
    {
      key: 'name',
      header: 'Name',
      sortValue: (r) => r.name,
      cell: (r) => (
        <span className="inline-flex items-center gap-2.5 align-middle">
          <Avatar name={r.name} color={r.avatarColor} size={28} />
          {r.name}
        </span>
      ),
    },
    { key: 'phone', header: 'Phone', hideBelow: 'md', cell: (r) => <span className="tabular whitespace-nowrap">{formatPhone(r.phone)}</span> },
    { key: 'vehicle', header: 'Vehicle', hideBelow: 'lg', sortValue: (r) => VEHICLE_LABEL[r.vehicle], cell: (r) => VEHICLE_LABEL[r.vehicle] },
    { key: 'zone', header: 'Zone', sortValue: (r) => r.zone, cell: (r) => r.zone },
    { key: 'kyc', header: 'KYC', sortValue: (r) => KYC_LABEL[r.kycStatus], cell: (r) => <KycBadge status={r.kycStatus} /> },
    { key: 'online', header: 'Availability', sortValue: (r) => (r.isOnline ? 0 : 1), cell: (r) => <OnlineBadge online={r.isOnline} /> },
    {
      key: 'rating',
      header: 'Rating',
      align: 'right',
      sortValue: (r) => r.rating,
      cell: (r) =>
        r.deliveries ? (
          <span className="inline-flex items-center justify-end gap-1">
            <Star weight="fill" className="size-3 text-ink" aria-hidden="true" />
            {r.rating.toFixed(1)}
            <span className="sr-only">out of 5</span>
          </span>
        ) : (
          <span className="text-muted">No ratings yet</span>
        ),
    },
    { key: 'deliveries', header: 'Deliveries', align: 'right', sortValue: (r) => r.deliveries, cell: (r) => count(r.deliveries) },
    { key: 'cash', header: 'Cash in hand', align: 'right', hideBelow: 'md', sortValue: (r) => r.cashInHand, cell: (r) => formatPrice(r.cashInHand) },
  ];

  return (
    <>
      <PageHeader
        title="Delivery partners"
        description="Everyone who delivers for FreshlyHub, with their verification status, availability and cash to deposit."
        actions={
          <ButtonLink href="/riders/live" variant="secondary" size="md" icon={<MapTrifold className="size-4" />}>
            Open live map
          </ButtonLink>
        }
      />
      {cameFromDashboard ? (
        <ActiveFilterNote
          onClear={() => {
            setKyc('all');
            router.replace('/riders');
          }}
        >
          Showing applications waiting for a KYC decision.
        </ActiveFilterNote>
      ) : null}
      <Panel flush>
        <DataTable
          label="Delivery partners"
          rows={rows}
          columns={columns}
          rowKey={(r) => r.id}
          rowHref={(r) => `/riders/${r.id}`}
          searchText={(r) => `${r.name} ${r.phone} ${r.zone} ${r.vehicleNumber}`}
          searchPlaceholder="Search by name, phone or zone"
          initialSort={{ key: 'name', direction: 'asc' }}
          toolbar={
            <>
              <FilterSelect label="KYC" value={kyc} onChange={setKyc} options={KYC_OPTIONS} />
              <FilterSelect label="Availability" value={online} onChange={setOnline} options={ONLINE_OPTIONS} />
            </>
          }
          empty={riders.length === 0 ? 'No delivery partners have signed up yet.' : 'No delivery partners match these filters. Set both filters back to see everyone.'}
        />
      </Panel>
    </>
  );
}
