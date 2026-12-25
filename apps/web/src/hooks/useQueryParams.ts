'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export type QueryPatch = Record<string, string | undefined>;

/** Builds the current path with some query parameters changed. An empty or undefined value removes the key. */
export function hrefWith(pathname: string, current: { toString(): string }, patch: QueryPatch): string {
  const next = new URLSearchParams(current.toString());
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === '') next.delete(key);
    else next.set(key, value);
  }
  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

/**
 * Filters and sort live in the URL, so a listing can be shared and Back undoes the last change.
 * Components that call this must sit inside a Suspense boundary.
 */
export function useQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const set = useCallback(
    (patch: QueryPatch) => {
      router.push(hrefWith(pathname, params, patch), { scroll: false });
    },
    [router, pathname, params],
  );

  return { params, pathname, set };
}
