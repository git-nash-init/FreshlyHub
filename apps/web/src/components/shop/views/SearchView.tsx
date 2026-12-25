'use client';

import { TRENDING_SEARCHES, api, suggestTerms, useQuery, useSearchStore } from '@freshlyhub/core';
import { Button, EmptyState, Skeleton, cn, useHydrated } from '@freshlyhub/ui-web';
import { ClockCounterClockwise, MagnifyingGlass, TrendUp, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect } from 'react';
import { useQueryParams } from '@/hooks/useQueryParams';
import { ProductListing } from '../ProductListing';
import { ProductRail } from '../Rail';
import { CONTAINER, PageHeading } from '../ui';

const searchHref = (term: string) => `/search?q=${encodeURIComponent(term)}`;
const termLink = 'inline-flex h-11 items-center gap-1.5 rounded-full border border-hairline px-3.5 text-caption text-ink transition-colors hover:border-ink md:h-9';

function TrendingTerms({ exclude }: { exclude?: string }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {TRENDING_SEARCHES.filter((t) => t !== exclude).map((term) => (
        <li key={term}>
          <Link href={searchHref(term)} className={termLink}>
            <TrendUp className="size-3.5 text-muted" aria-hidden="true" />
            {term}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Bestsellers({ title }: { title: string }) {
  const bestsellers = useQuery(() => api.products({ tag: 'bestseller' }), []);
  if (bestsellers.status === 'error') return null;
  return <ProductRail title={title} href="/products?tag=bestseller&title=Bestsellers" products={bestsellers.data?.slice(0, 12)} />;
}

export function SearchView() {
  const { params } = useQueryParams();
  const hydrated = useHydrated();
  const addRecent = useSearchStore((s) => s.addRecent);
  const q = (params.get('q') ?? '').trim().slice(0, 60);

  // Remember what was searched, once the saved history has loaded (so it is not overwritten).
  useEffect(() => {
    if (hydrated && q) addRecent(q);
  }, [hydrated, q, addRecent]);

  if (!q) return <SearchLanding />;

  return (
    <ProductListing
      key={q}
      title={`Results for \u201c${q}\u201d`}
      crumbs={[{ label: 'Home', href: '/shop' }, { label: 'Search' }]}
      base={{ text: q }}
      relevanceLabel="Best match"
      empty={<NoResults query={q} />}
    />
  );
}

function SearchLanding() {
  const hydrated = useHydrated();
  const recent = useSearchStore((s) => s.recent);
  const removeRecent = useSearchStore((s) => s.removeRecent);
  const clearRecent = useSearchStore((s) => s.clearRecent);

  return (
    <div className={cn(CONTAINER, 'flex flex-col gap-10 py-6 md:py-8')}>
      <PageHeading title="Search" intro="Type in the search field above, or start from one of these." className="mb-0" />

      <section aria-labelledby="search-recent">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="search-recent" className="text-display-sm text-ink">
            Recent searches
          </h2>
          {hydrated && recent.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={clearRecent}>
              Clear all
            </Button>
          ) : null}
        </div>
        {!hydrated ? (
          <div className="flex gap-2" aria-hidden="true">
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-20 rounded-full" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
        ) : recent.length === 0 ? (
          <p className="text-body-sm text-muted">Nothing yet. Your last few searches will show up here.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {recent.map((term) => (
              <li key={term} className="inline-flex items-center rounded-full border border-hairline">
                <Link href={searchHref(term)} className="inline-flex h-11 items-center gap-1.5 rounded-l-full pl-3.5 pr-1.5 text-caption text-ink hover:underline md:h-9">
                  <ClockCounterClockwise className="size-3.5 text-muted" aria-hidden="true" />
                  {term}
                </Link>
                <button type="button" aria-label={`Remove ${term} from recent searches`} onClick={() => removeRecent(term)} className="flex h-11 w-9 items-center justify-center rounded-r-full text-muted hover:text-ink md:h-9">
                  <X className="size-3.5" weight="bold" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="search-trending">
        <h2 id="search-trending" className="mb-3 text-display-sm text-ink">
          Trending in Guwahati
        </h2>
        <TrendingTerms />
      </section>

      <Bestsellers title="Bestsellers" />
    </div>
  );
}

function NoResults({ query }: { query: string }) {
  const close = suggestTerms(query, 4);
  return (
    <div className="flex flex-col gap-10">
      <EmptyState
        className="py-8"
        icon={<MagnifyingGlass aria-hidden="true" />}
        title={`Nothing matched \u201c${query}\u201d`}
        body="Check the spelling, try a shorter word, or search by what the item is, such as rice or fish."
      />
      {close.length > 0 ? (
        <section aria-labelledby="search-close">
          <h2 id="search-close" className="mb-3 text-display-sm text-ink">
            Did you mean
          </h2>
          <ul className="flex flex-wrap gap-2">
            {close.map((term) => (
              <li key={term}>
                <Link href={searchHref(term)} className={termLink}>
                  {term}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section aria-labelledby="search-trending-empty">
        <h2 id="search-trending-empty" className="mb-3 text-display-sm text-ink">
          Trending in Guwahati
        </h2>
        <TrendingTerms exclude={query.toLowerCase()} />
      </section>
      <Bestsellers title="Bestsellers you might like" />
    </div>
  );
}
