'use client';

import type { ServiceArea, Store } from '@freshlyhub/core';
import { Button, Input } from '@freshlyhub/ui-web';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { useState } from 'react';
import { NotifyForm } from './NotifyForm';
import { formatClock } from './ui';

/** Every area we deliver to, grouped by the hub that serves it, filterable by name or pincode. */
export function AreaDirectory({ areas, hubs }: { areas: ServiceArea[]; hubs: Store[] }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const matches = q ? areas.filter((a) => a.area.toLowerCase().includes(q) || a.pincode.startsWith(q)) : areas;
  const groups = hubs.map((hub) => ({ hub, list: matches.filter((a) => a.storeId === hub.id).sort((a, b) => a.etaMin - b.etaMin) })).filter((g) => g.list.length > 0);

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-[440px]">
        <Input
          label="Search by area or pincode"
          type="search"
          name="q"
          enterKeyHint="search"
          placeholder="Beltola or 781028"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          prefix={<MagnifyingGlass className="size-5" aria-hidden="true" />}
        />
      </form>
      <p className="mt-2 text-caption text-muted" role="status" aria-live="polite">
        {q ? (matches.length === 0 ? 'No area matches.' : matches.length === 1 ? '1 area matches.' : `${matches.length} areas match.`) : `${areas.length} areas, served from ${hubs.length} hubs.`}
      </p>

      {groups.length === 0 ? (
        <div className="mt-8 max-w-[640px] rounded-lg border border-hairline p-6">
          <h2 className="text-display-sm text-ink">We do not deliver to &ldquo;{query.trim()}&rdquo; yet</h2>
          <p className="mt-1.5 text-body-md text-body">Check the spelling, or try the 6-digit pincode. If we are simply not there yet, leave your number and we will tell you when we are.</p>
          <div className="mt-4">
            <NotifyForm key={query.trim()} idPrefix="areas-notify" success={`Noted. We will text {phone} once, on the day we start delivering to ${query.trim()}.`} />
          </div>
          <Button variant="ghost" className="-ml-3 mt-3 underline underline-offset-4" onClick={() => setQuery('')}>
            Show all areas
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          {groups.map(({ hub, list }) => (
            <section key={hub.id} aria-labelledby={`hub-${hub.id}`}>
              <h2 id={`hub-${hub.id}`} className="text-display-lg text-ink">
                From {hub.name}
              </h2>
              <p className="mt-1 text-body-sm text-muted">
                {hub.address}. Open {formatClock(hub.opensAt)} to {formatClock(hub.closesAt)}.
              </p>
              <table className="mt-4 w-full text-left">
                <caption className="sr-only">Areas served from {hub.name}</caption>
                <thead>
                  <tr className="border-b border-ink text-caption text-muted">
                    <th scope="col" className="py-2 pr-4 font-medium">Area</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Pincode</th>
                    <th scope="col" className="py-2 text-right font-medium">Delivery</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((area) => (
                    <tr key={area.pincode} className="border-b border-hairline">
                      <th scope="row" className="py-3.5 pr-4 text-title-md font-semibold text-ink">{area.area}</th>
                      <td className="tabular py-3.5 pr-4 text-body-md text-body">{area.pincode}</td>
                      <td className="tabular py-3.5 text-right text-title-md text-ink">{area.etaMin} min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
