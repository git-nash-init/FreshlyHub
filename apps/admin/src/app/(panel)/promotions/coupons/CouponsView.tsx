'use client';

import { checkCoupon, formatDate, formatPrice, useAdminStore, type Coupon } from '@freshlyhub/core';
import { Badge, Button, Checkbox, ConfirmDialog, Dialog, EmptyState, IconButton, Notice, useToast } from '@freshlyhub/ui-web';
import { PencilSimple, Plus, Ticket, Trash } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { isCouponActive, type AdminCoupon } from '@/components/catalog/extras';
import { DialogActions, SelectField, Switch, TextAreaField, TextField } from '@/components/catalog/fields';
import { parseNumber, useBusy, useNow } from '@/components/catalog/hooks';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';

type CouponStatus = 'active' | 'inactive' | 'expired';
type StatusFilter = 'all' | CouponStatus;

const STATUS_LABELS: Record<CouponStatus, string> = { active: 'Active', inactive: 'Inactive', expired: 'Expired' };
const STATUS_TONES: Record<CouponStatus, 'success' | 'neutral' | 'error'> = { active: 'success', inactive: 'neutral', expired: 'error' };
const TYPE_LABELS: Record<Coupon['type'], string> = { percent: 'Percentage off', flat: 'Flat amount off', free_delivery: 'Free delivery' };

const expiryEnd = (coupon: Coupon) => new Date(`${coupon.expiresAt}T23:59:59`).getTime();
const statusOf = (coupon: AdminCoupon, now: number): CouponStatus => (expiryEnd(coupon) < now ? 'expired' : isCouponActive(coupon) ? 'active' : 'inactive');

function offer(coupon: Coupon): string {
  if (coupon.type === 'free_delivery') return 'Free delivery';
  if (coupon.type === 'flat') return `${formatPrice(coupon.value)} off`;
  return coupon.maxDiscount ? `${coupon.value}% off, up to ${formatPrice(coupon.maxDiscount)}` : `${coupon.value}% off`;
}

const CODE = /^[A-Z0-9]{4,12}$/;
const isWhole = (text: string) => /^\d+$/.test(text.trim());

function CouponForm({ coupon, onDone }: { coupon?: AdminCoupon; onDone: () => void }) {
  const coupons = useAdminStore((s) => s.coupons);
  const saveCoupon = useAdminStore((s) => s.saveCoupon);
  const deleteCoupon = useAdminStore((s) => s.deleteCoupon);
  const toast = useToast();
  const now = useNow();
  const [busy, run] = useBusy();
  const [submitted, setSubmitted] = useState(false);

  const [code, setCode] = useState(coupon?.code ?? '');
  const [title, setTitle] = useState(coupon?.title ?? '');
  const [description, setDescription] = useState(coupon?.description ?? '');
  const [type, setType] = useState<Coupon['type']>(coupon?.type ?? 'percent');
  const [value, setValue] = useState(coupon && coupon.type !== 'free_delivery' ? String(coupon.value) : '');
  const [maxDiscount, setMaxDiscount] = useState(coupon?.maxDiscount ? String(coupon.maxDiscount) : '');
  const [minOrder, setMinOrder] = useState(coupon ? String(coupon.minOrder) : '');
  const [expiresAt, setExpiresAt] = useState(coupon?.expiresAt ?? '');
  const [firstOrderOnly, setFirstOrderOnly] = useState(coupon?.firstOrderOnly ?? false);
  const [active, setActive] = useState(coupon ? isCouponActive(coupon) : true);

  const errors: Record<string, string> = {};
  if (!code) errors.code = 'Enter a code, for example FRESH15.';
  else if (!CODE.test(code)) errors.code = 'Use 4 to 12 capital letters and digits, with no spaces or symbols.';
  else if (coupons.some((c) => c.code === code && c.code !== coupon?.code)) errors.code = `The code ${code} is already in use. Choose another.`;
  if (!title.trim()) errors.title = 'Enter the headline customers see, for example 15% off fruits and vegetables.';
  if (!description.trim()) errors.description = 'Describe the conditions in one sentence.';
  const amount = parseNumber(value);
  if (type === 'percent') {
    if (!isWhole(value) || !amount || amount > 100) errors.value = 'Enter a whole percentage from 1 to 100.';
    if (maxDiscount.trim() && (!isWhole(maxDiscount) || Number(maxDiscount) < 1)) errors.maxDiscount = 'Enter a whole number of rupees, or leave this blank for no cap.';
  } else if (type === 'flat') {
    if (!isWhole(value) || !amount) errors.value = 'Enter a whole number of rupees above zero.';
  }
  if (!isWhole(minOrder)) errors.minOrder = 'Enter a whole number of rupees. Use 0 for no minimum.';
  else if (type === 'flat' && amount && Number(minOrder) < amount) errors.minOrder = `Set the minimum order to at least the ${formatPrice(amount)} discount, or the order could cost nothing.`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) errors.expiresAt = 'Choose the last day the coupon can be used.';
  const shown = submitted ? errors : {};
  const alreadyExpired = !errors.expiresAt && new Date(`${expiresAt}T23:59:59`).getTime() < now;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    void run(() => {
      const next: AdminCoupon = {
        code,
        title: title.trim(),
        description: description.trim(),
        type,
        value: type === 'free_delivery' ? 0 : Number(value),
        maxDiscount: type === 'percent' && maxDiscount.trim() ? Number(maxDiscount) : undefined,
        minOrder: Number(minOrder),
        expiresAt,
        firstOrderOnly: firstOrderOnly || undefined,
        active,
      };
      // Coupons are stored by code, so a renamed coupon replaces the old record.
      if (coupon && coupon.code !== code) deleteCoupon(coupon.code);
      saveCoupon(next);
      toast(coupon ? (coupon.code !== code ? `Coupon ${coupon.code} renamed to ${code} and saved` : `Coupon ${code} saved`) : `Coupon ${code} added`, { tone: 'success' });
      onDone();
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
        <TextField label="Code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))} error={shown.code} placeholder="FRESH15" maxLength={16} inputClassName="tabular font-semibold tracking-wide" autoComplete="off" spellCheck={false} hint={shown.code ? undefined : 'Typed in capitals automatically.'} />
        <TextField label="Headline" value={title} onChange={(e) => setTitle(e.target.value)} error={shown.title} placeholder="15% off fruits and vegetables" autoComplete="off" />
      </div>
      <TextAreaField label="Description" value={description} onChange={(e) => setDescription(e.target.value)} error={shown.description} rows={2} placeholder="Up to ₹75 off on orders above ₹249." />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Discount type" value={type} onChange={(e) => setType(e.target.value as Coupon['type'])}>
          {(Object.keys(TYPE_LABELS) as Coupon['type'][]).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </SelectField>
        {type === 'percent' ? (
          <>
            <TextField label="Percentage" suffix="%" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} error={shown.value} inputClassName="tabular" autoComplete="off" />
            <TextField label="Maximum discount" prefix={'\u20b9'} inputMode="numeric" value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} error={shown.maxDiscount} hint={shown.maxDiscount ? undefined : 'Optional cap.'} inputClassName="tabular" autoComplete="off" />
          </>
        ) : type === 'flat' ? (
          <TextField label="Amount off" prefix={'\u20b9'} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} error={shown.value} inputClassName="tabular" autoComplete="off" />
        ) : (
          <p className="self-end pb-2.5 text-caption-sm text-muted sm:col-span-2">Removes the delivery fee. Handling and small-cart fees still apply.</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Minimum order" prefix={'\u20b9'} inputMode="numeric" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} error={shown.minOrder} inputClassName="tabular" autoComplete="off" />
        <TextField label="Last day valid" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} error={shown.expiresAt} hint={alreadyExpired ? 'This date has passed, so the coupon will be listed as expired.' : undefined} inputClassName="tabular" />
      </div>
      <Checkbox label="First order only" checked={firstOrderOnly} onChange={(e) => setFirstOrderOnly(e.target.checked)} />
      <Switch label="Coupon is active" description="Inactive coupons stay in this list but are not offered at checkout." checked={active} onChange={setActive} onLabel="Active" offLabel="Inactive" />
      <DialogActions>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {coupon ? 'Save coupon' : 'Add coupon'}
        </Button>
      </DialogActions>
    </form>
  );
}

function CouponTester({ coupons, now }: { coupons: AdminCoupon[]; now: number }) {
  const [code, setCode] = useState(coupons[0]?.code ?? '');
  const [total, setTotal] = useState('300');
  const [firstOrder, setFirstOrder] = useState(true);

  const coupon = coupons.find((c) => c.code === code) ?? coupons[0];
  const amount = parseNumber(total);
  const result = coupon && amount !== undefined ? checkCoupon(coupon, amount, { isFirstOrder: firstOrder, now: new Date(now) }) : undefined;
  const switchedOff = coupon ? !isCouponActive(coupon) : false;

  return (
    <Panel title="Test this coupon" description="Checks a coupon against a cart total with the same rules checkout uses.">
      {coupons.length === 0 || !coupon ? (
        <p className="text-body-sm text-muted">Add a coupon to test it here.</p>
      ) : (
        <div className="grid gap-4">
          <SelectField label="Coupon" value={coupon.code} onChange={(e) => setCode(e.target.value)}>
            {coupons.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </SelectField>
          <TextField label="Cart item total" prefix={'\u20b9'} inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} error={total.trim() && amount === undefined ? 'Enter the cart total as a number, such as 300.' : undefined} hint="Before delivery and other fees." inputClassName="tabular" autoComplete="off" />
          <Checkbox label="This is the customer's first order" checked={firstOrder} onChange={(e) => setFirstOrder(e.target.checked)} className="min-h-9" />

          <div aria-live="polite">
            {!total.trim() ? (
              <p className="text-body-sm text-muted">Enter a cart total to see the result.</p>
            ) : result === undefined ? null : result.ok ? (
              <Notice tone="success">
                <p className="font-semibold">{coupon.code} applies.</p>
                <p className="tabular mt-0.5">Discount: {result.freeDelivery ? 'delivery fee waived' : formatPrice(result.discount)}</p>
                <p className="tabular">Items after discount: {formatPrice((amount ?? 0) - result.discount)}</p>
              </Notice>
            ) : (
              <Notice tone="error">
                <p className="font-semibold">{coupon.code} does not apply.</p>
                <p className="mt-0.5">The customer is told: {result.reason}</p>
              </Notice>
            )}
            {switchedOff && total.trim() ? <p className="mt-2 text-caption-sm text-muted">{coupon.code} is inactive, so customers cannot apply it at the moment. The result above shows what would happen if it were active.</p> : null}
          </div>
        </div>
      )}
    </Panel>
  );
}

export function CouponsView() {
  const coupons = useAdminStore((s) => s.coupons) as AdminCoupon[];
  const deleteCoupon = useAdminStore((s) => s.deleteCoupon);
  const toast = useToast();
  const now = useNow();
  const [busy, run] = useBusy();
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [editing, setEditing] = useState<AdminCoupon | 'new'>();
  const [deleting, setDeleting] = useState<AdminCoupon>();

  const rows = filter === 'all' ? coupons : coupons.filter((c) => statusOf(c, now) === filter);

  const columns: Column<AdminCoupon>[] = [
    {
      key: 'code',
      header: 'Code',
      sortValue: (c) => c.code,
      cell: (c) => (
        <span>
          <span className="tabular block font-semibold tracking-wide text-ink">{c.code}</span>
          <span className="block max-w-[240px] truncate text-caption-sm text-muted">{c.title}</span>
        </span>
      ),
    },
    {
      key: 'offer',
      header: 'Offer',
      cell: (c) => (
        <span>
          <span className="block whitespace-nowrap">{offer(c)}</span>
          {c.firstOrderOnly ? <Badge className="mt-1">First order only</Badge> : null}
        </span>
      ),
    },
    { key: 'min', header: 'Minimum order', align: 'right', hideBelow: 'md', sortValue: (c) => c.minOrder, cell: (c) => (c.minOrder > 0 ? formatPrice(c.minOrder) : 'None') },
    { key: 'expires', header: 'Valid until', hideBelow: 'md', sortValue: (c) => c.expiresAt, cell: (c) => <span className="tabular whitespace-nowrap">{formatDate(c.expiresAt)}</span> },
    { key: 'status', header: 'Status', sortValue: (c) => statusOf(c, now), cell: (c) => <Badge tone={STATUS_TONES[statusOf(c, now)]}>{STATUS_LABELS[statusOf(c, now)]}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (c) => (
        <span className="inline-flex items-center gap-0.5">
          <IconButton label={`Edit coupon ${c.code}`} size="sm" onClick={() => setEditing(c)}>
            <PencilSimple className="size-4" />
          </IconButton>
          <IconButton label={`Delete coupon ${c.code}`} size="sm" onClick={() => setDeleting(c)}>
            <Trash className="size-4" />
          </IconButton>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Coupons"
        description="Codes customers enter at checkout. A coupon works until the end of its last valid day."
        actions={
          <Button icon={<Plus className="size-4" weight="bold" />} onClick={() => setEditing('new')}>
            Add coupon
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel flush className="self-start">
          {coupons.length === 0 ? (
            <EmptyState icon={<Ticket />} title="No coupons yet" body="Add a coupon to give customers a discount or free delivery at checkout." action={<Button onClick={() => setEditing('new')}>Add coupon</Button>} />
          ) : (
            <DataTable
              label="Coupons"
              rows={rows}
              columns={columns}
              rowKey={(c) => c.code}
              searchText={(c) => `${c.code} ${c.title} ${c.description}`}
              searchPlaceholder="Search coupons"
              initialSort={{ key: 'code', direction: 'asc' }}
              toolbar={
                <FilterSelect<StatusFilter>
                  label="Status"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'expired', label: 'Expired' },
                  ]}
                />
              }
              empty={
                filter === 'all' ? (
                  'No coupons yet.'
                ) : (
                  <span>
                    No coupons are {STATUS_LABELS[filter].toLowerCase()}.{' '}
                    <button type="button" className="font-semibold text-ink underline underline-offset-2" onClick={() => setFilter('all')}>
                      Show all coupons
                    </button>
                  </span>
                )
              }
            />
          )}
        </Panel>

        <CouponTester key={coupons.map((c) => c.code).join('|')} coupons={coupons} now={now} />
      </div>

      <Dialog open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Add coupon' : `Edit coupon ${editing?.code ?? ''}`} size="lg">
        {editing ? <CouponForm key={editing === 'new' ? 'new' : editing.code} coupon={editing === 'new' ? undefined : editing} onDone={() => setEditing(undefined)} /> : null}
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        loading={busy}
        onConfirm={() => {
          const target = deleting;
          if (!target) return;
          void run(() => {
            deleteCoupon(target.code);
            setDeleting(undefined);
            toast(`Coupon ${target.code} deleted`, { tone: 'success' });
          });
        }}
        title={`Delete coupon ${deleting?.code ?? ''}?`}
        body="Customers can no longer apply this code. Orders that already used it keep their discount. To pause it instead, edit the coupon and make it inactive. Deleting cannot be undone."
        confirmLabel="Delete coupon"
        cancelLabel="Keep coupon"
        destructive
      />
    </>
  );
}
