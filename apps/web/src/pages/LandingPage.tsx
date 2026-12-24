import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, HUB_STORES, validatePincode } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { BrandLogo } from '../components/BrandLogo';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const LandingPage: React.FC = () => {
  const { state, bill, store, formatPrice } = useFreshlyStore();
  const [pinInput, setPinInput] = useState(state.activePincode);
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinCheck, setPinCheck] = useState<{ serviceable: boolean; note: string; etaMins: number } | null>(null);
  const [miniCat, setMiniCat] = useState<string>('all');

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = validatePincode(pinInput);
    if (!valid.valid) {
      setPinError(valid.error ?? 'Enter a valid 6-digit pincode.');
      setPinCheck(null);
      return;
    }
    setPinError(null);
    setPinCheck(store.setActivePincode(pinInput));
  };

  const heroItems = state.products.slice(0, 4);
  const miniStoreProducts = state.products
    .filter((p) => (miniCat === 'all' ? p.isBestSelling || p.isFlashDeal : p.categoryId === miniCat))
    .slice(0, 8);

  return (
    <AppShell>
      {/* Asymmetric Editorial Hero */}
      <section className="fh-hero">
        <div>
          <span className="fh-hero-eyebrow">
            <Icon name="clock-eta" size={13} />
            GUWAHATI MORNING HARVEST : 12 MIN AVG ETA
          </span>
          <h1 className="fh-hero-title">
            Fresh from morning hubs. At your kitchen door in minutes.
          </h1>
          <p className="fh-hero-sub">
            Shop Brahmaputra river fish from Uzan Bazaar, organic xaak from Beltola, chilled dairy, and Assam pantry staples from six neighborhood hubs with transparent pricing.
          </p>

          <form onSubmit={handlePincodeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="fh-pincode-bar">
              <span style={{ display: 'inline-flex', alignItems: 'center', paddingLeft: 8, color: 'var(--fh-vermilion)' }}>
                <Icon name="location-pin" size={18} />
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, ''));
                  if (pinError) setPinError(null);
                }}
                placeholder="Enter pincode (781003)"
                aria-label="Check delivery pincode"
              />
              <button type="submit" className="fh-btn fh-btn-primary">
                Check ETA
              </button>
            </div>
            <FieldError message={pinError} />
            {pinCheck && (
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: pinCheck.serviceable ? 'var(--fh-leaf)' : 'var(--fh-warning)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Icon name={pinCheck.serviceable ? 'check' : 'warning'} size={14} />
                {pinCheck.note}
              </span>
            )}
          </form>

          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <Link to="/shop" className="fh-btn fh-btn-lg fh-btn-primary">
              Open Live Storefront
              <Icon name="arrow-right" size={16} />
            </Link>
            <Link to="/onboarding" className="fh-btn fh-btn-lg fh-btn-outline">
              Tour & Sign In
            </Link>
          </div>

          <div className="fh-trust-strip">
            <div>
              <div className="fh-trust-num">{HUB_STORES.length} Hubs</div>
              <div className="fh-trust-label">Open across Guwahati</div>
            </div>
            <div>
              <div className="fh-trust-num">12 mins</div>
              <div className="fh-trust-label">Avg master-hub ETA</div>
            </div>
            <div>
              <div className="fh-trust-num">{state.products.length} Staples</div>
              <div className="fh-trust-label">Chilled & batch verified</div>
            </div>
          </div>
        </div>

        <div className="fh-hero-visual-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="fh-chip fh-chip-forest">
              <Icon name="leaf" size={12} />
              Packed at dawn
            </span>
            <span className="fh-mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--fh-vermilion)' }}>
              LIVE BASKET: {bill.itemCount} ({formatPrice(bill.grandTotal)})
            </span>
          </div>
          <div className="fh-hero-mosaic">
            {heroItems.map((p) => (
              <Link to={`/product/${p.id}`} key={p.id} className="fh-hero-mosaic-item">
                <SafeImage
                  src={p.imageUrl}
                  alt={p.name}
                  fallbackColor={p.fallbackColor}
                  fallbackLabel={p.fallbackLabel}
                  liteMode={state.liteMode}
                />
              </Link>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
            <span style={{ color: 'var(--fh-ink-secondary)', fontWeight: 600 }}>
              Use code <strong className="fh-mono" style={{ color: 'var(--fh-vermilion)' }}>FRESH50</strong> for ₹50 off ₹299+
            </span>
            <Link to="/cart" className="fh-view-all-link">
              View Cart
              <Icon name="chevron-right" size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Mini-Live-Storefront */}
      <section>
        <div className="fh-section-head">
          <div>
            <h2 className="fh-section-title">Try the live basket right here</h2>
            <p className="fh-section-sub">
              Add items from Guwahati Club or Uzan Bazaar directly into your persistent cart.
            </p>
          </div>
          <Link to="/shop" className="fh-view-all-link">
            Full Storefront
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>

        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12 }}>
          <button
            type="button"
            className={`fh-chip-btn ${miniCat === 'all' ? 'active' : ''}`}
            onClick={() => setMiniCat('all')}
          >
            Top Picks
          </button>
          {CATEGORIES.slice(0, 6).map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`fh-chip-btn ${miniCat === cat.id ? 'active' : ''}`}
              onClick={() => setMiniCat(cat.id)}
            >
              <Icon name={cat.iconName} size={14} />
              {cat.shortName}
            </button>
          ))}
        </div>

        <div className="fh-product-grid">
          {miniStoreProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 9 Departments Showcase */}
      <section>
        <div className="fh-section-head">
          <div>
            <h2 className="fh-section-title">Nine curated departments</h2>
            <p className="fh-section-sub">Every daily aisle organized for calm, fast reordering.</p>
          </div>
          <Link to="/categories" className="fh-view-all-link">
            Explore Split View
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
        <div className="fh-cat-grid">
          {CATEGORIES.map((cat) => (
            <Link to={`/categories?cat=${cat.id}`} key={cat.id} className="fh-cat-tile">
              <div className="fh-cat-tile-img">
                <SafeImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  fallbackColor={cat.fallbackColor}
                  fallbackLabel={cat.fallbackLabel}
                  liteMode={state.liteMode}
                  iconName={cat.iconName}
                />
              </div>
              <span className="fh-cat-tile-name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Hub-and-Spoke Network Visual + App Download Card */}
      <section className="fh-grid-2">
        <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <span className="fh-chip fh-chip-forest">Hub-and-Spoke Network</span>
            <h2 className="fh-section-title" style={{ marginTop: 8 }}>Six local hubs feeding your lane</h2>
            <p className="fh-section-sub">
              One master cold room plus five neighborhood partner nodes keep river fish, xaak, and milk under strict chill chains.
            </p>
          </div>
          <svg viewBox="0 0 420 180" width="100%" style={{ background: 'var(--fh-surface-sunken)', borderRadius: 12, border: '1px solid var(--fh-border)' }} role="img" aria-label="FreshlyHub hub and spoke network diagram">
            <line x1="210" y1="90" x2="72" y2="44" stroke="#B9CFC1" strokeWidth="2.5" strokeDasharray="5 5" />
            <line x1="210" y1="90" x2="348" y2="42" stroke="#B9CFC1" strokeWidth="2.5" strokeDasharray="5 5" />
            <line x1="210" y1="90" x2="72" y2="140" stroke="#B9CFC1" strokeWidth="2.5" strokeDasharray="5 5" />
            <line x1="210" y1="90" x2="348" y2="138" stroke="#B9CFC1" strokeWidth="2.5" strokeDasharray="5 5" />
            <line x1="210" y1="90" x2="210" y2="26" stroke="#B9CFC1" strokeWidth="2.5" strokeDasharray="5 5" />
            {[
              { x: 72, y: 44, label: 'Uzan Bazaar' },
              { x: 348, y: 42, label: 'Silpukhuri' },
              { x: 72, y: 140, label: 'Panbazaar' },
              { x: 348, y: 138, label: 'Dispur' },
              { x: 210, y: 26, label: 'Beltola' },
            ].map((node) => (
              <g key={node.label}>
                <circle cx={node.x} cy={node.y} r="9" fill="#2D8A56" />
                <text x={node.x} y={node.y + 22} textAnchor="middle" fill="#3A443D" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                  {node.label}
                </text>
              </g>
            ))}
            <circle cx="210" cy="90" r="24" fill="#0B4631" />
            <circle cx="210" cy="90" r="6" fill="#E8531E" />
            <text x="210" y="132" textAnchor="middle" fill="#0B4631" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">
              Guwahati Club Master Hub
            </text>
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="fh-mono" style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>Avg rider route: 1.8 km</span>
            <Link to="/stores" className="fh-btn fh-btn-sm fh-btn-soft">
              View All 6 Hubs
            </Link>
          </div>
        </div>

        <div className="fh-panel" style={{ background: 'var(--fh-forest)', color: 'var(--fh-ink-on-dark)', borderColor: 'var(--fh-forest)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <BrandLogo theme="dark" size={32} />
            <h2 className="fh-display" style={{ margin: '16px 0 8px', fontSize: 28, lineHeight: 1.15 }}>
              FreshlyHub on iOS & Android
            </h2>
            <p style={{ margin: 0, fontSize: 14, color: 'rgba(247, 246, 240, 0.84)', lineHeight: 1.55 }}>
              Get native OTP autofill, live lock-screen delivery progress, instant wallet refunds, and offline basket access in our Expo-powered mobile app.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/onboarding" className="fh-btn fh-btn-vermilion">
              <Icon name="download" size={16} />
              Get Android App
            </Link>
            <Link to="/onboarding" className="fh-btn fh-btn-outline" style={{ background: 'rgba(247, 246, 240, 0.12)', borderColor: 'rgba(247, 246, 240, 0.3)', color: '#F7F6F0' }}>
              <Icon name="download" size={16} />
              Get iOS App
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
};
