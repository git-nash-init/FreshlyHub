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

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin sections" className="flex h-full flex-col overflow-y-auto px-3 pb-6">
      <Link href="/" className="flex h-16 shrink-0 items-center px-2" onClick={onNavigate}>
        <Logo size={26} suffix="Admin" />
      </Link>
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
                    className={cn('flex h-9 items-center gap-2.5 rounded-sm px-2 text-body-sm transition-colors', active ? 'bg-surface-strong font-semibold text-ink' : 'text-body hover:bg-surface-soft hover:text-ink')}
                  >
                    <ItemIcon className="size-[18px] shrink-0" weight={active ? 'fill' : 'regular'} />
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

/** Signed-in frame for every admin page: sidebar, top bar, and the sign-in gate. */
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


  if (!hydrated || !staff) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-busy="true" aria-label="Loading the console">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }

  const dark = theme === 'dark';
  return (
    <div className="flex min-h-dvh bg-surface-soft">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-hairline bg-canvas lg:block">
        <Sidebar />
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/45" onClick={() => setMenuOpen(false)} />
          <aside className="fh-drawer-left absolute inset-y-0 left-0 w-64 bg-canvas shadow-float">
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-hairline bg-canvas px-4 lg:px-8">
          <IconButton label="Open menu" className="lg:hidden" onClick={() => setMenuOpen(true)}>
            <Icons.List className="size-5" />
          </IconButton>
          <div className="flex-1" />
          <IconButton label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? <Icons.Sun className="size-5" /> : <Icons.Moon className="size-5" />}
          </IconButton>
          <div className="flex items-center gap-2.5 border-l border-hairline pl-3">
            <Avatar name={staff.name} size={32} />
            <div className="hidden leading-tight sm:block">
              <p className="text-title-sm text-ink">{staff.name}</p>
              <p className="text-caption-sm capitalize text-muted">{staff.role.replace(/_/g, ' ')}</p>
            </div>
            <IconButton
              label="Sign out"
              onClick={() => {
                signOut();
                router.replace('/login');
              }}
            >
              <Icons.SignOut className="size-5" />
            </IconButton>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
