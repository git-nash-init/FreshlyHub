'use client';

import { useAppStore } from '@freshlyhub/core';
import { Moon, Sun } from '@phosphor-icons/react';
import { useSyncExternalStore } from 'react';
import { IconButton, type IconButtonProps } from './primitives';

/**
 * Runs before the first paint and sets the saved theme, or the device's when none is saved,
 * so the page never flashes light before turning dark. Put it in the root layout's <head>:
 * `<script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />`.
 * It reads what the app store saves under "fh-app"; StoreHydration keeps the attribute current afterwards.
 */
export const THEME_SCRIPT =
  "(function(){try{var s=JSON.parse(localStorage.getItem('fh-app')||'{}'),t=s.state&&s.state.theme;" +
  "if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';" +
  "document.documentElement.setAttribute('data-theme',t)}catch(e){}})()";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

/** True while the page is showing the dark theme, however it was chosen (saved setting or the device's). */
export function useIsDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute('data-theme') === 'dark',
    () => false,
  );
}

/** One-tap switch between the light and dark theme. The choice is saved on this device. */
export function ThemeToggle({ variant = 'plain', size, className }: Pick<IconButtonProps, 'variant' | 'size' | 'className'>) {
  const dark = useIsDark();
  const setTheme = useAppStore((s) => s.setTheme);
  return (
    <IconButton label={dark ? 'Switch to light theme' : 'Switch to dark theme'} variant={variant} size={size} className={className} onClick={() => setTheme(dark ? 'light' : 'dark')}>
      {dark ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
    </IconButton>
  );
}
