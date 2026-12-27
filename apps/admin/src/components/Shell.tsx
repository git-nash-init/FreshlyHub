'use client';

import { useAdminStaff, useAdminStore, useAppStore } from '@freshlyhub/core';
import { Avatar, IconButton, Logo, Skeleton, cn, useHydrated } from '@freshlyhub/ui-web';
import * as Icons from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { NAV } from './nav';

type IconComponent = React.ComponentType<{ className?: string; weight?: 'regular' | 'fill' | 'bold' }>;
const icon = (name: string): IconComponent => (Icons as unknown as Record<string, IconComponent>)[name] ?? Icons.Circle;

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/riders') return pathname === '/riders' || (/^\/riders\/[^/]+$/.test(pathname) && pathname !== '/riders/live');
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The four sections staff open most, one thumb-reach away on a phone. Everything else is under More. */
const TABS = [
  { href: '/', label: 'Home', icon: 'ChartBar' },
  { href: '/orders', label: 'Orders', icon: 'Receipt' },
  { href: '/products', label: 'Products', icon: 'Package' },
  { href: '/riders', label: 'Partners', icon: 'Moped' },
];

function Sidebar({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin sections" className="flex h-full flex-col overflow-y-auto overscroll-contain px-3 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
      <div className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between bg-canvas px-2">
        <Link href="/" onClick={onNavigate}>
          <Logo size={26} suffix="Admin" />
        </Link>
        {onClose ? (
          <IconButton label="Close menu" onClick={onClose}>
            <Icons.X className="size-5" />
          </IconButton>
        ) : null}
      </div>
      {NAV.map((group) => (
        <div key={group.label} className="mt-4 first:mt-0">
          <p className="px-2 pb-1 text-caption-sm text-muted">{group.label}</p>
          <ul>
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              const ItemIcon = icon(item.icon);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn('flex h-11 items-center gap-3 rounded-sm px-2 text-body-md transition-colors lg:h-9 lg:gap-2.5 lg:text-body-sm', active ? 'bg-surface-strong font-semibold text-ink' : 'text-body hover:bg-surface-soft hover:text-ink')}
                  >
                    <ItemIcon className="size-5 shrink-0 lg:size-[18px]" weight={active ? 'fill' : 'regular'} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Phone and tablet navigation: four main sections and the full menu, fixed at the foot of the screen. */
function TabBar({ menuOpen, onMenu }: { menuOpen: boolean; onMenu: () => void }) {
  const pathname = usePathname();
  const inTab = TABS.some((tab) => isActive(pathname, tab.href));
  const item = 'flex h-16 flex-col items-center justify-center gap-1 text-caption-sm transition-colors';
  return (
    <nav aria-label="Main sections" className="fh-tabbar fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-canvas pb-[env(safe-area-inset-bottom,0px)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map((tab) => {
          const active = !menuOpen && isActive(pathname, tab.href);
          const TabIcon = icon(tab.icon);
          return (
            <li key={tab.href}>
              <Link href={tab.href} aria-current={active ? 'page' : undefined} className={cn(item, active ? 'font-semibold text-primary' : 'text-muted')}>
                <TabIcon className="size-6" weight={active ? 'fill' : 'regular'} />
                {tab.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={onMenu} className={cn(item, 'w-full', menuOpen || !inTab ? 'font-semibold text-primary' : 'text-muted')}>
            <Icons.List className="size-6" weight={menuOpen || !inTab ? 'bold' : 'regular'} />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** Signed-in frame for every admin page: sidebar on wide screens, tab bar and menu on phones, and the sign-in gate. */
export function Shell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const staff = useAdminStaff();
  const signOut = useAdminStore((s) => s.signOut);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !staff) router.replace('/login');
  }, [hydrated, staff, router]);

  // While the menu covers the page, the page behind it stays still and Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  if (!hydrated || !staff) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-busy="true" aria-label="Loading the console">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }

  const dark = theme === 'dark';
  const leave = () => {
    signOut();
    router.replace('/login');
  };
  return (
    <div className="flex min-h-dvh bg-surface-soft">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-hairline bg-canvas lg:block">
        <Sidebar />
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/45" onClick={() => setMenuOpen(false)} />
          <aside className="fh-drawer-left absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col bg-canvas pt-[env(safe-area-inset-top,0px)] shadow-float">
            <div className="min-h-0 flex-1">
              <Sidebar onNavigate={() => setMenuOpen(false)} onClose={() => setMenuOpen(false)} />
            </div>
          </aside>
        </div>
      ) : null}

      {/* overflow-x-clip: whatever a page holds, the screen itself never scrolls sideways. */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] items-center gap-2 border-b border-hairline bg-canvas pl-4 pr-2 pt-[env(safe-area-inset-top,0px)] lg:h-16 lg:gap-3 lg:px-8">
          <Link href="/" className="flex h-10 items-center lg:hidden">
            <Logo size={24} suffix="Admin" />
          </Link>
          <div className="flex-1" />
          <IconButton label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? <Icons.Sun className="size-5" /> : <Icons.Moon className="size-5" />}
          </IconButton>
          <div className="flex items-center gap-1.5 border-l border-hairline pl-2 lg:gap-2.5 lg:pl-3">
            <Avatar name={staff.name} size={32} />
            <div className="hidden leading-tight sm:block">
              <p className="text-title-sm text-ink">{staff.name}</p>
              <p className="text-caption-sm capitalize text-muted">{staff.role.replace(/_/g, ' ')}</p>
            </div>
            <IconButton label="Sign out" onClick={leave}>
              <Icons.SignOut className="size-5" />
            </IconButton>
          </div>
        </header>
        <main id="main" className="mx-auto w-full min-w-0 max-w-[1400px] flex-1 px-4 pb-[calc(var(--fh-tabbar)+1.5rem)] pt-5 lg:px-8 lg:pb-8 lg:pt-8">
          {children}
        </main>
      </div>

      <TabBar menuOpen={menuOpen} onMenu={() => setMenuOpen((open) => !open)} />
    </div>
  );
}
