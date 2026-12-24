import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, filterAndSortProducts, type SortOption } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { EmptyStateCard } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const CategoriesPage: React.FC = () => {
  const { state } = useFreshlyStore();
  const [params, setParams] = useSearchParams();
  const activeCatId = params.get('cat') || CATEGORIES[0].id;
  const activeSubId = params.get('sub') || '';
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeCategory = CATEGORIES.find((c) => c.id === activeCatId) ?? CATEGORIES[0];

  const filtered = useMemo(
    () =>
      filterAndSortProducts(state.products, {
        categoryId: activeCategory.id,
        subCategoryId: activeSubId || null,
        sortBy,
      }),
    [state.products, activeCategory.id, activeSubId, sortBy]
  );

  const selectCategory = (catId: string) => {
    setParams({ cat: catId });
  };

  const selectSub = (subId: string) => {
    setParams(subId ? { cat: activeCategory.id, sub: subId } : { cat: activeCategory.id });
  };

  return (
    <AppShell showCartRail>
      <div className="fh-section-head" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="fh-section-title" style={{ fontSize: 26 }}>Departments</h1>
          <p className="fh-section-sub">Browse all {CATEGORIES.length} aisles side by side with instant add.</p>
        </div>
        <select
          className="fh-select"
          style={{ width: 180 }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sort products"
        >
          <option value="featured">Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating_desc">Top Rated</option>
          <option value="discount_desc">Biggest Discount</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>

      <div className="fh-split-explorer">
        <aside className="fh-cat-rail" aria-label="Department list">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`fh-cat-rail-btn ${cat.id === activeCategory.id ? 'active' : ''}`}
              onClick={() => selectCategory(cat.id)}
            >
              <Icon name={cat.iconName} size={17} />
              <span>{cat.shortName}</span>
            </button>
          ))}
        </aside>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <div className="fh-panel" style={{ padding: 16 }}>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 20 }}>{activeCategory.name}</h2>
            <p style={{ margin: '4px 0 12px', fontSize: 13, color: 'var(--fh-ink-muted)' }}>
              {activeCategory.description}
            </p>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              <button
                type="button"
                className={`fh-chip-btn ${!activeSubId ? 'active' : ''}`}
                onClick={() => selectSub('')}
              >
                All ({activeCategory.subCategories.reduce((s, x) => s + x.itemCount, 0)})
              </button>
              {activeCategory.subCategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className={`fh-chip-btn ${activeSubId === sub.id ? 'active' : ''}`}
                  onClick={() => selectSub(sub.id)}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyStateCard
              icon="search"
              title="No products in this aisle slice"
              description="Try selecting All inside this department to see every fresh item."
              actionLabel="Show All in Department"
              onAction={() => selectSub('')}
            />
          ) : (
            <div className="fh-product-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
