'use client';

import { formatPrice, isActiveOrder, useAdminStore, type Order } from '@freshlyhub/core';
import { Badge, Button, Chip, Dialog, EmptyState, Notice, Textarea, useToast } from '@freshlyhub/ui-web';
import { Moped } from '@phosphor-icons/react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { distanceKm, zonePosition } from './map';
import { PAYMENT_SHORT, VEHICLE_LABEL } from './status';
import { Person, useReturnFocus } from './ui';

export interface ReasonDialogProps {
  title: string;
  description?: string;
  /** States plainly what will happen when the action is confirmed. */
  consequence: ReactNode;
  label: string;
  hint?: string;
  placeholder?: string;
  /** One-tap starting points for the text. */
  presets?: string[];
  /** Shown when the box is left empty. */
  emptyError: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

/**
 * A confirmation that also asks for a written reason or note. Mount it only while it is needed
 * (`{target ? <ReasonDialog … /> : null}`) so the text box starts empty every time.
 */
export function ReasonDialog({ title, description, consequence, label, hint, placeholder, presets, emptyError, confirmLabel, cancelLabel = 'Go back', destructive, onConfirm, onClose }: ReasonDialogProps) {
  const formId = useId();
  useReturnFocus();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = reason.trim();
    if (!text) return setError(emptyError);
    if (text.length < 5) return setError('Add a little more detail, at least 5 characters.');
    onConfirm(text);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button type="submit" form={formId} variant={destructive ? 'danger' : 'primary'}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="grid gap-4">
        <Notice tone={destructive ? 'warning' : 'info'}>{consequence}</Notice>
        {presets?.length ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Common reasons">
            {presets.map((preset) => (
              <Chip
                key={preset}
                selected={reason === preset}
                onClick={() => {
                  setReason(preset);
                  setError(undefined);
                }}
              >
                {preset}
              </Chip>
            ))}
          </div>
        ) : null}
        <Textarea
          label={label}
          hint={hint}
          placeholder={placeholder}
          rows={3}
          maxLength={400}
          value={reason}
          error={error}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError(undefined);
          }}
        />
      </form>
    </Dialog>
  );
}

/** Approve or reject a customer's refund request, with the note the customer will see. */
export function RefundDecisionDialog({ order, decision, onClose }: { order: Order; decision: 'approved' | 'rejected'; onClose: () => void }) {
  const resolveRefund = useAdminStore((s) => s.resolveRefund);
  const toast = useToast();
  const refund = order.refund;
  if (!refund) return null;
  const amount = formatPrice(refund.amount);
  const approving = decision === 'approved';
  const destination = order.payment.method === 'cod' ? "the customer's FreshlyHub wallet" : `the customer's ${PAYMENT_SHORT[order.payment.method]} payment`;

  return (
    <ReasonDialog
      title={approving ? `Approve refund of ${amount}` : 'Reject refund request'}
      description={`Order ${order.number}, ${order.customerName}. Reason given: ${refund.reason.toLowerCase()}.`}
      consequence={approving ? `${amount} will be returned to ${destination}. This cannot be undone.` : `${order.customerName} will not receive ${amount} and will be told why. The request is closed.`}
      label="Note to the customer"
      hint="Shown to the customer on their order page."
      placeholder={approving ? `Refunded ${amount} for the missing item.` : 'Explain why the request could not be approved.'}
      emptyError="Write a note for the customer explaining the decision."
      confirmLabel={approving ? 'Approve refund' : 'Reject request'}
      destructive={!approving}
      onClose={onClose}
      onConfirm={(note) => {
        resolveRefund(order.id, decision, note);
        toast(approving ? `Refund of ${amount} approved for order ${order.number}` : `Refund request rejected for order ${order.number}`, { tone: approving ? 'success' : 'default' });
        onClose();
      }}
    />
  );
}

/** Lists approved delivery partners who are online, nearest first, and assigns the chosen one. */
export function AssignRiderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const riders = useAdminStore((s) => s.riders);
  const orders = useAdminStore((s) => s.orders);
  const stores = useAdminStore((s) => s.stores);
  const assignRider = useAdminStore((s) => s.assignRider);
  const toast = useToast();
  useReturnFocus();

  const store = stores.find((s) => s.id === order.storeId);
  const origin = zonePosition(store?.area ?? '');
  const candidates = riders
    .filter((r) => r.kycStatus === 'approved' && r.isOnline)
    .map((rider) => ({
      rider,
      distance: distanceKm(rider.position, origin),
      load: orders.filter((o) => o.riderId === rider.id && isActiveOrder(o.status) && o.id !== order.id).length,
    }))
    .sort((a, b) => a.load - b.load || a.distance - b.distance);

  return (
    <Dialog open onClose={onClose} title={order.riderId ? 'Change rider' : 'Assign rider'} description={`Order ${order.number} from ${store?.name ?? 'the store'}. Only approved partners who are online are listed.`} flush>
      {candidates.length === 0 ? (
        <EmptyState icon={<Moped />} title="No delivery partners are online" body="Nobody approved is online right now. Check the live map, or call a partner and ask them to go online." />
      ) : (
        <ul>
          {candidates.map(({ rider, distance, load }) => {
            const current = rider.id === order.riderId;
            return (
              <li key={rider.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline-soft px-5 py-3 last:border-0">
                <div className="min-w-0">
                  <Person name={rider.name} color={rider.avatarColor} sub={`${VEHICLE_LABEL[rider.vehicle]}, ${rider.zone}`} />
                  <p className="tabular mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-sm text-muted">
                    <span>{distance.toFixed(1)} km from the store</span>
                    <span>{load === 0 ? 'No orders in hand' : `${load} ${load === 1 ? 'order' : 'orders'} in hand`}</span>
                  </p>
                </div>
                {current ? (
                  <Badge tone="success">Assigned to this order</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      assignRider(order.id, rider.id);
                      toast(`${rider.name} assigned to order ${order.number}`, { tone: 'success' });
                      onClose();
                    }}
                  >
                    Assign rider
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Dialog>
  );
}
