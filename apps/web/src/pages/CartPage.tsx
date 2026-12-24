import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { COUPONS, DELIVERY_SLOTS } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { EmptyStateCard } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

const INSTRUCTION_CHIPS = [
  'Ring bell once',
  'Leave at doorstep',
  'Avoid calling',
  'Pack chilled with extra ice',
];

export const CartPage: React.FC = () => {
  const { state, bill, store, formatPrice, t } = useFreshlyStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const lastMinute = state.products.filter((p) => p.price <= 95).slice(0, 4);

  if (bill.itemCount === 0) {
    return (
      <AppShell>
        <EmptyStateCard
          icon="bag"
          title={t.cart.emptyTitle}
          description={t.cart.emptySub}
          actionLabel={t.cart.browseNow}
          actionTo="/shop"
        />
      </AppShell>
    );
  }

  const progressPct = Math.min(100, Math.round((bill.subtotal / bill.freeDeliveryThreshold) * 100));

  return (
    <AppShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 className="fh-section-title" style={{ fontSize: 26 }}>
          {t.cart.title} ({bill.itemCount} items)
        </h1>
        <button type="button" className="fh-btn fh-btn-sm fh-btn-danger" onClick={() => store.clearCart()}>
          Clear Basket
        </button>
      </div>

      <div className="fh-main-with-rail">
        <div className="fh-page-stack" style={{ gap: 18 }}>
          {/* Free Delivery Progress */}
          <div className="fh-panel" style={{ background: 'var(--fh-forest-soft)', borderColor: 'var(--fh-forest-border)', padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: 'var(--fh-forest)' }}>
              <span>
                {bill.amountToFreeDelivery > 0
                  ? `Add ${formatPrice(bill.amountToFreeDelivery)} more for free express delivery`
                  : t.cart.freeDeliveryUnlocked}
              </span>
              <span className="fh-mono">{progressPct}%</span>
            </div>
            <div className="fh-progress-track">
              <div className="fh-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {/* Multi-Hub Grouped Items */}
          {bill.groupedByHub.map((group) => (
            <div key={group.hub.id} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--fh-border)', paddingBottom: 10 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--fh-font-display)', fontWeight: 700 }}>
                  <Icon name="store-hub" size={17} color="var(--fh-forest)" />
                  {group.hub.name}
                </span>
                <span className="fh-chip fh-chip-forest fh-mono">{group.hub.etaMins} min ETA</span>
              </div>

              {group.items.map(({ item, product, variant, lineTotal, lineMrpTotal }) => (
                <div key={item.key} style={{ display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr) auto', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--fh-border)' }}>
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackColor={product.fallbackColor}
                      fallbackLabel={product.fallbackLabel}
                      liteMode={state.liteMode}
                    />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <Link to={`/product/${product.id}`} style={{ fontWeight: 700, fontSize: 14 }}>
                      {product.name}
                    </Link>
                    <div style={{ fontSize: 12, color: 'var(--fh-ink-muted)', marginTop: 2 }}>{variant.label}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <span className="fh-mono" style={{ fontWeight: 700 }}>{formatPrice(lineTotal)}</span>
                      {lineMrpTotal > lineTotal && (
                        <span className="fh-mono" style={{ fontSize: 11.5, color: 'var(--fh-ink-subtle)', textDecoration: 'line-through' }}>
                          {formatPrice(lineMrpTotal)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <div className="fh-stepper">
                      <button type="button" onClick={() => store.decrementCartItem(product.id, variant.id)}>
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="fh-stepper-qty">{item.quantity}</span>
                      <button type="button" onClick={() => store.addToCart(product.id, variant.id, 1)}>
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => store.removeFromCart(item.key)}
                      style={{ fontSize: 11, color: 'var(--fh-danger)', fontWeight: 600 }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}

          {/* Delivery Slot */}
          <div className="fh-panel">
            <h2 className="fh-display" style={{ margin: '0 0 12px', fontSize: 17 }}>Choose Delivery Slot</h2>
            <div className="fh-grid-2">
              {DELIVERY_SLOTS.map((slot) => {
                const selected = slot.id === state.selectedDeliverySlotId;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => store.setDeliverySlot(slot.id)}
                    className="fh-panel"
                    style={{
                      padding: 12,
                      textAlign: 'left',
                      borderColor: selected ? 'var(--fh-forest)' : 'var(--fh-border)',
                      background: selected ? 'var(--fh-forest-soft)' : 'var(--fh-surface-raised)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13 }}>
                      <span>{slot.label}</span>
                      <span className="fh-mono" style={{ color: 'var(--fh-forest)' }}>
                        {slot.fee === 0 ? 'FREE' : formatPrice(slot.fee)}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--fh-ink-muted)', marginTop: 3 }}>{slot.window}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delivery Instructions */}
          <div className="fh-panel">
            <h2 className="fh-display" style={{ margin: '0 0 10px', fontSize: 17 }}>Delivery Instructions</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              {INSTRUCTION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className={`fh-chip-btn ${state.deliveryInstructions.includes(chip) ? 'active' : ''}`}
                  onClick={() => store.setDeliveryInstructions(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="fh-input"
              value={state.deliveryInstructions}
              onChange={(e) => store.setDeliveryInstructions(e.target.value)}
              placeholder={t.cart.instructionsPlaceholder}
            />
          </div>

          {/* Last-minute Add-ons */}
          <div className="fh-panel">
            <h2 className="fh-display" style={{ margin: '0 0 12px', fontSize: 17 }}>Last-minute add-ons under ₹95</h2>
            <div className="fh-grid-2">
              {lastMinute.map((p) => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 10, border: '1px solid var(--fh-border)', borderRadius: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div className="fh-mono" style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>{formatPrice(p.price)}</div>
                  </div>
                  <button type="button" className="fh-add-btn" onClick={() => store.addToCart(p.id, p.variants[0].id, 1)}>
                    ADD
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bill Summary Column */}
        <aside className="fh-panel" style={{ position: 'sticky', top: 'calc(var(--fh-header-h) + 52px)', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{t.cart.billDetails}</h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = store.applyCoupon(couponInput);
              setCouponMsg(res.message);
            }}
            className="fh-coupon-inline"
          >
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Enter coupon code"
            />
            <button type="submit" className="fh-btn fh-btn-sm fh-btn-primary">
              {t.cart.applyCoupon}
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {COUPONS.slice(0, 4).map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  const res = store.applyCoupon(c.code);
                  setCouponMsg(res.message);
                }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', borderRadius: 8, border: '1px dashed var(--fh-forest-border)', background: 'var(--fh-surface-raised)', fontSize: 11.5 }}
              >
                <span className="fh-mono" style={{ fontWeight: 700, color: 'var(--fh-forest)' }}>{c.code}</span>
                <span style={{ color: 'var(--fh-ink-muted)' }}>{c.title}</span>
              </button>
            ))}
          </div>

          {couponMsg && <span style={{ fontSize: 12, color: 'var(--fh-forest)' }}>{couponMsg}</span>}

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 10px', borderRadius: 8, background: 'var(--fh-surface-sunken)', fontSize: 12.5, cursor: 'pointer' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={state.useWalletBalance}
                onChange={(e) => store.setUseWalletBalance(e.target.checked)}
              />
              Use Wallet ({formatPrice(state.walletBalance)})
            </span>
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div className="fh-bill-row"><span>{t.cart.itemTotal}</span><span className="fh-mono">{formatPrice(bill.subtotal)}</span></div>
            <div className="fh-bill-row savings"><span>{t.cart.mrpSavings}</span><span className="fh-mono">-{formatPrice(bill.mrpSavings)}</span></div>
            {bill.couponDiscount > 0 && (
              <div className="fh-bill-row savings"><span>{t.cart.couponDiscount} ({bill.couponCode})</span><span className="fh-mono">-{formatPrice(bill.couponDiscount)}</span></div>
            )}
            <div className="fh-bill-row"><span>{t.cart.deliveryFee}</span><span className="fh-mono">{bill.deliveryFee === 0 ? 'FREE' : formatPrice(bill.deliveryFee)}</span></div>
            <div className="fh-bill-row"><span>{t.cart.handlingFee}</span><span className="fh-mono">{formatPrice(bill.handlingFee)}</span></div>
            {bill.walletApplied > 0 && (
              <div className="fh-bill-row savings"><span>{t.cart.walletUsed}</span><span className="fh-mono">-{formatPrice(bill.walletApplied)}</span></div>
            )}
            <div className="fh-bill-row total"><span>{t.cart.grandTotal}</span><span className="fh-mono">{formatPrice(bill.grandTotal)}</span></div>
          </div>

          <Link to="/checkout" className="fh-btn fh-btn-lg fh-btn-primary fh-btn-block">
            {t.cart.proceedCheckout}
            <Icon name="arrow-right" size={16} />
          </Link>
        </aside>
      </div>
    </AppShell>
  );
};
