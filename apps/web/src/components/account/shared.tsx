'use client';

import { API_ERROR_COPY, useAppStore } from '@freshlyhub/core';
import { Button, ButtonLink, Skeleton, cn, useHydrated } from '@freshlyhub/ui-web';
import { CaretLeft, MagnifyingGlass, WarningCircle } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';

/** Extends a 36px control's hit area to 44px without changing how it looks. */
export const HIT_AREA = "relative after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']";

/** Page gutters and the 1280px content limit from DESIGN.md. The shop layout supplies the header and <main>. */
export function PageContainer({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cn('mx-auto w-full px-4 py-6 sm:px-6 md:py-8 lg:px-10', narrow ? 'max-w-3xl' : 'max-w-[1280px]', className)}>{children}</div>;
}

export function BackLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link href={href} className={cn('-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 rounded-sm pr-2 text-title-sm text-body hover:text-ink', className)}>
      <CaretLeft weight="bold" className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}

export function PageHeader({ title, description, actions, className }: { title: string; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={cn('mb-6 flex flex-wrap items-start justify-between gap-x-4 gap-y-3', className)}>
      <div className="min-w-0">
        <h1 className="text-display-lg text-ink md:text-display-xl">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-body-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function SectionTitle({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <h2 id={id} className={cn('text-display-sm text-ink', className)}>
      {children}
    </h2>
  );
}

/** A failed load: names the cause and offers one way forward. */
export function ErrorState({ title, body, onRetry, children }: { title: string; body: string; onRetry?: () => void; children?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex size-[72px] items-center justify-center rounded-full bg-error-tint text-error">
        <WarningCircle className="size-8" aria-hidden="true" />
      </div>
      <h2 className="text-display-sm text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-body-sm text-muted">{body}</p>
      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
      {children}
    </div>
  );
}

/** For ids that match nothing: an order, ticket or conversation that does not exist on this account. */
export function NotFoundState({ title, body, href, action }: { title: string; body: string; href: string; action: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex size-[72px] items-center justify-center rounded-full bg-surface-soft text-body">
        <MagnifyingGlass className="size-8" aria-hidden="true" />
      </div>
      <h1 className="text-display-sm text-ink">{title}</h1>
      <p className="mt-1.5 max-w-sm text-body-sm text-muted">{body}</p>
      <ButtonLink href={href} className="mt-5">
        {action}
      </ButtonLink>
    </div>
  );
}

export type ViewStatus = 'loading' | 'ready' | 'error';

/**
 * Account data lives in the browser, so it is ready as soon as saved state has loaded. The network mode
 * from Settings > Demo tools is honoured here so each view's loading and error states can be previewed.
 */
export function useViewStatus(): { status: ViewStatus; retry: () => void } {
  const hydrated = useHydrated();
  const mode = useAppStore((s) => s.networkMode);
  const [attempt, setAttempt] = useState(0);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const key = `${mode}:${attempt}`;

  useEffect(() => {
    if (!hydrated || mode === 'online' || mode === 'offline') return;
    const timer = window.setTimeout(() => setSettledKey(key), mode === 'slow' ? 1800 : 700);
    return () => window.clearTimeout(timer);
  }, [hydrated, mode, key]);

  const retry = () => setAttempt((n) => n + 1);
  if (!hydrated) return { status: 'loading', retry };
  if (mode === 'online' || mode === 'offline') return { status: 'ready', retry };
  if (settledKey !== key) return { status: 'loading', retry };
  return { status: mode === 'slow' ? 'ready' : 'error', retry };
}

/** Wraps a view's content with its loading skeleton and error state. */
export function DataGate({ skeleton, children }: { skeleton: ReactNode; children: ReactNode }) {
  const { status, retry } = useViewStatus();
  const mode = useAppStore((s) => s.networkMode);
  if (status === 'loading') {
    return (
      <div aria-busy="true">
        <span className="sr-only" role="status">
          Loading
        </span>
        {skeleton}
      </div>
    );
  }
  if (status === 'error') {
    return (
      <ErrorState title={API_ERROR_COPY.server.title} body="Something went wrong on our side. Nothing on your account has changed. Try again in a moment." onRetry={retry}>
        {mode === 'error' ? (
          <p className="mt-4 max-w-sm text-caption-sm text-muted">
            Demo tools are set to &quot;Server error&quot;, so this will keep failing.{' '}
            <Link href="/account/settings" className="font-semibold text-ink underline underline-offset-2">
              Change it in Settings
            </Link>
          </p>
        ) : null}
      </ErrorState>
    );
  }
  // Offline: the shop shell already shows the offline banner, and everything here is saved on the device.
  return <>{children}</>;
}

// ---------- Skeletons ----------

export function HeaderSkeleton() {
  return (
    <div className="mb-6">
      <Skeleton className="h-8 w-52" />
      <Skeleton className="mt-2 h-4 w-72 max-w-full" />
    </div>
  );
}

export function ListSkeleton({ rows = 4, rowClassName = 'h-20' }: { rows?: number; rowClassName?: string }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={cn('w-full rounded-md', rowClassName)} />
      ))}
    </div>
  );
}

export function PageSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Loading
      </span>
      <HeaderSkeleton />
      <ListSkeleton rows={rows} />
    </div>
  );
}

/** The current time, refreshed on an interval. Only read it in views that render after hydration. */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** Accessible on/off switch. Colour is backed by the knob position and aria-checked. */
export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (next: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-3">
      <span className="min-w-0">
        <span className="block text-title-sm text-ink">{label}</span>
        {description ? <span className="mt-0.5 block text-caption-sm text-muted">{description}</span> : null}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span aria-hidden="true" className="h-7 w-12 rounded-full bg-border-strong transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink" />
        <span aria-hidden="true" className="absolute left-0.5 top-0.5 size-6 rounded-full bg-canvas shadow-float transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

/** A labelled group of radio rows with one shared error line. */
export function RadioGroup({ legend, error, children, className, hideLegend, columns }: { legend: string; error?: string; children: ReactNode; className?: string; hideLegend?: boolean; /** Lay the options out three across from the sm breakpoint. */ columns?: boolean }) {
  return (
    <fieldset className={className} aria-invalid={!!error || undefined}>
      <legend className={cn('mb-2 text-title-sm text-ink', hideLegend && 'sr-only')}>{legend}</legend>
      <div className={columns ? 'grid gap-2 sm:grid-cols-3' : 'flex flex-col gap-2'}>{children}</div>
      {error ? (
        <p className="mt-2 text-caption-sm text-error" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** Standard body of an /account page: the title is always present, the content waits behind the data gate. */
export function AccountPage({ title, description, actions, rows = 4, rowClassName, children }: { title: string; description?: ReactNode; actions?: ReactNode; rows?: number; rowClassName?: string; children: ReactNode }) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />
      <DataGate skeleton={<ListSkeleton rows={rows} rowClassName={rowClassName} />}>{children}</DataGate>
    </>
  );
}
