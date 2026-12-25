import { ButtonLink } from '@freshlyhub/ui-web';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { CONTAINER, H1_PAGE, LEAD, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This FreshlyHub page does not exist or has moved.',
};

const PLACES = [
  { href: '/shop', label: 'The shop', note: 'Everything we deliver, by category' },
  { href: '/areas', label: 'Delivery areas', note: 'Check the time to your pincode' },
  { href: '/faq', label: 'Help', note: 'Orders, refunds and payments' },
  { href: '/contact', label: 'Contact us', note: 'Talk to a person' },
];

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className={cx(CONTAINER, 'grid gap-10 py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:py-24')}>
          <div>
            <p className="tabular text-title-md text-muted">Error 404</p>
            <h1 className={cx(H1_PAGE, 'mt-2')}>We could not find that page</h1>
            <p className={cx(LEAD, 'mt-4 max-w-[52ch]')}>The link may be old, or the address may have a typing mistake. Your cart is safe either way.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
                Start shopping
              </ButtonLink>
              <ButtonLink href="/" variant="secondary" size="lg" className="max-sm:w-full">
                Go to the home page
              </ButtonLink>
            </div>
          </div>
          <nav aria-label="Useful pages" className="self-start">
            <ul className="border-t border-hairline">
              {PLACES.map((place) => (
                <li key={place.href} className="border-b border-hairline">
                  <Link href={place.href} className="group flex min-h-16 flex-col justify-center py-3">
                    <span className="text-title-md text-ink group-hover:underline">{place.label}</span>
                    <span className="text-body-sm text-muted">{place.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
