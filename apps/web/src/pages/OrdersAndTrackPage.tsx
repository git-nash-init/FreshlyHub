import React, { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { type Order, sanitizeText, validatePhone, validateUploadFiles } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { FieldError } from '../components/StateViews';
import { useCountdown } from '../hooks/useCountdown';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const OrdersAndTrackPage: React.FC = () => {
  const { state, store, formatPrice, t } = useFreshlyStore();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isTrackRoute = Boolean(id) || location.pathname.includes('/track');
  const etaCountdown = useCountdown(11 * 60 + 42);

  const [tab, setTab] = useState<'active' | 'past' | 'guest'>('active');
  const [guestId, setGuestId] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestResult, setGuestResult] = useState<Order | null>(null);
  const [guestError, setGuestError] = useState<string | null>(null);

  const [refundOrder, setRefundOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState('Damaged or wilted item');
  const [refundDetails, setRefundDetails] = useState('');
  const [refundFiles, setRefundFiles] = useState<string[]>([]);
  const [refundErr, setRefundErr] = useState<string | null>(null);

  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewNote, setReviewNote] = useState('');

  if (isTrackRoute) {
    const order = state.orders.find((o) => o.id === id) ?? state.orders[0];
    if (!order) return null;

    return (
      <AppShell>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <Link to="/orders" className="fh-view-all-link" style={{ marginBottom: 4 }}>
              <Icon name="arrow-left" size={13} />
              All Orders
            </Link>
            <h1 className="fh-display" style={{ margin: 0, fontSize: 26 }}>
              Live Tracking : {order.orderNumber}
            </h1>
          </div>
          <span className="fh-otp-pill">
            <Icon name="lock" size={14} />
            {t.orders.otpHandover}: {order.otpPin}
          </span>
        </div>

        <div className="fh-grid-2">
          {/* SVG Live Route Corridor */}
          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="fh-chip fh-chip-forest">Arriving in</span>
              <span className="fh-countdown-box" style={{ background: 'var(--fh-forest)' }}>
                <Icon name="clock-eta" size={15} />
                {order.status === 'delivered' ? 'DELIVERED' : etaCountdown.formatted}
              </span>
            </div>

            <svg viewBox="0 0 420 180" width="100%" style={{ background: 'var(--fh-surface-sunken)', borderRadius: 12, border: '1px solid var(--fh-border)' }} role="img" aria-label="Live delivery route from hub to doorstep">
              <path d="M52 128 C 128 128, 162 56, 236 74 C 296 88, 326 62, 368 58" fill="none" stroke="#B9CFC1" strokeWidth="6" strokeDasharray="8 8" strokeLinecap="round" />
              <path d="M52 128 C 128 128, 162 56, 236 74" fill="none" stroke="#0B4631" strokeWidth="6" strokeLinecap="round" />
              <circle cx="52" cy="128" r="14" fill="#0B4631" />
              <text x="52" y="158" textAnchor="middle" fill="#3A443D" fontSize="10" fontWeight="700">Hub</text>
              <circle cx="236" cy="74" r="13" fill="#E8531E" />
              <circle cx="236" cy="74" r="4" fill="#FDFCF9" />
              <text x="236" y="48" textAnchor="middle" fill="#E8531E" fontSize="11" fontWeight="800">Rider EN ROUTE</text>
              <circle cx="368" cy="58" r="14" fill="#2D8A56" />
              <text x="368" y="90" textAnchor="middle" fill="#3A443D" fontSize="10" fontWeight="700">You</text>
            </svg>

            {order.deliveryPartner && (
              <div className="fh-panel-sunken" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{order.deliveryPartner.name}</div>
                  <div className="fh-mono" style={{ fontSize: 11.5, color: 'var(--fh-ink-muted)' }}>
                    {order.deliveryPartner.vehicleNumber} : {order.deliveryPartner.rating} rating
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <a href={`tel:${order.deliveryPartner.phone}`} className="fh-btn fh-btn-sm fh-btn-outline">
                    <Icon name="phone" size={14} />
                    Call
                  </a>
                  <Link to="/inbox" className="fh-btn fh-btn-sm fh-btn-primary">
                    <Icon name="chat" size={14} />
                    Chat
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* 5-step Milestone Timeline */}
          <div className="fh-panel">
            <h2 className="fh-display" style={{ margin: '0 0 16px', fontSize: 18 }}>Delivery Timeline</h2>
            <div className="fh-timeline">
              {order.milestones.map((ms) => (
                <div key={ms.status} className="fh-timeline-step">
                  <span className={`fh-timeline-dot ${ms.completed ? 'completed' : ms.active ? 'active' : ''}`}>
                    {ms.completed ? <Icon name="check" size={12} strokeWidth={2.5} /> : null}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{ms.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>{ms.description}</div>
                  </div>
                  <span className="fh-mono" style={{ fontSize: 11, color: 'var(--fh-ink-muted)' }}>{ms.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const activeOrders = state.orders.filter(
    (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'packaging' || o.status === 'out_for_delivery'
  );
  const pastOrders = state.orders.filter(
    (o) => o.status === 'delivered' || o.status === 'canceled' || o.status === 'returned'
  );
  const list = tab === 'active' ? activeOrders : pastOrders;

  const handleGuestLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const pCheck = validatePhone(guestPhone);
    if (!guestId.trim() || !pCheck.valid) {
      setGuestError(pCheck.error ?? 'Enter both Order ID (example: FH-2026-2041) and valid phone.');
      setGuestResult(null);
      return;
    }
    const found = state.orders.find(
      (o) => o.orderNumber.toLowerCase() === guestId.trim().toLowerCase()
    );
    if (!found) {
      setGuestError('No matching order found. Try FH-2026-2041 with your phone number.');
      setGuestResult(null);
      return;
    }
    setGuestError(null);
    setGuestResult(found);
  };

  return (
    <AppShell>
      <h1 className="fh-section-title" style={{ fontSize: 26 }}>{t.orders.title}</h1>

      <div className="fh-tabs">
        <button type="button" className={`fh-chip-btn ${tab === 'active' ? 'active' : ''}`} onClick={() => setTab('active')}>
          {t.orders.active} ({activeOrders.length})
        </button>
        <button type="button" className={`fh-chip-btn ${tab === 'past' ? 'active' : ''}`} onClick={() => setTab('past')}>
          {t.orders.past} ({pastOrders.length})
        </button>
        <button type="button" className={`fh-chip-btn ${tab === 'guest' ? 'active' : ''}`} onClick={() => setTab('guest')}>
          Guest Lookup
        </button>
      </div>

      {tab === 'guest' ? (
        <div className="fh-panel" style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>Lookup Order Without Signing In</h2>
          <form onSubmit={handleGuestLookup} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input type="text" className="fh-input fh-mono" placeholder="Order ID (FH-2026-2041)" value={guestId} onChange={(e) => setGuestId(e.target.value)} />
            <input type="tel" className="fh-input fh-mono" placeholder="10-digit Mobile Number" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
            <FieldError message={guestError} />
            <button type="submit" className="fh-btn fh-btn-primary">Find Order</button>
          </form>
          {guestResult && (
            <div className="fh-panel-sunken" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong className="fh-mono">{guestResult.orderNumber}</strong>
                <div style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>Status: {guestResult.status}</div>
              </div>
              <Link to={`/orders/${guestResult.id}/track`} className="fh-btn fh-btn-sm fh-btn-primary">Track</Link>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {list.map((order) => (
            <div key={order.id} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <span className="fh-mono" style={{ fontWeight: 700, fontSize: 15 }}>{order.orderNumber}</span>
                  <div style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>{order.hubName} : {order.items.length} item(s)</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="fh-chip fh-chip-forest" style={{ textTransform: 'uppercase', fontSize: 10.5 }}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                  <span className="fh-mono" style={{ fontWeight: 700 }}>{formatPrice(order.totalAmount)}</span>
                </div>
              </div>

              <div style={{ fontSize: 13, color: 'var(--fh-ink-secondary)' }}>
                {order.items.map((it) => `${it.name} x${it.quantity}`).join(', ')}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link to={`/orders/${order.id}/track`} className="fh-btn fh-btn-sm fh-btn-primary">
                  <Icon name="truck-rider" size={14} />
                  {t.orders.trackOrder}
                </Link>
                <button type="button" className="fh-btn fh-btn-sm fh-btn-soft" onClick={() => store.reorder(order.id)}>
                  {t.orders.reorder}
                </button>
                {(order.status === 'pending' || order.status === 'confirmed') && (
                  <button type="button" className="fh-btn fh-btn-sm fh-btn-danger" onClick={() => store.cancelOrder(order.id, 'Changed my mind')}>
                    {t.orders.cancelOrder}
                  </button>
                )}
                {order.status === 'delivered' && (
                  <>
                    <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={() => setRefundOrder(order)}>
                      {t.orders.requestRefund}
                    </button>
                    <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={() => setReviewOrder(order)}>
                      Rate & Review
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Refund Request Modal */}
      {refundOrder && (
        <div className="fh-modal-backdrop" role="dialog" aria-modal="true">
          <div className="fh-modal">
            <div className="fh-modal-head">
              <h3 className="fh-modal-title">Refund Request : {refundOrder.orderNumber}</h3>
              <button type="button" onClick={() => setRefundOrder(null)}><Icon name="close" size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <select className="fh-select" value={refundReason} onChange={(e) => setRefundReason(e.target.value)}>
                <option>Damaged or wilted item</option>
                <option>Missing item in sealed bag</option>
                <option>Temperature / chill chain issue</option>
              </select>
              <textarea
                className="fh-textarea"
                rows={3}
                value={refundDetails}
                onChange={(e) => setRefundDetails(e.target.value)}
                placeholder="Describe what happened..."
              />
              <label className="fh-btn fh-btn-sm fh-btn-outline" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                <Icon name="camera" size={14} />
                Upload Evidence Photos (max 5)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []).map((f) => ({ name: f.name, size: f.size, type: f.type }));
                    const res = validateUploadFiles(files);
                    if (!res.valid) {
                      setRefundErr(res.error ?? 'Invalid file');
                      return;
                    }
                    setRefundErr(null);
                    setRefundFiles(res.acceptedFiles.map((f) => f.name));
                  }}
                />
              </label>
              <FieldError message={refundErr} />
              {refundFiles.length > 0 && <span style={{ fontSize: 12, color: 'var(--fh-forest)' }}>Attached: {refundFiles.join(', ')}</span>}
              <button
                type="button"
                className="fh-btn fh-btn-primary"
                onClick={() => {
                  store.submitRefundRequest({
                    orderId: refundOrder.id,
                    productId: refundOrder.items[0].productId,
                    reason: refundReason,
                    details: sanitizeText(refundDetails, 300),
                    amount: refundOrder.totalAmount,
                    attachments: refundFiles,
                  });
                  setRefundOrder(null);
                }}
              >
                Submit Refund Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rate & Review Modal */}
      {reviewOrder && (
        <div className="fh-modal-backdrop" role="dialog" aria-modal="true">
          <div className="fh-modal" style={{ maxWidth: 440 }}>
            <div className="fh-modal-head">
              <h3 className="fh-modal-title">Rate {reviewOrder.orderNumber}</h3>
              <button type="button" onClick={() => setReviewOrder(null)}><Icon name="close" size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setReviewStars(s)}>
                    <Icon name="star" size={22} color={s <= reviewStars ? '#BD7E14' : 'var(--fh-border-strong)'} />
                  </button>
                ))}
              </div>
              <textarea
                className="fh-textarea"
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="How was freshness and rider handover?"
              />
              <button
                type="button"
                className="fh-btn fh-btn-primary"
                onClick={() => {
                  store.submitProductReview(reviewOrder.items[0].productId, reviewStars, sanitizeText(reviewNote || 'Fresh morning batch, arrived chilled.', 300));
                  setReviewOrder(null);
                  setReviewNote('');
                }}
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
