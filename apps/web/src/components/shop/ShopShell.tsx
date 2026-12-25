'use client';

import { useAppStore } from '@freshlyhub/core';
import { WifiSlash } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useOrderSimulation } from '@/hooks/useOrderSimulation';
import { MobileNav } from './MobileNav';
import { ShopFooter } from './ShopFooter';
import { ShopHeader } from './ShopHeader';
import { ShopProvider } from './ShopProvider';

/** Everything around a shop page: header, category strip, footer, phone navigation and the shop-wide dialogs. */
export function ShopShell({ children }: { children: ReactNode }) {
  // Stands in for the store and the rider: freshly placed orders move on by themselves.
  useOrderSimulation();
  const offline = useAppStore((s) => s.networkMode === 'offline');

  return (
    <ShopProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2.5 focus:text-title-sm focus:text-canvas">
        Skip to content
      </a>
      {offline ? (
        <p role="status" className="flex items-center justify-center gap-2 bg-ink px-4 py-1.5 text-center text-caption text-canvas">
          <WifiSlash className="size-4 shrink-0" aria-hidden="true" />
          You are offline. Pages you have already opened stay available.
        </p>
      ) : null}
      <ShopHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <ShopFooter />
      <MobileNav />
    </ShopProvider>
  );
}
