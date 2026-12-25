'use client';

import { PAYMENT_LABELS, formatPrice, useAdminStore, validateEmail, type BusinessSettings, type PaymentMethod } from '@freshlyhub/core';
import { Badge, Button, ConfirmDialog, Notice, useToast } from '@freshlyhub/ui-web';
import { ArrowCounterClockwise } from '@phosphor-icons/react';
import { useRef, useState, type FormEvent } from 'react';
import { Switch, TextField } from '@/components/catalog/fields';
import { useBusy } from '@/components/catalog/hooks';
import { SaveBar } from '@/components/catalog/SaveBar';
import { useUnsavedGuard } from '@/components/catalog/useUnsavedGuard';
import { FormSection, PageHeader, Panel } from '@/components/kit';

type MoneyKey = 'deliveryFee' | 'freeDeliveryAbove' | 'handlingFee' | 'smallCartBelow' | 'smallCartFee' | 'minOrderValue';

interface Draft extends Record<MoneyKey, string> {
  paymentMethods: Record<PaymentMethod, boolean>;
  maintenanceMode: boolean;
  minAppVersion: string;
  supportPhone: string;
  supportEmail: string;
}

const METHODS = Object.keys(PAYMENT_LABELS) as PaymentMethod[];
const MONEY_LIMIT = 10000;

const toDraft = (s: BusinessSettings): Draft => ({
  deliveryFee: String(s.deliveryFee),
  freeDeliveryAbove: String(s.freeDeliveryAbove),
  handlingFee: String(s.handlingFee),
  smallCartBelow: String(s.smallCartBelow),
  smallCartFee: String(s.smallCartFee),
  minOrderValue: String(s.minOrderValue),
  paymentMethods: { ...s.paymentMethods },
  maintenanceMode: s.maintenanceMode,
  minAppVersion: s.minAppVersion,
  supportPhone: s.supportPhone,
  supportEmail: s.supportEmail,
});

const MONEY_FIELDS: MoneyKey[] = ['deliveryFee', 'freeDeliveryAbove', 'handlingFee', 'smallCartBelow', 'smallCartFee', 'minOrderValue'];

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const key of MONEY_FIELDS) {
    const text = draft[key].trim();
    if (!/^\d+$/.test(text)) errors[key] = 'Enter a whole number of rupees. Use 0 for none.';
    else if (Number(text) > MONEY_LIMIT) errors[key] = `Enter ${formatPrice(MONEY_LIMIT)} or less.`;
  }
  const n = (key: MoneyKey) => Number(draft[key]);
  if (!errors.freeDeliveryAbove && !errors.minOrderValue && n('freeDeliveryAbove') > 0 && n('freeDeliveryAbove') < n('minOrderValue')) errors.freeDeliveryAbove = `Free delivery cannot start below the ${formatPrice(n('minOrderValue'))} minimum order.`;
  if (!errors.smallCartBelow && !errors.freeDeliveryAbove && n('freeDeliveryAbove') > 0 && n('smallCartBelow') > n('freeDeliveryAbove')) errors.smallCartBelow = `Set this at or below the ${formatPrice(n('freeDeliveryAbove'))} free delivery threshold, or a cart could get free delivery and a small-cart fee together.`;
  if (!METHODS.some((m) => draft.paymentMethods[m])) errors.paymentMethods = 'Keep at least one payment method on, or customers cannot check out.';
  if (!/^\d+\.\d+\.\d+$/.test(draft.minAppVersion.trim())) errors.minAppVersion = 'Use three numbers separated by dots, for example 2.1.0.';
  const digits = draft.supportPhone.replace(/\D/g, '');
  if (!draft.supportPhone.trim()) errors.supportPhone = 'Enter the support phone number.';
  else if (!/^\+?[\d\s-]+$/.test(draft.supportPhone.trim()) || digits.length < 10 || digits.length > 13) errors.supportPhone = 'Enter a phone number with 10 to 13 digits, for example +91 361 400 2020.';
  if (!draft.supportEmail.trim()) errors.supportEmail = 'Enter the support email address.';
  else {
    const emailError = validateEmail(draft.supportEmail);
    if (emailError) errors.supportEmail = 'Enter a full email address, for example help@freshlyhub.example.';
  }
  return errors;
}

/** What a cart of a given size pays in fees under the typed charges. */
function feeExample(draft: Draft, cart: number): string | undefined {
  if (MONEY_FIELDS.some((key) => !/^\d+$/.test(draft[key].trim()))) return undefined;
  const n = (key: MoneyKey) => Number(draft[key]);
  if (cart < n('minOrderValue')) return `A ${formatPrice(cart)} cart is below the ${formatPrice(n('minOrderValue'))} minimum and cannot be ordered.`;
  const delivery = n('freeDeliveryAbove') > 0 && cart >= n('freeDeliveryAbove') ? 0 : n('deliveryFee');
  const small = cart < n('smallCartBelow') ? n('smallCartFee') : 0;
  const parts = [`${formatPrice(delivery)} delivery`, `${formatPrice(n('handlingFee'))} handling`];
  if (small > 0) parts.push(`${formatPrice(small)} small-cart fee`);
  return `A ${formatPrice(cart)} cart pays ${parts.join(', ')}: ${formatPrice(cart + delivery + n('handlingFee') + small)} in all.`;
}

export function SettingsView() {
  const settings = useAdminStore((s) => s.settings);
  const updateSettings = useAdminStore((s) => s.updateSettings);
  const resetDemoData = useAdminStore((s) => s.resetDemoData);
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [baseline, setBaseline] = useState<Draft>(() => toDraft(settings));
  const [draft, setDraft] = useState<Draft>(baseline);
  const [submitted, setSubmitted] = useState(false);
  const [methodNote, setMethodNote] = useState<string>();
  const [confirmMaintenance, setConfirmMaintenance] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, run] = useBusy();
  const [resetting, runReset] = useBusy(500);

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const { dialog: leaveDialog } = useUnsavedGuard(dirty && !saving && !resetting, 'the settings');
  const allErrors = validate(draft);
  const errors = submitted ? allErrors : {};
  const patch = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  const toggleMethod = (method: PaymentMethod, next: boolean) => {
    const others = METHODS.filter((m) => m !== method && draft.paymentMethods[m]);
    if (!next && others.length === 0) {
      setMethodNote(`${PAYMENT_LABELS[method]} is the only payment method left on. Turn another one on before turning this off, or customers cannot check out.`);
      return;
    }
    setMethodNote(undefined);
    patch({ paymentMethods: { ...draft.paymentMethods, [method]: next } });
  };

  const money = (key: MoneyKey, label: string, hint?: string) => (
    <TextField label={label} prefix={'\u20b9'} inputMode="numeric" value={draft[key]} onChange={(e) => patch({ [key]: e.target.value } as Partial<Draft>)} error={errors[key]} hint={hint} inputClassName="tabular" autoComplete="off" />
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const count = Object.keys(allErrors).length;
    if (count > 0) {
      toast(count === 1 ? 'One setting needs fixing before you can save.' : `${count} settings need fixing before you can save.`, { tone: 'error' });
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const snapshot = draft;
    void run(() => {
      updateSettings({
        deliveryFee: Number(snapshot.deliveryFee),
        freeDeliveryAbove: Number(snapshot.freeDeliveryAbove),
        handlingFee: Number(snapshot.handlingFee),
        smallCartBelow: Number(snapshot.smallCartBelow),
        smallCartFee: Number(snapshot.smallCartFee),
        minOrderValue: Number(snapshot.minOrderValue),
        paymentMethods: snapshot.paymentMethods,
        maintenanceMode: snapshot.maintenanceMode,
        minAppVersion: snapshot.minAppVersion.trim(),
        supportPhone: snapshot.supportPhone.trim(),
        supportEmail: snapshot.supportEmail.trim(),
      });
      setBaseline(snapshot);
      setSubmitted(false);
      toast(snapshot.maintenanceMode !== baseline.maintenanceMode ? `Settings saved. Maintenance mode is now ${snapshot.maintenanceMode ? 'on' : 'off'}` : 'Settings saved', { tone: 'success' });
    });
  };

  const small = feeExample(draft, 80);
  const large = feeExample(draft, 250);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <PageHeader title="Settings" description="Charges, payment methods and app controls for the whole service. Changes apply when you save." />

      {baseline.maintenanceMode ? (
        <Notice tone="warning" className="mb-6">
          Maintenance mode is on. Customers see the maintenance screen and cannot place orders.
        </Notice>
      ) : null}

      <Panel>
        <FormSection title="Delivery charges" description="Added to every order at checkout. All amounts are in whole rupees.">
          <div className="grid gap-4 sm:grid-cols-2">
            {money('deliveryFee', 'Delivery fee')}
            {money('freeDeliveryAbove', 'Free delivery above', 'Use 0 to always charge the delivery fee.')}
            {money('handlingFee', 'Handling fee', 'Charged on every order.')}
            {money('minOrderValue', 'Minimum order')}
            {money('smallCartBelow', 'Small-cart threshold', 'Carts below this pay the small-cart fee.')}
            {money('smallCartFee', 'Small-cart fee')}
          </div>
          <div className="rounded-sm bg-surface-soft p-4 text-body-sm text-body" aria-live="polite">
            <p className="mb-1 text-caption-sm text-muted">With these charges</p>
            {small && large ? (
              <>
                <p className="tabular">{small}</p>
                <p className="tabular mt-1">{large}</p>
              </>
            ) : (
              <p className="text-muted">Enter whole numbers in every field to see an example.</p>
            )}
          </div>
        </FormSection>

        <FormSection title="Payment methods" description="Methods switched off are hidden at checkout. At least one must stay on.">
          <ul className="divide-y divide-hairline-soft rounded-sm border border-hairline">
            {METHODS.map((method) => (
              <li key={method} className="px-4 py-3">
                <Switch label={PAYMENT_LABELS[method]} checked={draft.paymentMethods[method]} onChange={(next) => toggleMethod(method, next)} />
              </li>
            ))}
          </ul>
          {methodNote || errors.paymentMethods ? <Notice tone="error">{methodNote ?? errors.paymentMethods}</Notice> : null}
        </FormSection>

        <FormSection title="App" description="Controls that affect every customer straight away.">
          <Switch
            label="Maintenance mode"
            description="Replaces the shop with a maintenance screen in the app and on the website. Use it for planned downtime only."
            checked={draft.maintenanceMode}
            onChange={(next) => (next ? setConfirmMaintenance(true) : patch({ maintenanceMode: false }))}
          />
          {draft.maintenanceMode !== baseline.maintenanceMode ? <Notice tone="warning">Maintenance mode will turn {draft.maintenanceMode ? 'on' : 'off'} when you save settings.</Notice> : null}
          <TextField className="max-w-[240px]" label="Minimum app version" value={draft.minAppVersion} onChange={(e) => patch({ minAppVersion: e.target.value })} error={errors.minAppVersion} hint="Older versions of the app are asked to update before they can order." placeholder="2.0.0" inputClassName="tabular" autoComplete="off" spellCheck={false} />
        </FormSection>

        <FormSection title="Support contact" description="Shown on the help screen, on receipts and in the website footer.">
          <TextField label="Support phone" type="tel" value={draft.supportPhone} onChange={(e) => patch({ supportPhone: e.target.value })} error={errors.supportPhone} inputClassName="tabular" autoComplete="off" />
          <TextField label="Support email" type="email" value={draft.supportEmail} onChange={(e) => patch({ supportEmail: e.target.value })} error={errors.supportEmail} autoComplete="off" spellCheck={false} />
        </FormSection>

        <FormSection title="Demo data" description="This console runs on sample data stored in this browser.">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="info">Demo build</Badge>
              <span className="text-body-sm text-body">Nothing here is sent to a server.</span>
            </div>
            <p className="mt-2 text-body-sm text-body">Resetting puts every product, order, coupon, staff member and setting back to the original sample. Anything you have added or changed in this browser is lost.</p>
            <Button variant="danger" className="mt-3" icon={<ArrowCounterClockwise className="size-4" />} onClick={() => setConfirmReset(true)}>
              Reset demo data
            </Button>
          </div>
        </FormSection>
      </Panel>

      <SaveBar dirty={dirty} saving={saving} saveLabel="Save settings" onDiscard={() => setConfirmDiscard(true)} />

      <ConfirmDialog
        open={confirmMaintenance}
        onClose={() => setConfirmMaintenance(false)}
        onConfirm={() => {
          patch({ maintenanceMode: true });
          setConfirmMaintenance(false);
        }}
        title="Turn on maintenance mode?"
        body={
          <>
            <p>Customers will see the maintenance screen instead of the shop, in the app and on the website. Nobody can browse or place an order until you turn it off again.</p>
            <p className="mt-2">Orders already placed carry on as normal. The switch takes effect when you save settings.</p>
          </>
        }
        confirmLabel="Turn on maintenance mode"
        cancelLabel="Leave it off"
        destructive
      />

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        loading={resetting}
        onConfirm={() => {
          void runReset(() => {
            resetDemoData();
            const fresh = toDraft(useAdminStore.getState().settings);
            setBaseline(fresh);
            setDraft(fresh);
            setSubmitted(false);
            setMethodNote(undefined);
            setConfirmReset(false);
            toast('Demo data reset to the original sample', { tone: 'success' });
          });
        }}
        title="Reset all demo data?"
        body={
          <>
            <p>Every product, category, order, coupon, banner, campaign, help article, staff member and setting in this browser is replaced with the original sample data. Your edits cannot be recovered.</p>
            <p className="mt-2">If your own staff account was added after the sample was created, you will be signed out.</p>
          </>
        }
        confirmLabel="Reset demo data"
        cancelLabel="Keep my data"
        destructive
      />

      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft(baseline);
          setSubmitted(false);
          setMethodNote(undefined);
          setConfirmDiscard(false);
          toast('Changes to the settings discarded');
        }}
        title="Discard your changes?"
        body="The form goes back to the settings that are saved now. This cannot be undone."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
      />
      {leaveDialog}
    </form>
  );
}
