'use client';

import { LANGUAGES, useAppStore, type NetworkMode, type ThemePreference } from '@freshlyhub/core';
import { ButtonLink, Card, RadioRow, Skeleton, useHydrated, useToast } from '@freshlyhub/ui-web';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SignOutButton } from './AccountShell';
import { PageHeader, RadioGroup, Switch } from './shared';

const THEMES: { value: ThemePreference; label: string; description: string }[] = [
  { value: 'system', label: 'System', description: 'Follows your device setting' },
  { value: 'light', label: 'Light', description: 'White background' },
  { value: 'dark', label: 'Dark', description: 'Dark background, easier at night' },
];

const NETWORK_MODES: { value: NetworkMode; label: string; description: string }[] = [
  { value: 'online', label: 'Online', description: 'Everything loads normally.' },
  { value: 'slow', label: 'Slow connection', description: 'Pages take a couple of seconds, so you can see their loading skeletons.' },
  { value: 'offline', label: 'Offline', description: 'An offline banner appears and shop pages cannot load new data. Account pages keep showing what is saved on this device.' },
  { value: 'error', label: 'Server error', description: 'Every load fails, so you can see error messages and the "Try again" button.' },
];

function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const id = `settings-${title.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <Card as="section" className="p-4 md:p-5">
      <h2 id={id} className="text-display-sm text-ink">
        {title}
      </h2>
      {description ? <p className="mt-1 text-body-sm text-muted">{description}</p> : null}
      <div className="mt-4">{children}</div>
    </Card>
  );
}

function Settings() {
  const toast = useToast();
  const theme = useAppStore((s) => s.theme);
  const language = useAppStore((s) => s.language);
  const notifyOrders = useAppStore((s) => s.notifyOrders);
  const notifyOffers = useAppStore((s) => s.notifyOffers);
  const networkMode = useAppStore((s) => s.networkMode);
  const { setTheme, setLanguage, setNotify, setNetworkMode } = useAppStore.getState();

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Group title="Appearance">
        <RadioGroup legend="Theme" hideLegend columns>
          {THEMES.map((t) => (
            <RadioRow key={t.value} name="theme" value={t.value} label={t.label} description={t.description} checked={theme === t.value} onChange={() => setTheme(t.value)} />
          ))}
        </RadioGroup>
      </Group>

      <Group title="Language" description="Used for notifications and translated screens. Some pages are still in English only.">
        <RadioGroup legend="Language" hideLegend columns>
          {LANGUAGES.map((l) => (
            <RadioRow
              key={l.code}
              name="language"
              value={l.code}
              label={<span lang={l.code}>{l.nativeName}</span>}
              description={l.name}
              checked={language === l.code}
              onChange={() => {
                setLanguage(l.code);
                toast(`Language set to ${l.name}.`);
              }}
            />
          ))}
        </RadioGroup>
      </Group>

      <Group title="Notifications" description="Choose what we may send you.">
        <div className="divide-y divide-hairline-soft">
          <Switch label="Order updates" description="Confirmed, on the way and delivered alerts for your orders." checked={notifyOrders} onChange={(v) => setNotify({ notifyOrders: v })} />
          <Switch label="Offers and deals" description="Coupons, price drops and seasonal produce." checked={notifyOffers} onChange={(v) => setNotify({ notifyOffers: v })} />
        </div>
      </Group>

      <Group title="Demo tools" description="This build runs on sample data. Network mode lets you preview how pages behave while loading and when something fails. It goes back to Online when you reload the page.">
        <RadioGroup legend="Network mode">
          {NETWORK_MODES.map((m) => (
            <RadioRow key={m.value} name="network-mode" value={m.value} label={m.label} description={m.description} checked={networkMode === m.value} onChange={() => setNetworkMode(m.value)} />
          ))}
        </RadioGroup>
      </Group>

      <Group title="Account">
        <ul className="-mt-2 divide-y divide-hairline-soft">
          {[
            { href: '/legal/terms', label: 'Terms of service' },
            { href: '/legal/privacy', label: 'Privacy policy' },
            { href: '/legal/refunds', label: 'Refund policy' },
          ].map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="flex min-h-11 items-center text-body-sm text-ink underline-offset-2 hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="sm:w-44">
            <SignOutButton />
          </div>
          <ButtonLink href="/account/delete" variant="danger">
            Delete account
          </ButtonLink>
        </div>
      </Group>
    </div>
  );
}

export function SettingsView() {
  // Not behind the data gate on purpose: this page must stay usable while a failing network mode is on.
  const hydrated = useHydrated();
  return (
    <>
      <PageHeader title="Settings" description="Appearance, language and alerts for this device." />
      {hydrated ? (
        <Settings />
      ) : (
        <div className="flex max-w-3xl flex-col gap-4" aria-busy="true">
          <Skeleton className="h-36 w-full rounded-md" />
          <Skeleton className="h-36 w-full rounded-md" />
          <Skeleton className="h-36 w-full rounded-md" />
        </div>
      )}
    </>
  );
}
