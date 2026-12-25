'use client';

import { formatPhone, useAuthStore, useChatStore, useNotificationStore } from '@freshlyhub/core';
import { Avatar, Button, ConfirmDialog, Skeleton, cn, useToast } from '@freshlyhub/ui-web';
import { Bell, CaretRight, ChatCircleText, Coins, Gear, Gift, Headset, Heart, MapPin, Package, Scales, SignOut, SquaresFour, UserCircle, Wallet, type Icon } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { RequireAccount } from './RequireAccount';
import { BackLink, PageContainer, PageSkeleton } from './shared';

export interface AccountNavItem {
  href: string;
  label: string;
  icon: Icon;
  /** Shown under the label in the mobile menu. */
  hint: string;
}

export const ACCOUNT_NAV: AccountNavItem[] = [
  { href: '/account', label: 'Overview', icon: SquaresFour, hint: 'Your account at a glance' },
  { href: '/orders', label: 'Orders', icon: Package, hint: 'Track, reorder and get invoices' },
  { href: '/account/profile', label: 'Profile', icon: UserCircle, hint: 'Name, email and mobile number' },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin, hint: 'Where we deliver to' },
  { href: '/account/wallet', label: 'Wallet', icon: Wallet, hint: 'Balance and transactions' },
  { href: '/account/points', label: 'Points', icon: Coins, hint: 'Earn and convert to wallet money' },
  { href: '/account/refer', label: 'Refer and earn', icon: Gift, hint: 'Share your code with friends' },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart, hint: 'Products you saved' },
  { href: '/account/compare', label: 'Compare', icon: Scales, hint: 'Products side by side' },
  { href: '/account/notifications', label: 'Notifications', icon: Bell, hint: 'Order updates and offers' },
  { href: '/account/messages', label: 'Messages', icon: ChatCircleText, hint: 'Chats with stores, riders and support' },
  { href: '/account/support', label: 'Support', icon: Headset, hint: 'Help requests and contact details' },
  { href: '/account/settings', label: 'Settings', icon: Gear, hint: 'Appearance, language and alerts' },
];

const isCurrent = (pathname: string, href: string) => (href === '/account' ? pathname === '/account' : pathname === href || pathname.startsWith(`${href}/`));

/** Unread counts shown beside Notifications and Messages. */
export function useNavCounts(): Record<string, number> {
  const notifications = useNotificationStore((s) => s.items.reduce((n, item) => n + (item.read ? 0 : 1), 0));
  const messages = useChatStore((s) => s.threads.reduce((n, t) => n + t.unread, 0));
  return { '/account/notifications': notifications, '/account/messages': messages };
}

/** Signing out clears the cart and wishlist kept on this device, so it asks first and says so. */
export function SignOutButton({ className, layout = 'button' }: { className?: string; layout?: 'button' | 'nav' }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  return (
    <>
      {layout === 'nav' ? (
        <button type="button" onClick={() => setOpen(true)} className={cn('flex h-11 w-full items-center gap-3 rounded-sm px-3 text-title-sm text-body transition-colors hover:bg-surface-soft hover:text-ink', className)}>
          <SignOut className="size-5 shrink-0" aria-hidden="true" />
          Sign out
        </button>
      ) : (
        <Button variant="secondary" block className={className} onClick={() => setOpen(true)} icon={<SignOut className="size-4" aria-hidden="true" />}>
          Sign out
        </Button>
      )}
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          useAuthStore.getState().logout();
          toast('You are signed out.');
          router.replace('/shop');
        }}
        title="Sign out of FreshlyHub?"
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        body="Your cart and wishlist on this device are cleared when you sign out. Your orders, wallet and addresses stay on your account."
      />
    </>
  );
}

function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const counts = useNavCounts();
  if (!user) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={user.name || 'FreshlyHub'} color={user.avatarColor} size={44} />
        <div className="min-w-0">
          <p className="truncate text-title-md text-ink">{user.name || 'Your account'}</p>
          <p className="tabular text-caption-sm text-muted">{formatPhone(user.phone)}</p>
        </div>
      </div>
      <nav aria-label="Account">
        <ul className="flex flex-col gap-0.5">
          {ACCOUNT_NAV.map((item) => {
            const current = isCurrent(pathname, item.href);
            const count = counts[item.href] ?? 0;
            return (
              <li key={item.href}>
                <Link href={item.href} aria-current={current ? 'page' : undefined} className={cn('flex h-11 items-center gap-3 rounded-sm px-3 text-title-sm transition-colors', current ? 'bg-surface-strong text-ink' : 'text-body hover:bg-surface-soft hover:text-ink')}>
                  <item.icon weight={current ? 'fill' : 'regular'} className="size-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                  {count > 0 ? (
                    <span className="tabular rounded-full bg-ink px-1.5 py-px text-badge text-canvas">
                      {count}
                      <span className="sr-only"> unread</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-hairline pt-3">
        <SignOutButton layout="nav" />
      </div>
    </div>
  );
}

/** The account section as a list of rows: this is `/account` on phones, where there is no sidebar. */
export function AccountMenu({ className }: { className?: string }) {
  const counts = useNavCounts();
  return (
    <nav aria-label="Account sections" className={className}>
      <ul className="divide-y divide-hairline-soft rounded-md border border-hairline">
        {ACCOUNT_NAV.filter((item) => item.href !== '/account').map((item) => {
          const count = counts[item.href] ?? 0;
          return (
            <li key={item.href}>
              <Link href={item.href} className="flex min-h-14 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-soft">
                <item.icon className="size-5 shrink-0 text-body" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-title-sm text-ink">{item.label}</span>
                  <span className="block truncate text-caption-sm text-muted">{item.hint}</span>
                </span>
                {count > 0 ? (
                  <span className="tabular rounded-full bg-ink px-1.5 py-px text-badge text-canvas">
                    {count}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : null}
                <CaretRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function backTarget(pathname: string): { href: string; label: string } {
  if (pathname.startsWith('/account/messages/')) return { href: '/account/messages', label: 'Messages' };
  if (pathname.startsWith('/account/support/')) return { href: '/account/support', label: 'Support' };
  if (pathname === '/account/delete') return { href: '/account/settings', label: 'Settings' };
  return { href: '/account', label: 'Account' };
}

function ShellSkeleton() {
  return (
    <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
      <div className="hidden flex-col gap-3 lg:flex" aria-hidden="true">
        <Skeleton className="h-11 w-44" />
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
      <PageSkeleton />
    </div>
  );
}

/** Frame shared by every /account page: sign-in gate, the desktop sidebar, and the back link on phones. */
export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const back = backTarget(pathname);
  return (
    <PageContainer>
      <RequireAccount fallback={<ShellSkeleton />} what="your account">
        <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <aside className="sticky top-[88px] hidden lg:block">
            <Sidebar />
          </aside>
          <div className="min-w-0">
            {pathname !== '/account' ? <BackLink href={back.href} label={back.label} className={back.href === '/account' ? 'lg:hidden' : undefined} /> : null}
            {children}
          </div>
        </div>
      </RequireAccount>
    </PageContainer>
  );
}
