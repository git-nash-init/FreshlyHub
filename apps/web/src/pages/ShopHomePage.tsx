import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, HUB_STORES } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useCountdown } from '../hooks/useCountdown';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const ShopHomePage: React.FC = () => {
  const { state, activeHub, formatPrice, t, store } = useFreshlyStore();
  const flashTimer = useCountdown(2 * 3600 + 18 * 60 + 44);

  const flashDeals = state.products.filter((p) => p.isFlashDeal).slice(0, 8);
  const dealOfDay = state.products.find((p) => p.isDealOfDay) ?? state.products[0];
  const buyAgain = state.products.slice(0, 6);
  const clearance = state.products.filter((p) => p.isClearance).slice(0, 6);
  const mostDemanded = state.products.filter((p) => p.isMostDemanded).slice(0, 6);
  const newArrivals = state.products.filter((p) => p.isNewArrival).slice(0, 6);
  const bestSelling = state.products.filter((p) => p.isBestSelling).slice(0, 8);
  const justForYou = state.products.slice(12, 24);

  return (
    <AppShell showCartRail>
      {/* Hub ETA Strip */}
      <div className="fh-panel" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', background: 'var(--fh-forest-soft)', borderColor: 'var(--fh-forest-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="fh-chip fh-chip-forest fh-mono">{activeHub.etaMins} min</span>
          <span style={{ fontSize: 13.5, fontWeight: 600 }}>
            Delivering from <strong>{activeHub.name}</strong> ({state.activePincode})
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/stores" className="fh-btn fh-btn-sm fh-btn-outline">Switch Hub</Link>
          <Link to="/orders/ord-live-2041/track" className="fh-btn fh-btn-sm fh-btn-primary">
            <Icon name="truck-rider" size={14} />
            Live Order
          </Link>
        </div>
      </div>

      {/* 9-Department Quick Rail */}
      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">{t.home.shopByCategory}</h2>
          <Link to="/categories" className="fh-view-all-link">
            {t.home.viewAll}
            <Icon name="chevron-right" size={14} />
          </Link>
        </div>
        <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '116px', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
          {CATEGORIES.map((cat) => (
            <Link to={`/categories?cat=${cat.id}`} key={cat.id} className="fh-cat-tile" style={{ padding: 8 }}>
              <div className="fh-cat-tile-img">
                <SafeImage
                  src={cat.imageUrl}
                  alt={cat.shortName}
                  fallbackColor={cat.fallbackColor}
                  fallbackLabel={cat.fallbackLabel}
                  liteMode={state.liteMode}
                  iconName={cat.iconName}
                />
              </div>
              <span className="fh-cat-tile-name" style={{ fontSize: 11.5 }}>{cat.shortName}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Harvest Deal Banner */}
      <section>
        <div className="fh-flash-banner">
          <div>
            <span className="fh-chip fh-chip-vermilion" style={{ marginBottom: 6 }}>
              <Icon name="flash" size={12} />
              {t.home.flashDeals}
            </span>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 22 }}>
              Morning catch and leafy xaak markdowns
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--fh-ink-secondary)' }}>Ends in</span>
            <span className="fh-countdown-box">
              <Icon name="clock-eta" size={15} />
              {flashTimer.formatted}
            </span>
          </div>
        </div>
        <div className="fh-product-rail" style={{ marginTop: 14 }}>
          {flashDeals.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      {/* Buy Again Rail */}
      <section>
        <div className="fh-section-head">
          <div>
            <h2 className="fh-section-title">Buy Again</h2>
            <p className="fh-section-sub">Your frequent morning staples ready in one tap.</p>
          </div>
          <Link to="/orders" className="fh-view-all-link">Past Orders</Link>
        </div>
        <div className="fh-product-rail">
          {buyAgain.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      {/* Deal of the Day Spotlight */}
      {dealOfDay && (
        <section className="fh-panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, alignItems: 'center', background: 'var(--fh-surface-raised)' }}>
          <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10', border: '1px solid var(--fh-border)' }}>
            <SafeImage
              src={dealOfDay.imageUrl}
              alt={dealOfDay.name}
              fallbackColor={dealOfDay.fallbackColor}
              fallbackLabel={dealOfDay.fallbackLabel}
              liteMode={state.liteMode}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="fh-chip fh-chip-vermilion" style={{ alignSelf: 'flex-start' }}>
              {t.home.dealOfDay} : {dealOfDay.discountPct}% OFF
            </span>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 24 }}>{dealOfDay.name}</h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--fh-ink-secondary)' }}>{dealOfDay.subtitle}</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span className="fh-mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--fh-forest)' }}>
                {formatPrice(dealOfDay.price)}
              </span>
              <span className="fh-mono" style={{ fontSize: 14, color: 'var(--fh-ink-subtle)', textDecoration: 'line-through' }}>
                {formatPrice(dealOfDay.mrp)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="fh-btn fh-btn-primary"
                onClick={() => store.addToCart(dealOfDay.id, dealOfDay.variants[0].id, 1)}
              >
                <Icon name="plus" size={15} />
                Add to Basket
              </button>
              <Link to={`/product/${dealOfDay.id}`} className="fh-btn fh-btn-outline">
                View Details
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Local Hubs Carousel */}
      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">{t.home.localHubs}</h2>
          <Link to="/stores" className="fh-view-all-link">All Hubs</Link>
        </div>
        <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '240px', gap: 12, overflowX: 'auto', paddingBottom: 6 }}>
          {HUB_STORES.map((hub) => (
            <Link to={`/stores/${hub.id}`} key={hub.id} className="fh-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className="fh-display" style={{ fontWeight: 700, fontSize: 14 }}>{hub.name}</span>
                <span className={`fh-chip ${hub.isOpen ? 'fh-chip-forest' : 'fh-chip-danger'}`} style={{ fontSize: 10, padding: '1px 6px' }}>
                  {hub.isOpen ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
              <span style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>{hub.area}</span>
              <span className="fh-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--fh-forest)' }}>
                {hub.etaMins} min ETA : {hub.distanceKm.toFixed(1)} km
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Clearance, Most Demanded, New Arrivals, Best Selling */}
      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">Clearance Sale</h2>
          <Link to="/search?deals=1" className="fh-view-all-link">{t.home.viewAll}</Link>
        </div>
        <div className="fh-product-rail">
          {clearance.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">Most Demanded</h2>
        </div>
        <div className="fh-product-rail">
          {mostDemanded.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">{t.home.freshArrivals}</h2>
        </div>
        <div className="fh-product-rail">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">{t.home.bestSellers}</h2>
        </div>
        <div className="fh-product-grid">
          {bestSelling.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section>
        <div className="fh-section-head">
          <h2 className="fh-section-title">Just For You</h2>
          <Link to="/search" className="fh-view-all-link">Search Catalog</Link>
        </div>
        <div className="fh-product-grid">
          {justForYou.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </AppShell>
  );
};
