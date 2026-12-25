import { Logo } from '@freshlyhub/ui-web';
import { EnvelopeSimple, Phone } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { CONTACT, FOOTER_COLUMNS, LEGAL_NAV } from './data';
import { StoreBadges } from './StoreBadges';
import { CONTAINER, cx } from './ui';

const FOOT_LINK = 'inline-flex min-h-11 items-center text-body-sm text-body transition-colors hover:text-ink hover:underline sm:min-h-8';
const CONTACT_LINK = 'inline-flex min-h-11 items-center gap-2 text-title-sm text-ink hover:underline sm:min-h-8';

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-surface-soft">
      <div className={cx(CONTAINER, 'py-12 lg:py-16')}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Link href="/" className="inline-flex h-11 items-center rounded-sm" aria-label="FreshlyHub home">
              <Logo size={28} />
            </Link>
            <p className="mt-3 max-w-[34ch] text-body-sm text-body">Groceries, fresh produce, fish, meat and dairy from stores in your neighbourhood, delivered across Guwahati in minutes.</p>
            <address className="mt-5 space-y-1 not-italic">
              <a href={CONTACT.phoneHref} className={cx(CONTACT_LINK, 'tabular')}>
                <Phone className="size-4" aria-hidden="true" />
                {CONTACT.phone}
              </a>
              <br />
              <a href={`mailto:${CONTACT.email}`} className={CONTACT_LINK}>
                <EnvelopeSimple className="size-4" aria-hidden="true" />
                {CONTACT.email}
              </a>
              <p className="text-caption-sm text-muted">Support: {CONTACT.hours.charAt(0).toLowerCase() + CONTACT.hours.slice(1)}</p>
            </address>
            <StoreBadges stacked className="mt-6 max-w-[320px]" />
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-title-sm text-ink">{column.title}</h2>
                <ul className="mt-2 sm:mt-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={FOOT_LINK}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-hairline pt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-0" aria-label="Legal">
            {LEGAL_NAV.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={FOOT_LINK}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 text-caption-sm text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; 2026 FreshlyHub, Guwahati, Assam.</p>
            <p>
              <Link href="/legal/credits" className="underline underline-offset-2 hover:text-ink">
                Demo build: product photos are from Wikimedia Commons
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
