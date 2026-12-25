'use client';

import { formatPrice } from '@freshlyhub/core';
import { Badge, KeyValue } from '@freshlyhub/ui-web';
import { useId, useState } from 'react';
import { RIDER_PAY } from './riderPay';

function Slider({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-title-sm text-ink">
          {label}
        </label>
        <output htmlFor={id} className="tabular text-title-md text-ink">
          {value} {value === 1 ? unit : `${unit}s`}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 h-11 w-full cursor-pointer accent-[var(--fh-primary)]" />
    </div>
  );
}

export function EarningsEstimator() {
  const [hours, setHours] = useState(5);
  const [days, setDays] = useState(6);

  const perDay = hours * RIDER_PAY.deliveriesPerHour;
  const deliveries = perDay * days;
  const base = deliveries * RIDER_PAY.basePerDelivery;
  const tips = deliveries * RIDER_PAY.tipPerDelivery;
  const dailyBonus = RIDER_PAY.bonusTiers.find((t) => perDay >= t.deliveries)?.bonus ?? 0;
  const bonus = dailyBonus * days;
  const fuel = deliveries * RIDER_PAY.fuelPerDelivery;
  const total = base + tips + bonus - fuel;

  return (
    <div className="rounded-lg border border-hairline bg-surface-card p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-display-sm text-ink">Estimate a week</h3>
        <Badge tone="warning">Illustrative figures</Badge>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-8">
        <Slider label="Hours a day" value={hours} min={2} max={10} unit="hour" onChange={setHours} />
        <Slider label="Days a week" value={days} min={1} max={7} unit="day" onChange={setDays} />
      </div>

      <div className="mt-5 border-t border-hairline pt-4" aria-live="polite">
        <KeyValue label={`Base pay, ${deliveries} deliveries at ${formatPrice(RIDER_PAY.basePerDelivery)}`} value={formatPrice(base)} />
        <KeyValue label={`Tips, at about ${formatPrice(RIDER_PAY.tipPerDelivery)} a delivery`} value={formatPrice(tips)} />
        <KeyValue label={dailyBonus ? `Daily bonus, ${formatPrice(dailyBonus)} on ${days === 1 ? '1 day' : `${days} days`}` : 'Daily bonus'} value={dailyBonus ? formatPrice(bonus) : 'Not reached'} tone={dailyBonus ? undefined : 'muted'} />
        <KeyValue label="Fuel, paid by you" value={`- ${formatPrice(fuel)}`} />
        <KeyValue label="About, for the week" value={formatPrice(total)} bold className="mt-1 border-t border-hairline pt-3" />
      </div>

      <p className="mt-4 text-caption-sm text-muted">
        An example, not a promise. It assumes about {RIDER_PAY.deliveriesPerHour} deliveries an hour, which is typical for a busy slot and lower on a quiet afternoon, and roughly {formatPrice(RIDER_PAY.fuelPerDelivery)} of petrol per delivery on a scooter. On a bicycle or e-bike your fuel cost is close to nothing. What you actually earn depends on how many orders come in while you are online.
      </p>
    </div>
  );
}
