'use client';

import { Button } from '@freshlyhub/ui-web';
import { CheckCircle } from '@phosphor-icons/react';
import { useEffect, useRef, type ReactNode } from 'react';

/** Shown in place of a form once it has been sent. Takes focus so screen readers announce it. */
export function FormSuccess({ title, children, onReset, resetLabel }: { title: string; children: ReactNode; onReset?: () => void; resetLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className="rounded-lg bg-primary-tint p-6 outline-none sm:p-8">
      <CheckCircle weight="fill" className="size-8 text-primary" aria-hidden="true" />
      <h3 className="mt-3 text-display-lg text-ink">{title}</h3>
      <div className="mt-2 max-w-[52ch] space-y-2 text-body-md text-body">{children}</div>
      <p className="mt-4 text-caption-sm text-muted">This is a demo build, so nothing has been sent or stored.</p>
      {onReset ? (
        <Button variant="secondary" className="mt-5" onClick={onReset}>
          {resetLabel ?? 'Fill in the form again'}
        </Button>
      ) : null}
    </div>
  );
}

/** One line above the submit button when the form has problems. */
export function FormErrorSummary({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <p role="alert" className="rounded-sm bg-error-tint px-3.5 py-2.5 text-caption text-error">
      {count === 1 ? 'One field needs your attention. It is marked above.' : `${count} fields need your attention. They are marked above.`}
    </p>
  );
}
