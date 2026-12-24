import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { COUPONS } from '@freshlyhub/shared';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

export const CartRail: React.FC = () => {
  const { state, bill, store, formatPrice, activeHub, t } = useFreshlyStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const progressPct =
    bill.freeDeliveryThreshold > 0
      ? Math.min(100, Math.round((bill.subtotal / bill.freeDeliveryThreshold) * 100))
      : 100;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = store.applyCoupon(couponInput);
    setCouponMsg(res.message);
    if (res.ok) setCouponInput('');
  };

  return (
    <aside className="fh-cart-rail" aria-label="Shopping basket">
      <div className="fh-cart-rail-head">
        <h2 className="fh-cart-rail-title">
          <Icon name="bag" size={18} color="var(--fh-forest)" />
          {t.cart.title}
        </h2>
        <span className="fh-chip fh-chip-forest fh-mono">{activeHub.etaMins} min</span>
      </div>

      {bill.itemCount > 0 && (
        <div className="fh-free-del-bar">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
            <span>
              {bill.amountToFreeDelivery > 0
                ? `Add ${formatPrice(bill.amountToFreeDelivery)} for free delivery`
                : t.cart.freeDeliveryUnlocked}
            </span>
            <span className="fh-mono">{progressPct}%</span>
          </div>
          <div className="fh-progress-track">
            <div className="fh-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {bill.itemCount === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <div className="fh-state-icon">
            <Icon name="bag" size={24} />
          </div>
          <p style={{ margin: 0, fontWeight: 700, fontFamily: 'var(--fh-font-display)' }}>
            {t.cart.emptyTitle}
          </p>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>
            Tap ADD on any staple to build your express basket.
          </p>
          <Link to="/categories" className="fh-btn fh-btn-sm fh-btn-soft">
            Explore Categories
          </Link>
        </div>
      ) : (
        <>
          <div className="fh-cart-rail-items">
            {bill.groupedByHub.map((group) => (
              <div key={group.hub.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: 'var(--fh-ink-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Icon name="store-hub" size={12} />
                    {group.hub.name}
                  </span>
                  <span className="fh-mono">{group.hub.etaMins}m</span>
                </div>
                {group.items.map(({ item, product, variant, lineTotal }) => (
                  <div key={item.key} className="fh-cart-item-row">
                    <div className="fh-cart-thumb">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        fallbackColor={product.fallbackColor}
                        fallbackLabel={product.fallbackLabel}
                        liteMode={state.liteMode}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="fh-cart-item-name">{product.name}</div>
                      <div className="fh-cart-item-meta">
                        {variant.label} : <strong className="fh-mono">{formatPrice(lineTotal)}</strong>
                      </div>
                    </div>
                    <div className="fh-stepper" style={{ minWidth: 72, height: 28 }}>
                      <button
                        type="button"
                        onClick={() => store.decrementCartItem(product.id, variant.id)}
                        aria-label="Decrease"
                      >
                        <Icon name="minus" size={12} strokeWidth={2.3} />
                      </button>
                      <span className="fh-stepper-qty" style={{ fontSize: 11.5 }}>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => store.addToCart(product.id, variant.id, 1)}
                        aria-label="Increase"
                      >
                        <Icon name="plus" size={12} strokeWidth={2.3} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="fh-cart-rail-foot">
            {state.appliedCouponCode ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 8, background: 'var(--fh-success-bg)', border: '1px solid var(--fh-success-border)', fontSize: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--fh-success)' }}>
                  <Icon name="tag-coupon" size={13} />
                  {state.appliedCouponCode}
                </span>
                <button
                  type="button"
                  onClick={() => store.removeCoupon()}
                  style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--fh-danger)' }}
                >
                  {t.cart.removeCoupon}
                </button>
              </div>
            ) : (
              <form className="fh-coupon-inline" onSubmit={handleApplyCoupon}>
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (FRESH50)"
                  aria-label="Coupon code"
                />
                <button type="submit" className="fh-btn fh-btn-sm fh-btn-soft">
                  {t.cart.applyCoupon}
                </button>
              </form>
            )}

            {!state.appliedCouponCode && (
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {COUPONS.slice(0, 2).map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    className="fh-chip"
                    style={{ fontSize: 10.5, padding: '2px 8px' }}
                    onClick={() => {
                      const res = store.applyCoupon(c.code);
                      setCouponMsg(res.message);
                    }}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            )}

            {(couponMsg || bill.couponError) && (
              <span style={{ fontSize: 11.5, color: bill.couponError ? 'var(--fh-danger)' : 'var(--fh-forest)' }}>
                {bill.couponError || couponMsg}
              </span>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div className="fh-bill-row">
                <span>{t.cart.itemTotal}</span>
                <span className="fh-mono">{formatPrice(bill.subtotal)}</span>
              </div>
              {bill.totalSavings > 0 && (
                <div className="fh-bill-row savings">
                  <span>Total Savings</span>
                  <span className="fh-mono">-{formatPrice(bill.totalSavings)}</span>
                </div>
              )}
              <div className="fh-bill-row">
                <span>{t.cart.deliveryFee}</span>
                <span className="fh-mono">
                  {bill.deliveryFee === 0 ? 'FREE' : formatPrice(bill.deliveryFee)}
                </span>
              </div>
              {bill.handlingFee > 0 && (
                <div className="fh-bill-row">
                  <span>Handling Fee</span>
                  <span className="fh-mono">{formatPrice(bill.handlingFee)}</span>
                </div>
              )}
              {bill.walletApplied > 0 && (
                <div className="fh-bill-row savings">
                  <span>Wallet Credit</span>
                  <span className="fh-mono">-{formatPrice(bill.walletApplied)}</span>
                </div>
              )}
              <div className="fh-bill-row total">
                <span>{t.cart.grandTotal}</span>
                <span className="fh-mono">{formatPrice(bill.grandTotal)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/cart" className="fh-btn fh-btn-outline" style={{ flex: 1 }}>
                View Cart
              </Link>
              <Link to="/checkout" className="fh-btn fh-btn-primary" style={{ flex: 1.4 }}>
                Checkout
                <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </div>
        </>
      )}
    </aside>
  );
};
