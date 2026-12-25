'use client';

import { isActiveOrder, useAdminStore, type Rider } from '@freshlyhub/core';
import { Avatar, ButtonLink, EmptyState, cn } from '@freshlyhub/ui-web';
import { Moped } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useElementWidth } from '@/components/charts/frame';
import { PageHeader, Panel } from '@/components/kit';
import { CityMap, mapPoint, zonePosition } from './map';
import { VEHICLE_LABEL } from './status';
import { useReducedMotion } from './time';

type LiveStatus = 'delivering' | 'available' | 'offline';
const STATUS_LABEL: Record<LiveStatus, string> = { delivering: 'On a delivery', available: 'Available', offline: 'Offline' };
const STATUS_ORDER: LiveStatus[] = ['delivering', 'available', 'offline'];

const DRIFT_MS = 2600;
const STEP = 0.012;
const REACH = 0.035;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The mark for each status. Shape carries the status as well as colour: a filled disc with a
 * light core is on a delivery, a ring is available, a small grey square is offline.
 */
function StatusGlyph({ status }: { status: LiveStatus }) {
  if (status === 'delivering') {
    return (
      <>
        <circle r={9} fill="var(--fh-primary)" stroke="var(--fh-canvas)" strokeWidth={2} />
        <circle r={3} fill="var(--fh-canvas)" />
      </>
    );
  }
  if (status === 'available') return <circle r={8} fill="var(--fh-canvas)" stroke="var(--fh-primary)" strokeWidth={3} />;
  return <rect x={-6} y={-6} width={12} height={12} rx={2} fill="var(--fh-muted-soft)" stroke="var(--fh-canvas)" strokeWidth={2} />;
}

function LegendItem({ status, value }: { status: LiveStatus; value: number }) {
  return (
    <div className="flex items-center gap-2.5 rounded-sm border border-hairline bg-canvas px-3 py-2">
      <svg width={22} height={22} viewBox="-11 -11 22 22" aria-hidden="true">
        <StatusGlyph status={status} />
      </svg>
      <span className="text-caption text-body">{STATUS_LABEL[status]}</span>
      <span className="tabular text-title-md text-ink">{value}</span>
    </div>
  );
}

export function RidersLiveView() {
  const riders = useAdminStore((s) => s.riders);
  const orders = useAdminStore((s) => s.orders);
  const stores = useAdminStore((s) => s.stores);
  const reduced = useReducedMotion();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, { dx: number; dy: number }>>({});

  const approved = riders.filter((r) => r.kycStatus === 'approved');
  const waiting = riders.length - approved.length;
  const loadOf = (rider: Rider) => orders.filter((o) => o.riderId === rider.id && isActiveOrder(o.status)).length;
  const statusOf = (rider: Rider): LiveStatus => (!rider.isOnline ? 'offline' : loadOf(rider) > 0 ? 'delivering' : 'available');
  const counts = STATUS_ORDER.map((status) => ({ status, value: approved.filter((r) => statusOf(r) === status).length }));
  const listed = [...approved].sort((a, b) => STATUS_ORDER.indexOf(statusOf(a)) - STATUS_ORDER.indexOf(statusOf(b)) || a.name.localeCompare(b.name));
  const movingKey = approved
    .filter((r) => r.isOnline)
    .map((r) => r.id)
    .join(',');

  // Partners who are online drift a little every few seconds so the map reads as live. Nothing moves under reduced motion.
  useEffect(() => {
    if (reduced || !movingKey) return;
    const ids = movingKey.split(',');
    const timer = window.setInterval(() => {
      const steps = ids.map(() => ({ dx: (Math.random() - 0.5) * 2 * STEP, dy: (Math.random() - 0.5) * 2 * STEP }));
      setOffsets((prev) => {
        const next = { ...prev };
        ids.forEach((id, i) => {
          const at = prev[id] ?? { dx: 0, dy: 0 };
          next[id] = { dx: clamp(at.dx + steps[i].dx, -REACH, REACH), dy: clamp(at.dy + steps[i].dy, -REACH, REACH) };
        });
        return next;
      });
    }, DRIFT_MS);
    return () => window.clearInterval(timer);
  }, [reduced, movingKey]);

  const height = Math.round(clamp(width * 0.68, 320, 560));
  const summary = `Map preview of the Guwahati service zones. ${counts.map((c) => `${c.value} ${STATUS_LABEL[c.status].toLowerCase()}`).join(', ')}. The list beside the map names each delivery partner.`;

  return (
    <>
      <PageHeader
        title="Live map"
        back={{ href: '/riders', label: 'Delivery partners' }}
        description="Where approved delivery partners are right now. The map is a drawn preview of the service zones, not to scale."
        actions={
          <ButtonLink href="/orders?filter=unassigned" variant="secondary" size="md">
            Orders waiting for a rider
          </ButtonLink>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3" role="group" aria-label="Delivery partners by status">
        {counts.map((c) => (
          <LegendItem key={c.status} status={c.status} value={c.value} />
        ))}
        <div className="flex items-center gap-2.5 rounded-sm border border-hairline bg-canvas px-3 py-2">
          <svg width={22} height={22} viewBox="-11 -11 22 22" aria-hidden="true">
            <rect x={-5} y={-5} width={10} height={10} fill="var(--fh-ink)" transform="rotate(45)" />
          </svg>
          <span className="text-caption text-body">Store or hub</span>
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel flush className="overflow-hidden">
          <div ref={ref} className="relative" style={{ height }}>
            {width > 0 ? (
              <CityMap width={width} height={height} title={summary}>
                {stores.map((store) => {
                  const p = mapPoint(zonePosition(store.area), width, height);
                  return <rect key={store.id} x={p.x - 5} y={p.y - 5} width={10} height={10} fill="var(--fh-ink)" stroke="var(--fh-canvas)" strokeWidth={1.5} transform={`rotate(45 ${p.x.toFixed(1)} ${p.y.toFixed(1)})`} />;
                })}
                {listed.map((rider) => {
                  const offset = offsets[rider.id] ?? { dx: 0, dy: 0 };
                  const p = mapPoint({ x: clamp(rider.position.x + offset.dx, 0.03, 0.97), y: clamp(rider.position.y + offset.dy, 0.16, 0.95) }, width, height);
                  const status = statusOf(rider);
                  const active = activeId === rider.id;
                  return (
                    <g key={rider.id} style={{ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`, transition: reduced ? undefined : `transform ${DRIFT_MS}ms linear` }} onPointerEnter={() => setActiveId(rider.id)} onPointerLeave={() => setActiveId(null)}>
                      <circle r={18} fill="var(--fh-primary)" opacity={active ? 0.2 : 0} />
                      <StatusGlyph status={status} />
                      <text y={24} textAnchor="middle" style={{ fontSize: 11, fontWeight: active ? 700 : 500, fill: 'var(--fh-ink)', paintOrder: 'stroke', stroke: 'var(--fh-surface-soft)', strokeWidth: 3, strokeLinejoin: 'round' }}>
                        {rider.name.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
              </CityMap>
            ) : null}
            <span className="absolute bottom-3 left-3 rounded-[6px] bg-canvas px-2 py-1 text-badge text-muted shadow-float">Map preview</span>
          </div>
          <p className="border-t border-hairline px-5 py-3 text-caption-sm text-muted">
            {reduced ? 'Positions are held still because your device asks for reduced motion.' : 'Positions of partners who are online refresh every few seconds.'}
            {waiting > 0 ? ` ${waiting} ${waiting === 1 ? 'partner is' : 'partners are'} not shown because their KYC is not approved.` : ''}
          </p>
        </Panel>

        <Panel title="Delivery partners" description="Point at or focus a name to find it on the map" flush>
          {listed.length === 0 ? (
            <EmptyState icon={<Moped />} title="No approved delivery partners" body="Partners appear here once their KYC application is approved." />
          ) : (
            <ul>
              {listed.map((rider) => {
                const status = statusOf(rider);
                const load = loadOf(rider);
                return (
                  <li key={rider.id} className="border-b border-hairline-soft last:border-0">
                    <Link
                      href={`/riders/${rider.id}`}
                      onPointerEnter={() => setActiveId(rider.id)}
                      onPointerLeave={() => setActiveId(null)}
                      onFocus={() => setActiveId(rider.id)}
                      onBlur={() => setActiveId(null)}
                      className={cn('flex items-center gap-3 px-5 py-3 transition-colors', activeId === rider.id ? 'bg-primary-tint' : 'hover:bg-surface-soft')}
                    >
                      <Avatar name={rider.name} color={rider.avatarColor} size={34} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-title-sm text-ink">{rider.name}</span>
                        <span className="block truncate text-caption-sm text-muted">
                          {VEHICLE_LABEL[rider.vehicle]}, {rider.zone}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-caption text-body">
                        <svg width={18} height={18} viewBox="-11 -11 22 22" aria-hidden="true">
                          <StatusGlyph status={status} />
                        </svg>
                        {status === 'delivering' ? `${load} in hand` : STATUS_LABEL[status]}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
