import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BANNERS, BRANDS, CATEGORIES, COUPONS, PRODUCTS, STORES, getProduct, getStore, productsByTag, productsInStore,
  queryProducts, reviewsFor, type ProductQuery,
} from './data/catalog';
import { BLOG_POSTS, FAQS, LEGAL_DOCS } from './data/content';
import { useAppStore } from './store/customer';
import type { Banner, BlogPost, Brand, Category, Coupon, Faq, LegalDoc, Product, Review, Store } from './types';

/**
 * The contract screens talk to. Today it is served from seed data with
 * realistic latency; a real backend only has to implement this interface.
 */
export interface ApiClient {
  home(): Promise<HomeFeed>;
  categories(): Promise<Category[]>;
  products(query: ProductQuery): Promise<Product[]>;
  product(id: string): Promise<ProductDetail>;
  brands(): Promise<Brand[]>;
  stores(): Promise<Store[]>;
  store(id: string): Promise<{ store: Store; products: Product[] }>;
  coupons(): Promise<Coupon[]>;
  faqs(): Promise<Faq[]>;
  legal(slug: string): Promise<LegalDoc>;
  blog(): Promise<BlogPost[]>;
}

export interface HomeFeed {
  banners: Banner[];
  categories: Category[];
  flashDeals: { endsAt: string; products: Product[] };
  bestsellers: Product[];
  newArrivals: Product[];
  localPicks: Product[];
  stores: Store[];
}

export interface ProductDetail {
  product: Product;
  reviews: Review[];
  related: Product[];
  moreFromStore: Product[];
  store: Store;
}

export type ApiErrorCode = 'offline' | 'server' | 'not_found';

export class ApiError extends Error {
  constructor(public code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export const API_ERROR_COPY: Record<ApiErrorCode, { title: string; body: string }> = {
  offline: { title: 'You are offline', body: 'Check your mobile data or Wi-Fi. We will reload as soon as you are back.' },
  server: { title: 'We could not load this', body: 'Something went wrong on our side. Your cart is safe. Try again in a moment.' },
  not_found: { title: 'This is no longer available', body: 'It may have been removed or sold out for today.' },
};

function respond<T>(make: () => T): Promise<T> {
  const mode = useAppStore.getState().networkMode;
  const delay = mode === 'slow' ? 2600 : 320 + Math.random() * 180;
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (mode === 'offline') return reject(new ApiError('offline', API_ERROR_COPY.offline.body));
      if (mode === 'error') return reject(new ApiError('server', API_ERROR_COPY.server.body));
      try {
        resolve(make());
      } catch (e) {
        reject(e);
      }
    }, delay);
  });
}

/** Flash deals end at the next even hour so the countdown is always believable. */
function flashDealEnd(): string {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + (d.getHours() % 2 === 0 ? 2 : 1));
  return d.toISOString();
}

export const api: ApiClient = {
  home: () =>
    respond(() => ({
      banners: BANNERS,
      categories: CATEGORIES,
      flashDeals: { endsAt: flashDealEnd(), products: queryProducts({ tag: 'deal', sort: 'discount' }).slice(0, 10) },
      bestsellers: productsByTag('bestseller').sort((a, b) => b.popularity - a.popularity).slice(0, 12),
      newArrivals: queryProducts({ tag: 'new', sort: 'newest' }).slice(0, 10),
      localPicks: productsByTag('local').filter((p) => p.categoryId === 'assam-specials' || p.categoryId === 'tea-coffee' || p.categoryId === 'rice-atta-dal').slice(0, 10),
      stores: STORES,
    })),
  categories: () => respond(() => CATEGORIES),
  products: (query) => respond(() => queryProducts(query)),
  product: (id) =>
    respond(() => {
      const product = getProduct(id);
      if (!product) throw new ApiError('not_found', API_ERROR_COPY.not_found.body);
      return {
        product,
        reviews: reviewsFor(id),
        related: PRODUCTS.filter((p) => p.subcategoryId === product.subcategoryId && p.id !== id).concat(PRODUCTS.filter((p) => p.categoryId === product.categoryId && p.subcategoryId !== product.subcategoryId)).slice(0, 8),
        moreFromStore: productsInStore(product.storeId).filter((p) => p.id !== id && p.categoryId !== product.categoryId).slice(0, 8),
        store: getStore(product.storeId) ?? STORES[0],
      };
    }),
  brands: () => respond(() => BRANDS),
  stores: () => respond(() => STORES),
  store: (id) =>
    respond(() => {
      const store = getStore(id);
      if (!store) throw new ApiError('not_found', API_ERROR_COPY.not_found.body);
      return { store, products: productsInStore(id) };
    }),
  coupons: () => respond(() => COUPONS),
  faqs: () => respond(() => FAQS),
  legal: (slug) =>
    respond(() => {
      const doc = LEGAL_DOCS.find((d) => d.slug === slug);
      if (!doc) throw new ApiError('not_found', API_ERROR_COPY.not_found.body);
      return doc;
    }),
  blog: () => respond(() => BLOG_POSTS),
};

export interface QueryResult<T> {
  data: T | undefined;
  status: 'loading' | 'success' | 'error';
  isLoading: boolean;
  isRefreshing: boolean;
  error: ApiError | undefined;
  refetch: () => void;
}

/**
 * Small data hook for screens: loading on first fetch, keeps the last data
 * visible while refreshing or when a refresh fails (so offline never blanks a
 * screen that already has content), and refetches when the network mode changes.
 */
export function useQuery<T>(fetcher: () => Promise<T>, deps: readonly unknown[]): QueryResult<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [status, setStatus] = useState<QueryResult<T>['status']>('loading');
  const [error, setError] = useState<ApiError | undefined>(undefined);
  const [isRefreshing, setRefreshing] = useState(false);
  const [nonce, setNonce] = useState(0);
  const networkMode = useAppStore((s) => s.networkMode);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const hasData = useRef(false);

  useEffect(() => {
    let cancelled = false;
    if (hasData.current) setRefreshing(true);
    else setStatus('loading');
    fetcherRef
      .current()
      .then((result) => {
        if (cancelled) return;
        hasData.current = true;
        setData(result);
        setError(undefined);
        setStatus('success');
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const err = e instanceof ApiError ? e : new ApiError('server', API_ERROR_COPY.server.body);
        setError(err);
        if (!hasData.current) setStatus('error');
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, networkMode]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { data, status, isLoading: status === 'loading', isRefreshing, error, refetch };
}

/** Countdown to an ISO time, ticking each second. */
export function useCountdown(endsAt: string | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  const ms = Math.max(0, (endsAt ? new Date(endsAt).getTime() : now) - now);
  const total = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    done: total === 0,
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    label: `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`,
  };
}

/** Debounces a fast-changing value (search input). */
export function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
