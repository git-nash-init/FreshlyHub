'use client';

import { ConfirmDialog } from '@freshlyhub/ui-web';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

/**
 * Warns before the user leaves a form with unsaved changes.
 *
 * Links anywhere on the page (including the sidebar) are caught before the router sees them and
 * a confirmation is shown instead. Closing or reloading the tab triggers the browser's own prompt.
 * The browser Back button cannot be intercepted this way and is not guarded.
 *
 * Render the returned `dialog` once in the page.
 */
export function useUnsavedGuard(dirty: boolean, what = 'this page'): { dialog: ReactNode } {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(target instanceof HTMLAnchorElement) || target.target === '_blank' || target.hasAttribute('download')) return;
      const url = new URL(target.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      setPending(`${url.pathname}${url.search}${url.hash}`);
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);

  const dialog = (
    <ConfirmDialog
      open={pending !== null}
      onClose={() => setPending(null)}
      onConfirm={() => {
        const href = pending;
        setPending(null);
        if (href) router.push(href);
      }}
      title="Leave without saving?"
      body={`Your changes to ${what} have not been saved. If you leave now they are lost.`}
      confirmLabel="Leave page"
      cancelLabel="Keep editing"
      destructive
    />
  );

  return { dialog };
}
