'use client';

import { CATEGORIES } from '@freshlyhub/core';
import { Logo } from '@freshlyhub/ui-web';
import { AndroidLogo, AppleLogo } from '@phosphor-icons/react';
import Link from 'next/link';
import { CONTAINER } from './ui';

const HELP_LINKS = [
  { href: '/faq', label: 'Help and FAQ' },
  { href: '/contact', label: 'Contact us' },
  { href: '/legal/terms', label: 'Terms of use' },
  { href: '/legal/privacy', label: 'Privacy policy' },
];

const linkClass = 'inline-flex min-h-9 items-center text-body-sm text-body underline-offset-2 hover:text-ink hover:underline';

export function ShopFooter() {
  return (
    <footer className="mt-16 border-t border-hairline bg-surface-soft">
      <div className={`${CONTAINER} grid gap-8 py-10 md:grid-cols-[1.2fr_2fr_1fr]`}>
        <div>
          <Link href="/shop" className="inline-block rounded-sm">
            <Logo size={28} />
          </Link>
          <p className="mt-3 max-w-xs text-body-sm text-muted">Groceries, fresh produce, fish, meat and dairy, delivered across Guwahati in minutes.</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Mobile apps">
            {[
              { name: 'iPhone app', Glyph: AppleLogo },
              { name: 'Android app', Glyph: AndroidLogo },
            ].map(({ name, Glyph }) => (
              <li key={name} className="flex h-11 items-center gap-2 rounded-sm border border-hairline bg-canvas px-3">
                <Glyph className="size-5 text-muted" weight="fill" aria-hidden="true" />
                <span className="flex flex-col leading-tight">
                  <span className="text-caption text-ink">{name}</span>
                  <span className="text-caption-sm text-muted">Coming soon</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer categories">
          <h2 className="mb-1.5 text-title-sm text-ink">Categories</h2>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.id}`} className={linkClass}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Help">
          <h2 className="mb-1.5 text-title-sm text-ink">Help</h2>
          <ul>
            {HELP_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-hairline">
        <p className={`${CONTAINER} py-4 text-caption-sm text-muted`}>FreshlyHub, Guwahati, Assam. This is a demo store: orders are simulated and no payment is taken.</p>
      </div>
    </footer>
  );
}
