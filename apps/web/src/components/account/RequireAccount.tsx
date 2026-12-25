'use client';

import { useAuthStore } from '@freshlyhub/core';
import { ButtonLink, useHydrated } from '@freshlyhub/ui-web';
import { UserCircle } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { PageSkeleton } from './shared';

/**
 * Shows its children to signed-in customers only. The session is read from the browser after the first
 * paint, so a skeleton holds the space until then; signed-out and guest visitors get a sign-in prompt
 * that returns them to this page.
 */
export function RequireAccount({ children, fallback, what = 'your orders and account' }: { children: ReactNode; fallback?: ReactNode; what?: string }) {
  const hydrated = useHydrated();
  const signedIn = useAuthStore((s) => !!s.user);
  const pathname = usePathname();

  if (!hydrated) return <>{fallback ?? <PageSkeleton />}</>;
  if (!signedIn) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <div className="mb-4 flex size-[72px] items-center justify-center rounded-full bg-surface-soft text-body">
          <UserCircle className="size-8" aria-hidden="true" />
        </div>
        <h1 className="text-display-sm text-ink">Sign in to continue</h1>
        <p className="mt-1.5 max-w-sm text-body-sm text-muted">Sign in with your mobile number to see {what}. We will bring you back to this page.</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <ButtonLink href={`/login?next=${encodeURIComponent(pathname)}`}>Sign in</ButtonLink>
          <ButtonLink href="/shop" variant="ghost">
            Keep shopping
          </ButtonLink>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
