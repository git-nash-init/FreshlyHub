'use client';

import { SERVICE_AREAS, getStore, useAddressStore, validatePincode, type ServiceArea } from '@freshlyhub/core';
import { Button, Chip, Input } from '@freshlyhub/ui-web';
import { MapPin } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { NotifyForm } from './NotifyForm';
import { TEXT_LINK, cx, formatClock } from './ui';

type Result = { kind: 'found'; area: ServiceArea } | { kind: 'missing'; place: string } | null;

const normalise = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

/** Matches a typed area name or pincode against the areas we serve. */
function findArea(input: string): ServiceArea | undefined {
  const q = normalise(input);
  if (/^\d+$/.test(q)) return SERVICE_AREAS.find((a) => a.pincode === q);
  return (
    SERVICE_AREAS.find((a) => a.area.toLowerCase() === q) ??
    SERVICE_AREAS.find((a) => a.area.toLowerCase().startsWith(q) || q.includes(a.area.toLowerCase())) ??
    (q.length >= 3 ? SERVICE_AREAS.find((a) => a.area.toLowerCase().includes(q)) : undefined)
  );
}

/**
 * The delivery promise, made testable: pick or type an area and get the real
 * ETA and the store it comes from, or an honest "not yet" with a way to be told.
 */
export function AreaChecker({ className }: { className?: string }) {
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<Result>(null);
  const setBrowsingArea = useAddressStore((s) => s.setBrowsingArea);

  function show(area: ServiceArea) {
    setError(undefined);
    setResult({ kind: 'found', area });
    // Carry the choice into the shop so it opens with this area's delivery time.
    setBrowsingArea({ area: area.area, pincode: area.pincode });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      setResult(null);
      setError('Type your area or 6-digit pincode, or pick an area below.');
      return;
    }
    if (/^\d+$/.test(q)) {
      const problem = validatePincode(q);
      if (problem) {
        setResult(null);
        setError(problem);
        return;
      }
    }
    const area = findArea(q);
    if (area) show(area);
    else {
      setError(undefined);
      setResult({ kind: 'missing', place: q });
    }
  }

  const store = result?.kind === 'found' ? getStore(result.area.storeId) : undefined;

  return (
    <section aria-labelledby="area-check-title" className={cx('min-w-0', className)}>
      <h2 id="area-check-title" className="text-title-md text-ink">
        Check delivery to your area
      </h2>
      <form onSubmit={onSubmit} noValidate className="mt-3 flex items-start gap-2">
        <Input
          id="area-check-input"
          label="Area or pincode"
          hideLabel
          name="area"
          autoComplete="postal-code"
          enterKeyHint="search"
          placeholder="Area or 6-digit pincode"
          value={query}
          error={error}
          onChange={(e) => {
            setQuery(e.target.value);
            if (error) setError(undefined);
          }}
          prefix={<MapPin className="size-5" aria-hidden="true" />}
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="dark" className="h-12! shrink-0 px-5">
          Check
        </Button>
      </form>

      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Areas we deliver to">
        {SERVICE_AREAS.map((area) => (
          <Chip
            key={area.pincode}
            selected={result?.kind === 'found' && result.area.pincode === area.pincode}
            onClick={() => {
              setQuery(area.area);
              show(area);
            }}
            className="max-sm:h-11"
          >
            {area.area}
          </Chip>
        ))}
      </div>

      <div className={cx('mt-5', result?.kind === 'missing' && 'rounded-lg border border-hairline p-5')}>
        <div aria-live="polite">
          {result?.kind === 'found' ? (
            <div className="flex items-start gap-5 rounded-lg bg-primary-tint p-5">
              <p className="tabular shrink-0 text-ink">
                <span className="block text-eta">{result.area.etaMin}</span>
                <span className="block text-title-sm">minutes</span>
              </p>
              <div className="min-w-0 border-l border-primary/20 pl-5">
                <p className="text-title-md text-ink">
                  We deliver to {result.area.area}, {result.area.pincode}
                </p>
                {store ? (
                  <p className="mt-1 text-body-sm text-body">
                    Your order is packed at {store.name}, open {formatClock(store.opensAt)} to {formatClock(store.closesAt)}. Fish and meat come from partner counters and take 15 to 25 minutes.
                  </p>
                ) : null}
              </div>
            </div>
          ) : result?.kind === 'missing' ? (
            <div>
              <p className="text-title-md text-ink">We do not deliver to {/^\d+$/.test(result.place) ? result.place : `\u201c${result.place}\u201d`} yet</p>
              <p className="mt-1 text-body-sm text-body">
                FreshlyHub covers {SERVICE_AREAS.length} areas of Guwahati today. Leave your number and we will tell you when we open near you.{' '}
                <Link href="/areas" className={TEXT_LINK}>
                  See all areas
                </Link>
              </p>
            </div>
          ) : null}
        </div>
        {result?.kind === 'missing' ? (
          <div className="mt-4">
            <NotifyForm key={result.place} idPrefix="hero-notify" success={`Noted. We will text {phone} once, on the day we start delivering to ${result.place}.`} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
