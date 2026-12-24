import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { EmptyStateCard } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const WishlistComparePage: React.FC = () => {
  const { state, store, formatPrice } = useFreshlyStore();
  const location = useLocation();
  const isCompare = location.pathname.startsWith('/compare');

  if (isCompare) {
    const items = state.products.filter((p) => state.compareIds.includes(p.id));
    return (
      <AppShell>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h1 className="fh-section-title" style={{ fontSize: 26 }}>Compare Products ({items.length}/4)</h1>
          <Link to="/shop" className="fh-btn fh-btn-sm fh-btn-outline">Add More Items</Link>
        </div>

        {items.length === 0 ? (
          <EmptyStateCard
            icon="compare"
            title="Compare tray is empty"
            description="Tap Compare on any product page to inspect price, freshness, origin, and nutrition side by side."
            actionLabel="Browse Fresh Picks"
            actionTo="/shop"
          />
        ) : (
          <div className="fh-panel fh-table-wrap">
            <table className="fh-table">
              <thead>
                <tr>
                  <th>Attribute</th>
                  {items.map((p) => (
                    <th key={p.id} style={{ minWidth: 180 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ width: 92, height: 74, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--fh-border)' }}>
                          <SafeImage
                            src={p.imageUrl}
                            alt={p.name}
                            fallbackColor={p.fallbackColor}
                            fallbackLabel={p.fallbackLabel}
                            liteMode={state.liteMode}
                          />
                        </div>
                        <Link to={`/product/${p.id}`} style={{ fontSize: 13.5 }}>{p.name}</Link>
                        <button
                          type="button"
                          onClick={() => store.toggleCompare(p.id)}
                          style={{ fontSize: 11, color: 'var(--fh-danger)', alignSelf: 'flex-start' }}
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr><th>Price</th>{items.map((p) => <td key={p.id} className="fh-mono" style={{ fontWeight: 700 }}>{formatPrice(p.price)}</td>)}</tr>
                <tr><th>Pack Size</th>{items.map((p) => <td key={p.id}>{p.variants[0].label}</td>)}</tr>
                <tr><th>Origin</th>{items.map((p) => <td key={p.id}>{p.origin}</td>)}</tr>
                <tr><th>Shelf Life</th>{items.map((p) => <td key={p.id}>{p.shelfLife}</td>)}</tr>
                <tr><th>Rating</th>{items.map((p) => <td key={p.id} className="fh-mono">{p.rating.toFixed(1)} ({p.reviewCount})</td>)}</tr>
                <tr><th>Action</th>{items.map((p) => (
                  <td key={p.id}>
                    <button type="button" className="fh-btn fh-btn-sm fh-btn-primary" onClick={() => store.addToCart(p.id, p.variants[0].id, 1)}>
                      <Icon name="plus" size={13} />
                      Add
                    </button>
                  </td>
                ))}</tr>
              </tbody>
            </table>
          </div>
        )}
      </AppShell>
    );
  }

  const savedItems = state.products.filter((p) => state.wishlistIds.includes(p.id));
  return (
    <AppShell showCartRail>
      <h1 className="fh-section-title" style={{ fontSize: 26 }}>Saved Wishlist ({savedItems.length})</h1>
      {savedItems.length === 0 ? (
        <EmptyStateCard
          icon="heart"
          title="No saved favorites yet"
          description="Tap the heart icon on any staple to build your quick-reorder list."
          actionLabel="Explore Catalog"
          actionTo="/shop"
        />
      ) : (
        <div className="fh-product-grid">
          {savedItems.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </AppShell>
  );
};
