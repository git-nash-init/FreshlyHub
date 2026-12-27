'use client';

import { usePathname } from 'next/navigation';
import { cloneElement, type ReactElement } from 'react';
import { EXPORT_ID } from '@/lib/export';

/** Hands the child the real record id: the one from the server, or the one in the address for the exported copy. */
export function WithRouteId({ id, children }: { id: string; children: ReactElement<{ id: string }> }) {
  const pathname = usePathname();
  if (id !== EXPORT_ID) return children;
  const real = decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? id);
  return cloneElement(children, { id: real, key: real });
}
