'use client';

import { MIN_POINTS_CONVERSION, formatPrice, useAdminStore, type BusinessSettings } from '@freshlyhub/core';
import { ConfirmDialog, KeyValue, Notice, useToast } from '@freshlyhub/ui-web';
import { useRef, useState, type FormEvent } from 'react';
import { TextField } from '@/components/catalog/fields';
import { parseNumber, useBusy } from '@/components/catalog/hooks';
import { SaveBar } from '@/components/catalog/SaveBar';
import { useUnsavedGuard } from '@/components/catalog/useUnsavedGuard';
import { FormSection, PageHeader, Panel } from '@/components/kit';

interface Draft {
  pointsPerRupee: string;
  rupeesPerHundredPoints: string;
  referralReward: string;
}

const toDraft = (s: BusinessSettings): Draft => ({ pointsPerRupee: String(s.pointsPerRupee), rupeesPerHundredPoints: String(s.rupeesPerHundredPoints), referralReward: String(s.referralReward) });

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  const ppr = parseNumber(draft.pointsPerRupee);
  if (ppr === undefined || !/^\d+(\.\d{1,2})?$/.test(draft.pointsPerRupee.trim())) errors.pointsPerRupee = 'Enter a number with up to two decimals, such as 0.1.';
  else if (ppr > 10) errors.pointsPerRupee = 'Enter 10 or fewer points per rupee.';
  const rph = parseNumber(draft.rupeesPerHundredPoints);
  if (rph === undefined || !/^\d+(\.\d{1,2})?$/.test(draft.rupeesPerHundredPoints.trim())) errors.rupeesPerHundredPoints = 'Enter an amount in rupees, such as 10.';
  else if (rph > 100) errors.rupeesPerHundredPoints = 'Enter \u20b9100 or less for every 100 points.';
  if (!/^\d+$/.test(draft.referralReward.trim())) errors.referralReward = 'Enter a whole number of rupees. Use 0 to switch referral rewards off.';
  else if (Number(draft.referralReward) > 1000) errors.referralReward = 'Enter \u20b91,000 or less.';
  return errors;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function RewardsView() {
  const settings = useAdminStore((s) => s.settings);
  const updateSettings = useAdminStore((s) => s.updateSettings);
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [baseline, setBaseline] = useState<Draft>(() => toDraft(settings));
  const [draft, setDraft] = useState<Draft>(baseline);
  const [orderValue, setOrderValue] = useState('500');
  const [submitted, setSubmitted] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, run] = useBusy();

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const { dialog: leaveDialog } = useUnsavedGuard(dirty && !saving, 'the reward rules');
  const allErrors = validate(draft);
  const errors = submitted ? allErrors : {};
  const patch = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  // Worked example, recalculated from whatever is typed.
  const ppr = parseNumber(draft.pointsPerRupee);
  const rph = parseNumber(draft.rupeesPerHundredPoints);
  const order = parseNumber(orderValue);
  const ready = ppr !== undefined && rph !== undefined && order !== undefined;
  const points = ready ? Math.floor(order * ppr) : 0;
  const worth = ready ? round2((points * rph) / 100) : 0;
  const backPercent = ready ? round2(ppr * rph) : 0;
  const spendToConvert = ready && ppr > 0 ? Math.ceil(MIN_POINTS_CONVERSION / ppr) : undefined;
  const rupeesPerPoint = ppr && ppr > 0 ? round2(1 / ppr) : undefined;
  const referral = /^\d+$/.test(draft.referralReward.trim()) ? Number(draft.referralReward) : undefined;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(allErrors).length > 0) {
      toast('Fix the highlighted fields before saving the reward rules.', { tone: 'error' });
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const snapshot = draft;
    void run(() => {
      updateSettings({ pointsPerRupee: Number(snapshot.pointsPerRupee), rupeesPerHundredPoints: Number(snapshot.rupeesPerHundredPoints), referralReward: Number(snapshot.referralReward) });
      setBaseline(snapshot);
      setSubmitted(false);
      toast('Reward rules saved', { tone: 'success' });
    });
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <PageHeader title="Wallet and rewards" description="How customers earn points, what points are worth in wallet money, and what a referral pays." />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel>
          <FormSection title="Loyalty points" description="Customers earn points on what they spend and convert them to wallet money.">
            <TextField className="max-w-[240px]" label="Points earned per ₹1 spent" inputMode="decimal" value={draft.pointsPerRupee} onChange={(e) => patch({ pointsPerRupee: e.target.value })} error={errors.pointsPerRupee} hint={rupeesPerPoint ? `That is 1 point for every ${formatPrice(rupeesPerPoint)} spent.` : undefined} inputClassName="tabular" autoComplete="off" />
            <TextField className="max-w-[240px]" label="Wallet money for every 100 points" prefix={'\u20b9'} inputMode="decimal" value={draft.rupeesPerHundredPoints} onChange={(e) => patch({ rupeesPerHundredPoints: e.target.value })} error={errors.rupeesPerHundredPoints} hint={`Customers can convert once they hold ${MIN_POINTS_CONVERSION} points.`} inputClassName="tabular" autoComplete="off" />
          </FormSection>
          <FormSection title="Referrals" description="Credited to the wallet for each successful referral.">
            <TextField className="max-w-[240px]" label="Referral reward" prefix={'\u20b9'} inputMode="numeric" value={draft.referralReward} onChange={(e) => patch({ referralReward: e.target.value })} error={errors.referralReward} inputClassName="tabular" autoComplete="off" />
          </FormSection>
          <FormSection title="Wallet" description="The wallet itself has no settings here.">
            <p className="text-body-sm text-body">Wallet money comes from top-ups, refunds, converted points and referral rewards, and it does not expire. Whether customers can pay with the wallet is switched on or off under Payment methods in Settings.</p>
          </FormSection>
        </Panel>

        <Panel title="Worked example" description="Updates as you change the numbers. Uses the values in the form, saved or not." className="self-start xl:sticky xl:top-24">
          <TextField label="For an order worth" prefix={'\u20b9'} inputMode="decimal" value={orderValue} onChange={(e) => setOrderValue(e.target.value)} error={orderValue.trim() && order === undefined ? 'Enter the order value as a number, such as 500.' : undefined} inputClassName="tabular" autoComplete="off" />
          <div className="mt-4" aria-live="polite">
            {ready ? (
              <>
                <KeyValue label="Points earned" value={`${points} points`} />
                <KeyValue label="Worth in wallet money" value={formatPrice(worth)} />
                <KeyValue label="Effective reward rate" value={`${backPercent}% of spend`} />
                <KeyValue label={`Spend needed to reach ${MIN_POINTS_CONVERSION} points`} value={spendToConvert !== undefined ? formatPrice(spendToConvert) : 'Never, no points are earned'} />
                <KeyValue label="One successful referral" value={referral !== undefined ? formatPrice(referral) : 'Enter a reward'} />
                <p className="mt-3 border-t border-hairline pt-3 text-body-sm text-body">
                  A customer who spends {formatPrice(order)} earns {points} {points === 1 ? 'point' : 'points'}, which {points === 1 ? 'converts' : 'convert'} to {formatPrice(worth)} of wallet money.
                </p>
                {backPercent > 10 ? (
                  <Notice tone="warning" className="mt-3">
                    These rules give back {backPercent}% of every order as wallet money. Most grocery margins cannot carry more than a few per cent.
                  </Notice>
                ) : null}
                {ppr === 0 || rph === 0 ? (
                  <Notice tone="info" className="mt-3">
                    {ppr === 0 ? 'With zero points per rupee, customers earn no points.' : 'With zero rupees per 100 points, points have no wallet value.'}
                  </Notice>
                ) : null}
              </>
            ) : (
              <p className="text-body-sm text-muted">Enter valid numbers in the form and an order value to see the example.</p>
            )}
          </div>
        </Panel>
      </div>

      <SaveBar dirty={dirty} saving={saving} saveLabel="Save reward rules" onDiscard={() => setConfirmDiscard(true)} />

      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft(baseline);
          setSubmitted(false);
          setConfirmDiscard(false);
          toast('Changes to the reward rules discarded');
        }}
        title="Discard your changes?"
        body="The form goes back to the reward rules that are saved now. This cannot be undone."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
      />
      {leaveDialog}
    </form>
  );
}
