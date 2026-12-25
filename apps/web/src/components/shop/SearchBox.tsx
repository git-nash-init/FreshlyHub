'use client';

import {
  CATEGORIES, PRODUCTS, TRENDING_SEARCHES, formatPrice, queryProducts, suggestTerms, useDebounced, useSearchStore, type Product,
} from '@freshlyhub/core';
import { AddButton, Photo, cn, useHydrated } from '@freshlyhub/ui-web';
import { ClockCounterClockwise, MagnifyingGlass, SquaresFour, TrendUp, X } from '@phosphor-icons/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useDismiss } from '@/hooks/useDismiss';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useProductOptions } from './ShopProvider';

type Suggestion =
  | { kind: 'term'; key: string; label: string; href: string; source: 'typed' | 'recent' | 'trending' | 'match' | 'spelling' }
  | { kind: 'category'; key: string; label: string; detail?: string; href: string }
  | { kind: 'product'; key: string; product: Product; href: string };

const searchHref = (term: string) => `/search?q=${encodeURIComponent(term)}`;

function buildSuggestions(text: string, recent: string[]): { options: Suggestion[]; noMatch: boolean } {
  const q = text.trim().toLowerCase();
  if (!q) {
    const fromRecent = recent.slice(0, 4).map<Suggestion>((t) => ({ kind: 'term', key: `recent-${t}`, label: t, href: searchHref(t), source: 'recent' }));
    const trending = TRENDING_SEARCHES.filter((t) => !recent.slice(0, 4).includes(t))
      .slice(0, 6)
      .map<Suggestion>((t) => ({ kind: 'term', key: `trend-${t}`, label: t, href: searchHref(t), source: 'trending' }));
    return { options: [...fromRecent, ...trending], noMatch: false };
  }

  const products = queryProducts({ text: q }).slice(0, 4);

  const terms = new Map<string, Suggestion>();
  const addTerm = (label: string, source: 'typed' | 'match' | 'spelling') => {
    const t = label.toLowerCase();
    if (!terms.has(t)) terms.set(t, { kind: 'term', key: `term-${t}`, label: t, href: searchHref(t), source });
  };
  addTerm(q, 'typed');
  TRENDING_SEARCHES.filter((t) => t.includes(q)).forEach((t) => addTerm(t, 'match'));
  PRODUCTS.filter((p) => p.name.toLowerCase().startsWith(q))
    .slice(0, 3)
    .forEach((p) => addTerm(p.name.split(/[,(]/)[0]!.trim(), 'match'));
  if (products.length === 0) suggestTerms(q, 3).forEach((t) => addTerm(t, 'spelling'));

  const categories: Suggestion[] = [];
  for (const c of CATEGORIES) {
    if (c.name.toLowerCase().includes(q)) categories.push({ kind: 'category', key: `cat-${c.id}`, label: c.name, href: `/category/${c.id}` });
    for (const s of c.subcategories) {
      if (s.name.toLowerCase().includes(q)) categories.push({ kind: 'category', key: `sub-${c.id}-${s.id}`, label: s.name, detail: `in ${c.name}`, href: `/category/${c.id}?sub=${s.id}` });
    }
  }

  return {
    options: [
      ...[...terms.values()].slice(0, 4),
      ...categories.slice(0, 3),
      ...products.map<Suggestion>((product) => ({ kind: 'product', key: `product-${product.id}`, product, href: `/product/${product.id}` })),
    ],
    noMatch: products.length === 0 && categories.length === 0,
  };
}

function groupOf(option: Suggestion): string {
  if (option.kind === 'category') return 'Categories';
  if (option.kind === 'product') return 'Products';
  return option.source === 'recent' ? 'Recent searches' : option.source === 'trending' ? 'Trending in Guwahati' : 'Suggestions';
}

/** Cycles through things people search for. Stays on the first one when the visitor prefers less motion. */
function useCyclingHint(): string {
  const calm = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (calm) return;
    const timer = setInterval(() => setIndex((n) => (n + 1) % TRENDING_SEARCHES.length), 2800);
    return () => clearInterval(timer);
  }, [calm]);
  return `Search for "${TRENDING_SEARCHES[index]}"`;
}

/** Static stand-in while the real field loads (it reads the URL, so it sits behind Suspense). */
export function SearchBoxFallback() {
  return (
    <div className="flex h-12 items-center gap-3 rounded-full border border-hairline bg-surface-soft px-4 text-body-md text-muted" aria-hidden="true">
      <MagnifyingGlass className="size-5 text-ink" weight="bold" />
      Search for groceries
    </div>
  );
}

/** The header search field: cycling hints, live suggestions and full keyboard control. */
export function SearchBox({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const hydrated = useHydrated();
  const urlQuery = pathname === '/search' ? (params.get('q') ?? '') : '';
  const recent = useSearchStore((s) => s.recent);
  const addRecent = useSearchStore((s) => s.addRecent);
  const { onOptions, onNotify } = useProductOptions();
  const hint = useCyclingHint();

  const [text, setText] = useState(urlQuery);
  const [seenQuery, setSeenQuery] = useState(urlQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Follow the URL: landing on a results page (or leaving it) updates what the field shows.
  if (seenQuery !== urlQuery) {
    setSeenQuery(urlQuery);
    setText(urlQuery);
  }

  const debounced = useDebounced(text, 140);
  const { options, noMatch } = useMemo(() => buildSuggestions(debounced, hydrated ? recent : []), [debounced, hydrated, recent]);
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;

  const close = useCallback(() => {
    setOpen(false);
    setActive(-1);
  }, []);
  useDismiss(open, close, wrap);

  const submit = (term: string) => {
    const q = term.trim();
    if (!q) return;
    addRecent(q);
    close();
    router.push(searchHref(q));
  };

  const go = (option: Suggestion) => {
    if (option.kind === 'term') {
      setText(option.label);
      addRecent(option.label);
    }
    close();
    if (option.kind !== 'term') input.current?.blur();
    router.push(option.href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (options.length === 0) return;
      setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % options.length : i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      const option = open && active >= 0 ? options[active] : undefined;
      if (option) {
        e.preventDefault();
        go(option);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        close();
      } else if (text) {
        setText('');
      }
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(text);
  };

  const typed = debounced.trim();
  const groups = options.map(groupOf);

  return (
    <div
      ref={wrap}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <form role="search" onSubmit={onSubmit} className="flex h-12 items-center gap-2.5 rounded-full border border-hairline bg-surface-soft pl-4 pr-1.5 transition-colors focus-within:border-ink focus-within:bg-canvas">
        <MagnifyingGlass className="size-5 shrink-0 text-ink" weight="bold" aria-hidden="true" />
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          aria-label="Search for groceries"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={60}
          placeholder={hint}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-body-md text-ink outline-none placeholder:text-muted"
        />
        {text ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText('');
              setActive(-1);
              input.current?.focus();
            }}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-strong hover:text-ink"
          >
            <X className="size-4" weight="bold" />
          </button>
        ) : null}
      </form>

      {open ? (
        <div id={listId} role="listbox" aria-label="Search suggestions" className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70dvh,560px)] overflow-y-auto rounded-md border border-hairline bg-canvas p-2 shadow-float">
          {typed && noMatch ? (
            <p role="presentation" className="px-3 py-2.5 text-body-sm text-muted">
              Nothing matches &ldquo;{typed}&rdquo; yet. Press Enter to search anyway{options.some((o) => o.kind === 'term' && o.source === 'spelling') ? ', or try one of these.' : '.'}
            </p>
          ) : null}
          {options.map((option, i) => {
            const heading = i === 0 || groups[i] !== groups[i - 1] ? groups[i] : null;
            const selected = i === active;
            const optionProps = {
              id: optionId(i),
              role: 'option' as const,
              'aria-selected': selected,
              onMouseEnter: () => setActive(i),
              onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
              onClick: () => go(option),
            };
            return (
              <div key={option.key} role="presentation">
                {heading ? (
                  <p role="presentation" className="px-3 pb-1 pt-2.5 text-caption-sm font-semibold text-muted">
                    {heading}
                  </p>
                ) : null}
                {option.kind === 'product' ? (
                  <div role="presentation" className={cn('flex items-center gap-2 rounded-sm pr-2', selected && 'bg-surface-soft')}>
                    <div {...optionProps} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-2">
                      <Photo imageKey={option.product.image} alt="" categoryId={option.product.categoryId} className="size-11 shrink-0 rounded-sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-title-sm text-ink">{option.product.name}</span>
                        <span className="tabular block text-caption-sm text-muted">
                          {option.product.variants[0]?.label}, {formatPrice(option.product.variants[0]?.price ?? 0)}
                        </span>
                      </span>
                    </div>
                    <div onMouseDown={(e) => e.preventDefault()}>
                      <AddButton product={option.product} size="sm" onOptions={onOptions} onNotify={onNotify} />
                    </div>
                  </div>
                ) : (
                  <div {...optionProps} className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 py-2', selected && 'bg-surface-soft')}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-strong text-body">
                      {option.kind === 'category' ? (
                        <SquaresFour className="size-4" aria-hidden="true" />
                      ) : option.source === 'recent' ? (
                        <ClockCounterClockwise className="size-4" aria-hidden="true" />
                      ) : option.source === 'trending' ? (
                        <TrendUp className="size-4" aria-hidden="true" />
                      ) : (
                        <MagnifyingGlass className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-body-sm text-ink">
                      {option.kind === 'term' && option.source === 'typed' ? <>Search for &ldquo;{option.label}&rdquo;</> : option.label}
                      {option.kind === 'category' && option.detail ? <span className="text-muted"> {option.detail}</span> : null}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
