'use client';

import { SERVICE_AREAS, formatPrice, useAdminStore } from '@freshlyhub/core';
import { Badge, Button, Notice, useToast } from '@freshlyhub/ui-web';
import { ArrowCounterClockwise } from '@phosphor-icons/react';
import { useState } from 'react';
import { InlineNumber, Switch } from '@/components/catalog/fields';
import { MapPreview, projectLatLng, type MapZone } from '@/components/catalog/MapPreview';
import { DataTable, PageHeader, Panel, StatCard, type Column } from '@/components/kit';

interface ZoneRow {
  pincode: string;
  area: string;
  storeId: string;
  etaMin: number;
  /** Delivery fee for this zone only. Undefined means the standard fee from Settings applies. */
  feeOverride?: number;
  active: boolean;
}

/** Rough positions on the drawn map, 0 to 1 on each axis. Zones have no coordinates in the data. */
const ZONE_POSITIONS: Record<string, { x: number; y: number }> = {
  '781024': { x: 0.55, y: 0.33 },
  '781005': { x: 0.43, y: 0.3 },
  '781003': { x: 0.33, y: 0.22 },
  '781006': { x: 0.62, y: 0.55 },
  '781001': { x: 0.19, y: 0.24 },
  '781007': { x: 0.3, y: 0.45 },
  '781028': { x: 0.72, y: 0.8 },
  '781022': { x: 0.9, y: 0.68 },
  '781019': { x: 0.45, y: 0.7 },
  '781036': { x: 0.8, y: 0.5 },
};

const seedRows = (): ZoneRow[] => SERVICE_AREAS.map((a) => ({ pincode: a.pincode, area: a.area, storeId: a.storeId, etaMin: a.etaMin, active: true }));

export function ZonesView() {
  const stores = useAdminStore((s) => s.stores);
  const standardFee = useAdminStore((s) => s.settings.deliveryFee);
  const toast = useToast();
  const [zones, setZones] = useState<ZoneRow[]>(seedRows);

  const patch = (pincode: string, changes: Partial<ZoneRow>) => setZones((list) => list.map((z) => (z.pincode === pincode ? { ...z, ...changes } : z)));
  const storeName = (id: string) => stores.find((s) => s.id === id)?.name ?? 'Store removed';
  const hubIds = [...new Set(zones.map((z) => z.storeId))];

  const active = zones.filter((z) => z.active);
  const avgEta = active.length > 0 ? Math.round(active.reduce((sum, z) => sum + z.etaMin, 0) / active.length) : 0;
  const overrides = zones.filter((z) => z.feeOverride !== undefined).length;
  const changed = JSON.stringify(zones) !== JSON.stringify(seedRows());

  const columns: Column<ZoneRow>[] = [
    { key: 'area', header: 'Area', sortValue: (z) => z.area.toLowerCase(), cell: (z) => <span className="font-semibold text-ink">{z.area}</span> },
    { key: 'pincode', header: 'Pincode', sortValue: (z) => z.pincode, cell: (z) => <span className="tabular">{z.pincode}</span> },
    { key: 'hub', header: 'Served from', hideBelow: 'md', sortValue: (z) => storeName(z.storeId), cell: (z) => storeName(z.storeId) },
    {
      key: 'eta',
      header: 'ETA',
      align: 'right',
      cell: (z) => (
        <InlineNumber
          label={`Delivery time for ${z.area} in minutes`}
          value={z.etaMin}
          min={5}
          max={90}
          suffix="min"
          onCommit={(next) => {
            if (next === undefined) return;
            patch(z.pincode, { etaMin: next });
            toast(`ETA for ${z.area} set to ${next} min in this preview`);
          }}
        />
      ),
    },
    {
      key: 'fee',
      header: 'Delivery fee override',
      align: 'right',
      cell: (z) => (
        <InlineNumber
          label={`Delivery fee override for ${z.area} in rupees. Leave blank to use the standard fee.`}
          value={z.feeOverride}
          min={0}
          max={500}
          allowBlank
          prefix={'\u20b9'}
          placeholder={String(standardFee)}
          onCommit={(next) => {
            patch(z.pincode, { feeOverride: next });
            toast(next === undefined ? `${z.area} uses the standard ${formatPrice(standardFee)} delivery fee in this preview` : `Delivery fee for ${z.area} set to ${formatPrice(next)} in this preview`);
          }}
        />
      ),
    },
    {
      key: 'active',
      header: 'Delivering',
      cell: (z) => (
        <Switch
          label={`Deliver to ${z.area}`}
          hideLabel
          checked={z.active}
          onLabel="Active"
          offLabel="Paused"
          onChange={(next) => {
            patch(z.pincode, { active: next });
            toast(`${z.area} ${z.pincode} ${next ? 'resumed' : 'paused'} in this preview`);
          }}
        />
      ),
    },
  ];

  const mapZones: MapZone[] = zones.map((z) => ({ id: z.pincode, ...(ZONE_POSITIONS[z.pincode] ?? { x: 0.5, y: 0.5 }), label: z.area, active: z.active, group: Math.max(0, hubIds.indexOf(z.storeId)) % 2 }));

  return (
    <>
      <PageHeader
        title="Service zones"
        description="The pincodes FreshlyHub delivers to, the hub that serves each one and the delivery time customers are promised."
        actions={
          <Button
            variant="secondary"
            icon={<ArrowCounterClockwise className="size-4" />}
            disabled={!changed}
            onClick={() => {
              setZones(seedRows());
              toast('Zone preview reset to the saved zones');
            }}
          >
            Reset preview
          </Button>
        }
      />

      <Notice tone="warning" className="mb-6">
        Zone changes on this page are a preview. There is no zones table behind the console yet, so edits stay on this page only, are lost when you leave or reload it, and never reach customers. They will save properly once the backend exists.
      </Notice>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard label="Zones delivering" value={`${active.length} of ${zones.length}`} hint={zones.length - active.length > 0 ? `${zones.length - active.length} paused in this preview` : 'All zones are active'} />
        <StatCard label="Average promised time" value={active.length > 0 ? `${avgEta} min` : 'None'} hint="Across zones that are delivering" />
        <StatCard label="Fee overrides" value={String(overrides)} hint={`Standard delivery fee is ${formatPrice(standardFee)}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Panel flush className="self-start">
          <DataTable label="Service zones" rows={zones} columns={columns} rowKey={(z) => z.pincode} searchText={(z) => `${z.area} ${z.pincode} ${storeName(z.storeId)}`} searchPlaceholder="Search area or pincode" initialSort={{ key: 'area', direction: 'asc' }} pageSize={20} empty="No service zones are defined." />
        </Panel>

        <div className="grid content-start gap-3">
          <MapPreview
            label={`Drawn coverage map. ${active.length} of ${zones.length} zones are delivering.`}
            zones={mapZones}
            pins={stores.filter((s) => hubIds.includes(s.id)).map((s) => ({ id: s.id, ...projectLatLng(s.lat, s.lng), label: s.name.replace('FreshlyHub ', '') + ' hub', highlighted: true }))}
          />
          <ul className="grid gap-1.5 text-caption-sm text-muted">
            {hubIds.map((id, index) => (
              <li key={id} className="flex items-center gap-2">
                <Badge tone={index % 2 === 0 ? 'success' : 'warning'}>{index % 2 === 0 ? 'Solid outline' : 'Dashed outline'}</Badge>
                Served from {storeName(id)}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <Badge tone="neutral">Dotted, faded</Badge>
              Paused zones, also labelled &quot;paused&quot;
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
