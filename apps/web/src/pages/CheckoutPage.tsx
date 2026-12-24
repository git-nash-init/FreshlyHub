import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type Order, type PaymentMethod, validateCodChangeAmount } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { EmptyStateCard, FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

const PAYMENT_OPTIONS: Array<{ id: PaymentMethod; title: string; sub: string; icon: string }> = [
  { id: 'upi', title: 'UPI (GPay, PhonePe, Paytm)', sub: 'Instant zero-fee transfer', icon: 'upi' },
  { id: 'razorpay', title: 'Razorpay Checkout', sub: 'Netbanking, UPI, Wallets', icon: 'credit-card' },
  { id: 'card', title: 'Debit / Credit Card', sub: 'Visa, Mastercard, RuPay', icon: 'credit-card' },
  { id: 'wallet', title: 'FreshlyHub Wallet', sub: 'Instant balance settlement', icon: 'wallet' },
  { id: 'cod', title: 'Cash on Delivery', sub: 'Pay rider at doorstep', icon: 'cod-cash' },
  { id: 'offline', title: 'Offline Bank / QR Transfer', sub: 'Submit bank txn reference', icon: 'doc-legal' },
];

export const CheckoutPage: React.FC = () => {
  const { state, bill, activeAddress, store, formatPrice, t } = useFreshlyStore();
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [codError, setCodError] = useState<string | null>(null);
  const [offlineTxnId, setOfflineTxnId] = useState('');
  const [offlineNote, setOfflineNote] = useState('');
  const [showInvoice, setShowInvoice] = useState(false);

  const handlePlaceOrder = () => {
    if (state.selectedPaymentMethod === 'cod') {
      const check = validateCodChangeAmount(bill.grandTotal, state.codChangeFor);
      if (!check.valid) {
        setCodError(check.error ?? 'Invalid change amount');
        return;
      }
    }
    setCodError(null);
    const res = store.placeOrder();
    if (res.ok && res.order) {
      setPlacedOrder(res.order);
    }
  };

  if (placedOrder) {
    return (
      <AppShell>
        <div className="fh-state-card" style={{ maxWidth: 600 }}>
          <div className="fh-state-icon success">
            <Icon name="shield-check" size={28} />
          </div>
          <h1 className="fh-display" style={{ margin: 0, fontSize: 26 }}>Order Confirmed</h1>
          <p style={{ margin: 0, color: 'var(--fh-ink-secondary)' }}>
            {placedOrder.hubName} is now picking your fresh basket. Share handover OTP below when the rider arrives.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="fh-chip fh-chip-forest fh-mono" style={{ fontSize: 13 }}>
              {placedOrder.orderNumber}
            </span>
            <span className="fh-otp-pill">
              <Icon name="lock" size={14} />
              OTP: {placedOrder.otpPin}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
            <Link to={`/orders/${placedOrder.id}/track`} className="fh-btn fh-btn-primary">
              <Icon name="truck-rider" size={16} />
              Track Live Order
            </Link>
            <button type="button" className="fh-btn fh-btn-outline" onClick={() => setShowInvoice(true)}>
              View Invoice
            </button>
            <Link to="/shop" className="fh-btn fh-btn-soft">Continue Shopping</Link>
          </div>
        </div>

        {showInvoice && (
          <div className="fh-modal-backdrop" role="dialog" aria-modal="true">
            <div className="fh-modal">
              <div className="fh-modal-head">
                <h3 className="fh-modal-title">Invoice {placedOrder.orderNumber}</h3>
                <button type="button" onClick={() => setShowInvoice(false)} aria-label="Close">
                  <Icon name="close" size={18} />
                </button>
              </div>
              <div className="fh-table-wrap">
                <table className="fh-table">
                  <thead>
                    <tr><th>Item</th><th>Qty</th><th>Amount</th></tr>
                  </thead>
                  <tbody>
                    {placedOrder.items.map((it) => (
                      <tr key={`${it.productId}-${it.variantId}`}>
                        <td>{it.name} ({it.variantLabel})</td>
                        <td className="fh-mono">{it.quantity}</td>
                        <td className="fh-mono">{formatPrice(it.unitPrice * it.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontWeight: 700, fontFamily: 'var(--fh-font-mono)' }}>
                <span>Total Paid / Due</span>
                <span>{formatPrice(placedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </AppShell>
    );
  }

  if (bill.itemCount === 0) {
    return (
      <AppShell>
        <EmptyStateCard
          icon="bag"
          title="Nothing to check out yet"
          description="Add fresh items to your basket before proceeding to checkout."
          actionLabel="Open Storefront"
          actionTo="/shop"
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 className="fh-section-title" style={{ fontSize: 26 }}>{t.checkout.title}</h1>
        <button
          type="button"
          className="fh-btn fh-btn-sm fh-btn-outline"
          onClick={() => store.simulateSessionExpire({ route: '/checkout', note: 'Your payment selection and delivery notes were saved.' })}
        >
          <Icon name="lock" size={13} />
          Test Session Expiry Draft Save
        </button>
      </div>

      <div className="fh-main-with-rail">
        <div className="fh-page-stack" style={{ gap: 18 }}>
          <div className="fh-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 className="fh-display" style={{ margin: 0, fontSize: 17 }}>{t.checkout.selectAddress}</h2>
              <Link to="/addresses" className="fh-view-all-link">Manage</Link>
            </div>
            <div style={{ fontSize: 13.5 }}>
              <strong>{activeAddress.recipientName}</strong> ({activeAddress.label.toUpperCase()})
              <div style={{ color: 'var(--fh-ink-secondary)', marginTop: 3 }}>
                {activeAddress.line1}{activeAddress.line2 ? `, ${activeAddress.line2}` : ''}, {activeAddress.city} {activeAddress.pincode}
              </div>
            </div>
          </div>

          <div className="fh-panel">
            <h2 className="fh-display" style={{ margin: '0 0 12px', fontSize: 17 }}>{t.checkout.paymentMethod}</h2>
            <div className="fh-grid-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = state.selectedPaymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => store.setPaymentMethod(opt.id)}
                    className="fh-panel"
                    style={{
                      padding: 13,
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      borderColor: selected ? 'var(--fh-forest)' : 'var(--fh-border)',
                      background: selected ? 'var(--fh-forest-soft)' : 'var(--fh-surface-raised)',
                    }}
                  >
                    <Icon name={opt.icon} size={20} color="var(--fh-forest)" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{opt.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--fh-ink-muted)' }}>{opt.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {state.selectedPaymentMethod === 'cod' && (
              <div className="fh-field" style={{ marginTop: 14, maxWidth: 320 }}>
                <label className="fh-label">{t.checkout.codChangeLabel}</label>
                <input
                  type="number"
                  className={`fh-input fh-mono ${codError ? 'invalid' : ''}`}
                  value={state.codChangeFor ?? ''}
                  onChange={(e) => store.setCodChangeFor(e.target.value ? Number(e.target.value) : null)}
                  placeholder="Example: 500"
                />
                <FieldError message={codError} />
              </div>
            )}

            {state.selectedPaymentMethod === 'offline' && (
              <div className="fh-grid-2" style={{ marginTop: 14 }}>
                <div className="fh-field">
                  <label className="fh-label">Bank / QR Transaction Reference</label>
                  <input
                    type="text"
                    className="fh-input fh-mono"
                    value={offlineTxnId}
                    onChange={(e) => setOfflineTxnId(e.target.value)}
                    placeholder="UTR4290881122"
                  />
                </div>
                <div className="fh-field">
                  <label className="fh-label">Payment Note</label>
                  <input
                    type="text"
                    className="fh-input"
                    value={offlineNote}
                    onChange={(e) => setOfflineNote(e.target.value)}
                    placeholder="Transferred from HDFC UPI"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="fh-panel" style={{ position: 'sticky', top: 'calc(var(--fh-header-h) + 52px)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>Order Review</h2>
          <div style={{ fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>{bill.itemCount} item(s) across {bill.groupedByHub.length} hub(s)</div>
          <div className="fh-bill-row"><span>{t.cart.itemTotal}</span><span className="fh-mono">{formatPrice(bill.subtotal)}</span></div>
          {bill.couponDiscount > 0 && (
            <div className="fh-bill-row savings"><span>Coupon ({bill.couponCode})</span><span className="fh-mono">-{formatPrice(bill.couponDiscount)}</span></div>
          )}
          <div className="fh-bill-row"><span>{t.cart.deliveryFee}</span><span className="fh-mono">{bill.deliveryFee === 0 ? 'FREE' : formatPrice(bill.deliveryFee)}</span></div>
          <div className="fh-bill-row"><span>{t.cart.handlingFee}</span><span className="fh-mono">{formatPrice(bill.handlingFee)}</span></div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer', paddingTop: 4 }}>
            <input type="checkbox" checked={state.useWalletBalance} onChange={(e) => store.setUseWalletBalance(e.target.checked)} />
            Apply Wallet ({formatPrice(state.walletBalance)})
          </label>
          <div className="fh-bill-row total"><span>{t.cart.grandTotal}</span><span className="fh-mono">{formatPrice(bill.grandTotal)}</span></div>
          <button type="button" className="fh-btn fh-btn-lg fh-btn-primary fh-btn-block" onClick={handlePlaceOrder}>
            {t.checkout.placeOrder} : {formatPrice(bill.grandTotal)}
          </button>
        </aside>
      </div>
    </AppShell>
  );
};
