'use client';

import { DEFAULT_SETTINGS, MIN_POINTS_CONVERSION, formatDateTime, formatPrice, useWalletStore, type PointsTxn } from '@freshlyhub/core';
import { Button, ButtonLink, Card, EmptyState, IconButton, useToast } from '@freshlyhub/ui-web';
import { ArrowsLeftRight, Coins, Minus, Plus, Star } from '@phosphor-icons/react';
import { useId, useState, type FormEvent } from 'react';
import { AccountPage, HIT_AREA, SectionTitle } from './shared';

const RATE = DEFAULT_SETTINGS.rupeesPerHundredPoints;
const rupeesFor = (points: number) => (points / 100) * RATE;
const RUPEES_PER_POINT = Math.round(1 / DEFAULT_SETTINGS.pointsPerRupee);

function ConvertForm({ balance }: { balance: number }) {
  const toast = useToast();
  const id = useId();
  const convertible = Math.floor(balance / 100) * 100;
  const [raw, setRaw] = useState(convertible >= MIN_POINTS_CONVERSION ? String(MIN_POINTS_CONVERSION) : '');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const points = Number(raw) || 0;

  const change = (next: number) => {
    setRaw(String(Math.max(0, next)));
    setError(undefined);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    window.setTimeout(() => {
      // The store owns the rules (minimum, multiples of 100, balance) and returns the message to show.
      const problem = useWalletStore.getState().convertPoints(points);
      setBusy(false);
      if (problem) {
        setError(problem);
        return;
      }
      // The balance changes, which remounts this form with fresh defaults.
      toast(`${points} points converted. ${formatPrice(rupeesFor(points))} added to your wallet.`, { tone: 'success' });
    }, 600);
  };

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={id} className="mb-1.5 block text-caption text-body">
        Points to convert
      </label>
      <div className="flex items-center gap-2">
        <IconButton label="Convert 100 points fewer" variant="outline" className={HIT_AREA} disabled={points < 100} onClick={() => change(points - 100)}>
          <Minus weight="bold" className="size-4" />
        </IconButton>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={raw}
          maxLength={6}
          aria-invalid={!!error || undefined}
          aria-describedby={`${id}-help`}
          onChange={(e) => {
            setRaw(e.target.value.replace(/\D/g, ''));
            setError(undefined);
          }}
          className={`tabular h-11 w-full min-w-0 max-w-40 rounded-sm border bg-canvas px-3.5 text-center text-title-md text-ink outline-none focus:border-ink focus:shadow-[0_0_0_1px_var(--fh-ink)] ${error ? 'border-error shadow-[0_0_0_1px_var(--fh-error)]' : 'border-border-strong'}`}
        />
        <IconButton label="Convert 100 points more" variant="outline" className={HIT_AREA} disabled={points + 100 > balance} onClick={() => change(Math.floor(points / 100) * 100 + 100)}>
          <Plus weight="bold" className="size-4" />
        </IconButton>
        {convertible >= MIN_POINTS_CONVERSION ? (
          <Button variant="ghost" onClick={() => change(convertible)}>
            Use {convertible}
          </Button>
        ) : null}
      </div>
      <div id={`${id}-help`} className="mt-2">
        {error ? (
          <p className="text-caption-sm text-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="text-caption-sm text-muted">
            Multiples of 100, at least {MIN_POINTS_CONVERSION} at a time.
          </p>
        )}
        <p className="tabular mt-2 text-body-sm text-ink" aria-live="polite">
          {points > 0 ? (
            <>
              {points} points become <strong className="font-semibold">{formatPrice(rupeesFor(points))}</strong> of wallet money.
            </>
          ) : (
            'Enter points to see their rupee value.'
          )}
        </p>
      </div>
      <Button type="submit" size="lg" className="mt-4" loading={busy} icon={<ArrowsLeftRight className="size-5" aria-hidden="true" />}>
        Convert to wallet money
      </Button>
    </form>
  );
}

function PointsRow({ txn }: { txn: PointsTxn }) {
  const earned = txn.type === 'earned';
  return (
    <li className="flex items-center gap-3 py-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-soft text-body" aria-hidden="true">
        {earned ? <Plus className="size-5" /> : <ArrowsLeftRight className="size-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-title-sm text-ink">{txn.title}</p>
        <p className="tabular mt-0.5 text-caption-sm text-muted">
          {earned ? 'Earned' : 'Converted'}, {formatDateTime(txn.at)}
        </p>
      </div>
      <p className="tabular shrink-0 text-title-sm text-ink">
        <span className="sr-only">{earned ? 'Earned ' : 'Used '}</span>
        <span aria-hidden="true">{earned ? '+' : '\u2212'}</span>
        {txn.points}
        <span className="sr-only"> points</span>
      </p>
    </li>
  );
}

function Points() {
  const points = useWalletStore((s) => s.points);
  const history = useWalletStore((s) => s.pointsTxns);
  const convertible = Math.floor(points / 100) * 100;
  const canConvert = convertible >= MIN_POINTS_CONVERSION;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card as="section" className="p-5">
          <p className="text-caption text-muted">Points balance</p>
          <p className="tabular text-eta text-ink">{points}</p>
          <p className="mt-1 text-body-sm text-muted">
            {canConvert
              ? `You can turn ${convertible} of them into ${formatPrice(rupeesFor(convertible))} of wallet money now.`
              : `Reach ${MIN_POINTS_CONVERSION} points to convert. You need ${MIN_POINTS_CONVERSION - points} more.`}
          </p>
          <p className="mt-3 text-caption-sm text-muted">
            Every 100 points are worth {formatPrice(RATE)}.
          </p>
        </Card>

        <Card as="section" className="p-5">
          <h2 className="mb-3 text-display-sm text-ink">Convert to wallet money</h2>
          <ConvertForm key={points} balance={points} />
        </Card>
      </div>

      <section aria-labelledby="points-earn">
        <SectionTitle id="points-earn">How to earn points</SectionTitle>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          <li className="rounded-md border border-hairline p-4">
            <Coins className="size-5 text-body" aria-hidden="true" />
            <p className="mt-2 text-title-sm text-ink">Shop</p>
            <p className="mt-0.5 text-body-sm text-muted">1 point for every {formatPrice(RUPEES_PER_POINT)} of items you order.</p>
          </li>
          <li className="rounded-md border border-hairline p-4">
            <Star className="size-5 text-body" aria-hidden="true" />
            <p className="mt-2 text-title-sm text-ink">Rate an order</p>
            <p className="mt-0.5 text-body-sm text-muted">10 points the first time you rate a delivered order.</p>
          </li>
          <li className="rounded-md border border-hairline p-4">
            <ArrowsLeftRight className="size-5 text-body" aria-hidden="true" />
            <p className="mt-2 text-title-sm text-ink">Convert</p>
            <p className="mt-0.5 text-body-sm text-muted">
              100 points become {formatPrice(RATE)} in your wallet, from {MIN_POINTS_CONVERSION} points upwards.
            </p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="points-history">
        <SectionTitle id="points-history">Points history</SectionTitle>
        {history.length === 0 ? (
          <EmptyState icon={<Coins />} title="No points yet" body="Place an order and your points will show here as soon as it is placed." action={<ButtonLink href="/shop">Start shopping</ButtonLink>} />
        ) : (
          <ul className="mt-1 divide-y divide-hairline-soft">
            {history.map((txn) => (
              <PointsRow key={txn.id} txn={txn} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function PointsView() {
  return (
    <AccountPage title="Points" description="Earn points on every order and turn them into wallet money." rows={3} rowClassName="h-28">
      <Points />
    </AccountPage>
  );
}
