import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BRANDS,
  CATEGORIES,
  filterAndSortProducts,
  suggestSearchTerms,
  type SortOption,
} from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { NoSearchResultsCard } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

const TRENDING = ['Rohu steaks', 'Malai paneer', 'Joha rice', 'Kaji Nemu', 'Assam tea', 'Mustard oil'];

export const SearchPage: React.FC = () => {
  const { state, store, t } = useFreshlyStore();
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [vegOnly, setVegOnly] = useState(false);
  const [dealsOnly, setDealsOnly] = useState(params.get('deals') === '1');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const results = useMemo(
    () =>
      filterAndSortProducts(state.products, {
        query,
        categoryId: categoryId || null,
        brandId: brandId || null,
        maxPrice,
        vegOnly,
        dealsOnly,
        inStockOnly,
        sortBy,
      }),
    [state.products, query, categoryId, brandId, maxPrice, vegOnly, dealsOnly, inStockOnly, sortBy]
  );

  const suggestions = useMemo(
    () => suggestSearchTerms(query, state.products, 5),
    [query, state.products]
  );

  const applyTerm = (term: string) => {
    setQuery(term);
    setParams({ q: term });
    store.addSearchHistory(term);
  };

  const resetAll = () => {
    setQuery('');
    setCategoryId('');
    setBrandId('');
    setMaxPrice(1000);
    setVegOnly(false);
    setDealsOnly(false);
    setInStockOnly(false);
    setSortBy('featured');
    setParams({});
  };

  return (
    <AppShell showCartRail>
      <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) applyTerm(query.trim());
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            type="search"
            className="fh-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.home.searchPlaceholder}
            aria-label="Search products"
          />
          <button type="submit" className="fh-btn fh-btn-primary">
            <Icon name="search" size={16} />
            Search
          </button>
        </form>

        {/* Recent & Trending */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {state.searchHistory.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--fh-ink-muted)' }}>{t.search.recent}:</span>
              {state.searchHistory.map((term) => (
                <button key={term} type="button" className="fh-chip" onClick={() => applyTerm(term)}>
                  {term}
                </button>
              ))}
              <button
                type="button"
                style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--fh-danger)' }}
                onClick={() => store.clearSearchHistory()}
              >
                {t.search.clear}
              </button>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--fh-ink-muted)' }}>Trending:</span>
            {TRENDING.map((term) => (
              <button key={term} type="button" className="fh-chip fh-chip-forest" onClick={() => applyTerm(term)}>
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, paddingTop: 8, borderTop: '1px solid var(--fh-border)' }}>
          <select className="fh-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All Departments</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select className="fh-select" value={brandId} onChange={(e) => setBrandId(e.target.value)}>
            <option value="">All Brands</option>
            {BRANDS.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <select className="fh-select" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)}>
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Top Rated</option>
            <option value="discount_desc">Discount</option>
          </select>

          <div className="fh-field" style={{ justifyContent: 'center' }}>
            <label style={{ fontSize: 11.5, fontWeight: 600 }}>Max Price: ₹{maxPrice}</label>
            <input
              type="range"
              min={50}
              max={1000}
              step={25}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className={`fh-chip-btn ${vegOnly ? 'active' : ''}`} onClick={() => setVegOnly((v) => !v)}>
              {t.search.vegOnly}
            </button>
            <button type="button" className={`fh-chip-btn ${inStockOnly ? 'active' : ''}`} onClick={() => setInStockOnly((v) => !v)}>
              {t.search.inStockOnly}
            </button>
            <button type="button" className={`fh-chip-btn ${dealsOnly ? 'active' : ''}`} onClick={() => setDealsOnly((v) => !v)}>
              {t.search.dealsOnly}
            </button>
          </div>
          <span className="fh-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--fh-ink-muted)' }}>
            {results.length} {t.search.resultsCount}
          </span>
        </div>
      </div>

      {results.length === 0 ? (
        <NoSearchResultsCard
          query={query}
          suggestions={suggestions}
          onSelectSuggestion={applyTerm}
          onReset={resetAll}
        />
      ) : (
        <div className="fh-product-grid">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </AppShell>
  );
};
