import React, { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { BRANDS, COUPONS, HUB_STORES } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const StoresAndBrandsPage: React.FC = () => {
  const { state, store } = useFreshlyStore();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isBrandsRoute = location.pathname.startsWith('/brands');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');

  const activeHubDetail = id ? HUB_STORES.find((h) => h.id === id) ?? HUB_STORES[0] : null;
  const sortedBrands = useMemo(
    () => [...BRANDS].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  if (isBrandsRoute) {
    const brandProducts = selectedBrandId
      ? state.products.filter((p) => p.brandId === selectedBrandId)
      : state.products.slice(0, 12);

    return (
      <AppShell showCartRail>
        <div>
          <h1 className="fh-section-title" style={{ fontSize: 26 }}>Brands A to Z</h1>
          <p className="fh-section-sub">Local Assam producers and trusted pantry labels stocked across our hubs.</p>
        </div>

        <div className="fh-grid-3">
          {sortedBrands.map((brand) => {
            const active = selectedBrandId === brand.id;
            return (
              <button
                key={brand.id}
                type="button"
                className="fh-panel"
                onClick={() => setSelectedBrandId(active ? '' : brand.id)}
                style={{
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  borderColor: active ? 'var(--fh-forest)' : 'var(--fh-border)',
                  background: active ? 'var(--fh-forest-soft)' : 'var(--fh-surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="fh-display" style={{ fontSize: 16, fontWeight: 700 }}>{brand.name}</span>
                  {brand.isLocalAssam && <span className="fh-chip fh-chip-forest" style={{ fontSize: 10 }}>Assam Local</span>}
                </div>
                <span style={{ fontSize: 12.5, color: 'var(--fh-ink-secondary)' }}>{brand.tagline}</span>
                <span style={{ fontSize: 11.5, color: 'var(--fh-ink-muted)' }}>Origin: {brand.origin}</span>
              </button>
            );
          })}
        </div>

        <section>
          <div className="fh-section-head">
            <h2 className="fh-section-title">
              {selectedBrandId
                ? `Items from ${BRANDS.find((b) => b.id === selectedBrandId)?.name}`
                : 'Featured Brand Picks'}
            </h2>
            {selectedBrandId && (
              <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={() => setSelectedBrandId('')}>
                Show All
              </button>
            )}
          </div>
          <div className="fh-product-grid">
            {brandProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </AppShell>
    );
  }

  if (activeHubDetail) {
    const hubProducts = state.products.filter((p) => p.hubId === activeHubDetail.id);
    return (
      <AppShell showCartRail>
        <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <Link to="/stores" className="fh-view-all-link" style={{ marginBottom: 6 }}>
                <Icon name="arrow-left" size={13} />
                All Hubs
              </Link>
              <h1 className="fh-display" style={{ margin: 0, fontSize: 26 }}>{activeHubDetail.name}</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--fh-ink-secondary)' }}>
                {activeHubDetail.addressLine} ({activeHubDetail.pincode})
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className={`fh-chip ${activeHubDetail.isOpen ? 'fh-chip-forest' : 'fh-chip-danger'}`}>
                {activeHubDetail.isOpen ? 'OPEN NOW' : 'CLOSED'}
              </span>
              <span className="fh-chip fh-mono">{activeHubDetail.etaMins} min ETA</span>
              <button
                type="button"
                className="fh-btn fh-btn-sm fh-btn-primary"
                onClick={() => store.setActiveHub(activeHubDetail.id)}
              >
                {state.activeHubId === activeHubDetail.id ? 'Active Hub' : 'Set as My Hub'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>
            <span>Hours: {activeHubDetail.openHours}</span>
            <span>Min Order: ₹{activeHubDetail.minOrder}</span>
            <span>Rating: {activeHubDetail.rating} ({activeHubDetail.reviewCount} reviews)</span>
            <span>Phone: {activeHubDetail.phone}</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {COUPONS.slice(0, 3).map((coupon) => (
              <button
                key={coupon.code}
                type="button"
                className="fh-chip fh-chip-vermilion"
                onClick={() => store.applyCoupon(coupon.code)}
              >
                <Icon name="tag-coupon" size={12} />
                Tap to apply {coupon.code}: {coupon.title}
              </button>
            ))}
          </div>
        </div>

        <section>
          <h2 className="fh-section-title" style={{ marginBottom: 14 }}>
            Packed at {activeHubDetail.name} ({hubProducts.length} items)
          </h2>
          <div className="fh-product-grid">
            {hubProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div>
        <h1 className="fh-section-title" style={{ fontSize: 26 }}>Local FreshlyHub Stores</h1>
        <p className="fh-section-sub">Six hub-and-spoke fulfillment stores serving fresh goods across Guwahati.</p>
      </div>
      <div className="fh-grid-3">
        {HUB_STORES.map((hub) => {
          const isActive = state.activeHubId === hub.id;
          return (
            <div key={hub.id} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span className="fh-chip fh-chip-forest" style={{ fontSize: 10, textTransform: 'uppercase' }}>
                  {hub.hubType}
                </span>
                <span className={`fh-chip ${hub.isOpen ? 'fh-chip-forest' : 'fh-chip-danger'}`} style={{ fontSize: 10 }}>
                  {hub.isOpen ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
              <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{hub.name}</h2>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>{hub.area}, {hub.pincode}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {hub.specialties.map((sp) => (
                  <span key={sp} className="fh-chip" style={{ fontSize: 10.5 }}>{sp}</span>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--fh-font-mono)', fontSize: 12, marginTop: 'auto', paddingTop: 6 }}>
                <strong style={{ color: 'var(--fh-forest)' }}>{hub.etaMins} min ETA</strong>
                <span>{hub.distanceKm.toFixed(1)} km</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`fh-btn fh-btn-sm ${isActive ? 'fh-btn-soft' : 'fh-btn-primary'}`}
                  style={{ flex: 1 }}
                  onClick={() => store.setActiveHub(hub.id)}
                >
                  {isActive ? 'Active Hub' : 'Select Hub'}
                </button>
                <Link to={`/stores/${hub.id}`} className="fh-btn fh-btn-sm fh-btn-outline" style={{ flex: 1 }}>
                  View Store
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
};
