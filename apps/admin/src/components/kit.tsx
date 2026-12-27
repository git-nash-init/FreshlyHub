'use client';

import { Card, Input, cn } from '@freshlyhub/ui-web';
import { ArrowLeft, CaretDown, CaretLeft, CaretRight, CaretUp, MagnifyingGlass, SortAscending, SortDescending } from '@phosphor-icons/react';
import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';

/** Title row at the top of every admin page. */
export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back ? (
        <Link href={back.href} className="-ml-1 mb-1 inline-flex min-h-10 items-center gap-1 px-1 text-caption text-muted hover:text-ink md:mb-2 md:min-h-0">
          <ArrowLeft className="size-3.5" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-display-lg text-ink">{title}</h1>
          {description ? <p className="mt-1 max-w-2xl text-body-sm text-muted">{description}</p> : null}
        </div>
        {/* On phones the actions run the width of the screen, each one an easy target. */}
        {actions ? <div className="flex w-full flex-wrap items-center gap-2 max-sm:*:flex-1 sm:w-auto">{actions}</div> : null}
      </div>
    </div>
  );
}

/** A titled white panel. The basic building block of admin pages. */
export function Panel({ title, description, actions, children, className, flush }: { title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <Card as="section" className={cn('bg-canvas', className)}>
      {title || actions ? (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-4 md:px-5">
          <div>
            {title ? <h2 className="text-title-md text-ink">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-caption-sm font-normal text-muted">{description}</p> : null}
          </div>
          {actions}
        </header>
      ) : null}
      <div className={flush ? undefined : 'p-4 md:p-5'}>{children}</div>
    </Card>
  );
}

/** One headline number with its label and an optional change against the previous period. */
export function StatCard({ label, value, change, hint, icon }: { label: string; value: string; change?: { value: string; direction: 'up' | 'down'; good: boolean }; hint?: string; icon?: ReactNode }) {
  return (
    <Card className="bg-canvas p-4 md:p-5">
      <div className="flex items-center justify-between gap-2 text-caption text-muted">
        <span>{label}</span>
        {icon}
      </div>
      <p className="tabular mt-1.5 text-[22px] font-bold leading-tight tracking-[-0.3px] text-ink md:mt-2 md:text-[28px]">{value}</p>
      {change ? (
        <p className={cn('tabular mt-1 inline-flex items-center gap-1 text-caption-sm', change.good ? 'text-primary' : 'text-error')}>
          {change.direction === 'up' ? <CaretUp weight="fill" className="size-3" /> : <CaretDown weight="fill" className="size-3" />}
          {change.value}
          {hint ? <span className="text-muted">{hint}</span> : null}
        </p>
      ) : hint ? (
        <p className="mt-1 text-caption-sm text-muted">{hint}</p>
      ) : null}
    </Card>
  );
}

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Return a string or number to make the column sortable. */
  sortValue?: (row: T) => string | number;
  align?: 'left' | 'right';
  /** Hide on mid-width screens. On phones every column shows, as a line of the row's card. */
  hideBelow?: 'md' | 'lg';
  width?: string;
  /** Where the cell sits in the row's card on phones. By default the first column is the title and a column with no heading holds the actions. */
  mobile?: 'title' | 'full' | 'actions' | 'hidden';
}

export interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  /** Text searched by the search box. Omit to hide the search box. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  /** Filters or buttons shown beside the search box. */
  toolbar?: ReactNode;
  pageSize?: number;
  initialSort?: { key: string; direction: 'asc' | 'desc' };
  /** Makes each row a link. */
  rowHref?: (row: T) => string;
  empty?: ReactNode;
  /** Accessible name for the table. */
  label: string;
}

/** Sortable, searchable, paginated table. All admin lists use it so they behave the same way. */
export function DataTable<T>({ rows, columns, rowKey, searchText, searchPlaceholder = 'Search', toolbar, pageSize = 12, initialSort, rowHref, empty, label }: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q && searchText ? rows.filter((r) => searchText(r).toLowerCase().includes(q)) : rows;
    const column = sort ? columns.find((c) => c.key === sort.key) : undefined;
    if (column?.sortValue && sort) {
      const dir = sort.direction === 'asc' ? 1 : -1;
      list = [...list].sort((a, b) => {
        const x = column.sortValue!(a);
        const y = column.sortValue!(b);
        return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
      });
    }
    return list;
  }, [rows, columns, query, sort, searchText]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);
  const hide = (c: Column<T>) => (c.hideBelow === 'md' ? 'hidden md:table-cell' : c.hideBelow === 'lg' ? 'hidden lg:table-cell' : '');
  const titleKey = (columns.find((c) => c.mobile === 'title') ?? columns[0])?.key;
  const slot = (c: Column<T>) => c.mobile ?? (c.key === titleKey ? 'title' : /^(actions?)?$/i.test(c.header.trim()) ? 'actions' : undefined);
  const sortable = columns.filter((c) => c.sortValue);

  return (
    <div>
      {searchText || toolbar || sortable.length > 0 ? (
        <div className={cn('flex flex-col gap-3 border-b border-hairline px-4 py-3 md:flex-row md:flex-wrap md:items-center md:px-5', !searchText && !toolbar && 'md:hidden')}>
          {searchText ? (
            <div className="relative w-full md:max-w-xs">
              <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                label={searchPlaceholder}
                hideLabel
                type="search"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                inputClassName="h-11 pl-9 text-body-md md:h-10 md:text-body-sm"
              />
            </div>
          ) : null}
          {toolbar ? <div className="grid grid-cols-2 items-end gap-2 md:flex md:flex-1 md:flex-wrap md:items-center">{toolbar}</div> : null}
          {/* The column headings are hidden on phones, so sorting moves here. */}
          {sortable.length > 0 ? (
            <div className="flex items-end gap-2 md:hidden">
              <label className="flex min-w-0 flex-1 flex-col gap-1 text-caption text-muted">
                <span>Sort by</span>
                <select
                  value={sort?.key ?? ''}
                  onChange={(e) => {
                    setSort(e.target.value ? { key: e.target.value, direction: sort?.direction ?? 'asc' } : undefined);
                    setPage(0);
                  }}
                  className="h-11 w-full rounded-sm border border-border-strong bg-canvas px-2.5 text-body-md text-ink outline-none focus:border-ink"
                >
                  {sort && sortable.some((c) => c.key === sort.key) ? null : <option value="">Default order</option>}
                  {sortable.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.header}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={!sort}
                aria-label={sort?.direction === 'desc' ? 'Sorted high to low. Switch to low to high' : 'Sorted low to high. Switch to high to low'}
                onClick={() => sort && setSort({ key: sort.key, direction: sort.direction === 'asc' ? 'desc' : 'asc' })}
                className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-canvas text-ink disabled:opacity-40"
              >
                {sort?.direction === 'desc' ? <SortDescending className="size-5" /> : <SortAscending className="size-5" />}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="fh-stack w-full min-w-[560px] border-collapse text-left text-body-sm" aria-label={label}>
          <thead>
            <tr className="border-b border-hairline text-caption text-muted">
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" style={{ width: c.width }} aria-sort={active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('whitespace-nowrap px-5 py-3 font-medium', c.align === 'right' && 'text-right', hide(c))}>
                    {c.sortValue ? (
                      <button type="button" className={cn('inline-flex items-center gap-1 hover:text-ink', active && 'text-ink')} onClick={() => setSort(active && sort!.direction === 'asc' ? { key: c.key, direction: 'desc' } : { key: c.key, direction: 'asc' })}>
                        {c.header}
                        {active ? sort!.direction === 'asc' ? <CaretUp weight="fill" className="size-3" /> : <CaretDown weight="fill" className="size-3" /> : null}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const href = rowHref?.(row);
              return (
                <tr key={rowKey(row)} className={cn('border-b border-hairline-soft last:border-0', href && 'relative hover:bg-surface-soft')}>
                  {columns.map((c, i) => (
                    <td key={c.key} data-label={c.header} data-cell={slot(c)} className={cn('px-5 py-3 align-middle text-body', c.align === 'right' && 'tabular text-right', hide(c))}>
                      {href && i === 0 ? (
                        <Link href={href} className="font-semibold text-ink after:absolute after:inset-0">
                          {c.cell(row)}
                        </Link>
                      ) : (
                        c.cell(row)
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 ? <div className="px-5 py-12 text-center text-body-sm text-muted">{query ? `Nothing matches "${query}". Check the spelling or clear the search.` : (empty ?? 'Nothing here yet.')}</div> : null}
      </div>

      {filtered.length > pageSize ? (
        <div className="flex items-center justify-between gap-3 border-t border-hairline px-4 py-3 text-caption text-muted md:px-5">
          <span className="tabular">
            {current * pageSize + 1} to {Math.min(filtered.length, (current + 1) * pageSize)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)} className="flex size-10 items-center justify-center rounded-sm border border-hairline text-ink hover:border-ink disabled:opacity-40">
              <CaretLeft className="size-4" />
            </button>
            <button type="button" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="flex size-10 items-center justify-center rounded-sm border border-hairline text-ink hover:border-ink disabled:opacity-40">
              <CaretRight className="size-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Small select used in table toolbars to filter by one field. */
export function FilterSelect<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-caption text-muted md:inline-flex md:flex-row md:items-center md:gap-2">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="h-11 w-full min-w-0 rounded-sm border border-border-strong bg-canvas px-2.5 text-body-md text-ink outline-none focus:border-ink md:h-10 md:w-auto md:text-body-sm">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Two-column form block: explanation on the left, fields on the right. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-b border-hairline py-6 first:pt-0 last:border-0 last:pb-0 md:grid-cols-[240px_1fr] md:gap-8">
      <div>
        <h3 className="text-title-sm text-ink">{title}</h3>
        {description ? <p className="mt-1 text-caption-sm text-muted">{description}</p> : null}
      </div>
      <div className="grid max-w-xl gap-4">{children}</div>
    </section>
  );
}
