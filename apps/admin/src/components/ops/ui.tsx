'use client';

import { Avatar, ButtonLink, EmptyState, cn } from '@freshlyhub/ui-web';
import { MagnifyingGlass } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { PageHeader } from '@/components/kit';

/** A row of mutually exclusive choices, e.g. the date range. */
export function SegmentedControl<T extends string>({ label, value, onChange, options, className }: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[]; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex rounded-sm border border-hairline bg-canvas p-0.5', className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button key={option.value} type="button" aria-pressed={active} onClick={() => onChange(option.value)} className={cn('h-8 rounded-[6px] px-3 text-caption pointer-coarse:h-10 pointer-coarse:px-3.5 transition-colors', active ? 'bg-ink font-semibold text-canvas' : 'text-body hover:bg-surface-soft hover:text-ink')}>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Label above value. Group several inside <Facts>. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-caption-sm text-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-body-sm text-ink">{children}</dd>
    </div>
  );
}

export function Facts({ children, columns = 2, className }: { children: ReactNode; columns?: 1 | 2 | 3; className?: string }) {
  return <dl className={cn('grid gap-x-6 gap-y-4', columns === 3 ? 'sm:grid-cols-3' : columns === 2 ? 'sm:grid-cols-2' : '', className)}>{children}</dl>;
}

/** Avatar with a name and one line beneath it, used in table cells and side panels. */
export function Person({ name, sub, color, size = 32, href }: { name: string; sub?: ReactNode; color?: string; size?: number; href?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={name} color={color} size={size} />
      <span className="min-w-0">
        {href ? (
          <Link href={href} className="block truncate text-title-sm text-ink underline-offset-2 hover:underline">
            {name}
          </Link>
        ) : (
          <span className="block truncate text-title-sm text-ink">{name}</span>
        )}
        {sub ? <span className="block truncate text-caption-sm font-normal text-muted">{sub}</span> : null}
      </span>
    </span>
  );
}

/** Shown when a detail page is opened for a record that does not exist. */
export function RecordNotFound({ title, body, backHref, backLabel }: { title: string; body: string; backHref: string; backLabel: string }) {
  return (
    <>
      <PageHeader title={title} back={{ href: backHref, label: backLabel }} />
      <div className="rounded-md border border-hairline bg-canvas">
        <EmptyState
          icon={<MagnifyingGlass />}
          title="Nothing found at this address"
          body={body}
          action={
            <ButtonLink href={backHref} variant="secondary" size="md">
              {backLabel}
            </ButtonLink>
          }
        />
      </div>
    </>
  );
}

export interface SimpleColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: 'left' | 'right';
  hideBelow?: 'sm' | 'md' | 'lg';
}

/** Short, unpaginated table for panels that show a handful of rows. On phones each row is a card. */
export function SimpleTable<T>({ rows, columns, rowKey, label, empty, minWidth = 480 }: { rows: T[]; columns: SimpleColumn<T>[]; rowKey: (row: T) => string; label: string; empty: ReactNode; minWidth?: number }) {
  if (rows.length === 0) return <div className="px-5 py-10 text-center text-body-sm text-muted">{empty}</div>;
  const hide = (c: SimpleColumn<T>) => (c.hideBelow === 'sm' ? 'hidden sm:table-cell' : c.hideBelow === 'md' ? 'hidden md:table-cell' : c.hideBelow === 'lg' ? 'hidden lg:table-cell' : '');
  return (
    <div className="overflow-x-auto">
      <table className="fh-stack w-full border-collapse text-left text-body-sm" style={{ minWidth }} aria-label={label}>
        <thead>
          <tr className="border-b border-hairline text-caption text-muted">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn('whitespace-nowrap px-5 py-2.5 font-medium', c.align === 'right' && 'text-right', hide(c))}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-hairline-soft last:border-0">
              {columns.map((c, i) => (
                <td key={c.key} data-label={c.header} data-cell={i === 0 ? 'title' : /^(actions?)?$/i.test(c.header.trim()) ? 'actions' : undefined} className={cn('px-5 py-2.5 align-middle text-body', c.align === 'right' && 'tabular text-right', hide(c))}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Text link styled for use inside tables and panels. */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn('font-semibold text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink pointer-coarse:-my-2.5 pointer-coarse:inline-block pointer-coarse:py-2.5', className)}>
      {children}
    </Link>
  );
}

/** Explains why a filtered list is short and offers the way back to the full list. */
export function ActiveFilterNote({ children, onClear }: { children: ReactNode; onClear: () => void }) {
  return (
    <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-sm bg-info-tint px-3.5 py-2.5 text-caption text-info">
      <span>{children}</span>
      <button type="button" onClick={onClear} className="font-semibold underline underline-offset-2">
        Show all
      </button>
    </div>
  );
}

/**
 * For dialogs that are mounted only while open: remembers what had focus when the dialog
 * appeared and hands focus back when it goes, so keyboard users are not dropped at the top of the page.
 */
export function useReturnFocus(): void {
  const [trigger] = useState(() => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null)));
  useEffect(
    () => () => {
      if (trigger?.isConnected) trigger.focus();
    },
    [trigger],
  );
}
