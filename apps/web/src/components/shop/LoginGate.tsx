'use client';

import { useAuthStore } from '@freshlyhub/core';
import { ButtonLink, EmptyState, Skeleton, useHydrated } from '@freshlyhub/ui-web';
import { UserCircle } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { loginHref } from './ShopHeader';

export interface LoginGateProps {
  children: ReactNode;
  /** What the visitor is signing in for, e.g. "Sign in to see your orders". */
  title?: string;
  body?: string;
  /** Shown while the saved session is loading. Defaults to a few grey bars. */
  fallback?: ReactNode;
}

/**
 * Shows its children to signed-in visitors. Everyone else gets a sign-in prompt that returns to this page afterwards.
 * While the saved session is still loading it shows a neutral placeholder, so nobody sees the prompt by mistake.
 */
export function LoginGate({ children, title = 'Sign in to continue', body = 'Sign in with your mobile number to see this page. It takes under a minute.', fallback }: LoginGateProps) {
  const hydrated = useHydrated();
  const signedIn = useAuthStore((s) => !!s.user);
  const pathname = usePathname();

  if (!hydrated) {
    return (
      fallback ?? (
        <div className="flex flex-col gap-4 py-6" aria-busy="true" aria-label="Loading">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-28 w-full rounded-md" />
          <Skeleton className="h-28 w-full rounded-md" />
        </div>
      )
    );
  }

  if (!signedIn) {
    return (
      <EmptyState
        icon={<UserCircle aria-hidden="true" />}
        title={title}
        body={body}
        action={
          <>
            <ButtonLink href={loginHref(pathname)}>Sign in</ButtonLink>
            <ButtonLink href="/shop" variant="ghost">
              Keep shopping
            </ButtonLink>
          </>
        }
      />
    );
  }

  return <>{children}</>;
}
