'use client';

import { configureStorage, hydrateStores, useAppStore, webStorage } from '@freshlyhub/core';
import { useEffect, type ReactNode } from 'react';

let started = false;

/**
 * Loads saved state (cart, session, settings) from the browser after the first paint, so the
 * server-rendered HTML and the first client render match. Mount once, near the root.
 */
export function StoreHydration({ children }: { children: ReactNode }) {
  const theme = useAppStore((s) => s.theme);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    if (started) return;
    started = true;
    configureStorage(webStorage);
    void hydrateStores();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => root.setAttribute('data-theme', theme === 'system' ? (media.matches ? 'dark' : 'light') : theme);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme, hydrated]);

  return <>{children}</>;
}

/** True once saved state has loaded. Use it to avoid flashing "empty cart" before the real one appears. */
export const useHydrated = () => useAppStore((s) => s.hydrated);
