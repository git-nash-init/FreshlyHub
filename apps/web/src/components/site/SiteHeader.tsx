import { ButtonLink, Logo, ThemeToggle } from '@freshlyhub/ui-web';
import Link from 'next/link';
import { PRIMARY_NAV, type NavLink } from './data';
import { MobileMenu } from './MobileMenu';
import { SiteNav } from './SiteNav';
import { CONTAINER, cx } from './ui';

const MENU_EXTRAS: NavLink[] = [
  { href: '/about', label: 'About us' },
  { href: '/blog', label: 'Blog' },
  { href: '/download', label: 'Get the app' },
  { href: '/contact', label: 'Contact us' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas">
      <div className={cx(CONTAINER, 'flex h-16 items-center gap-2 lg:h-[72px] lg:gap-4 xl:gap-8')}>
        <Link href="/" className="-ml-1 flex h-11 shrink-0 items-center rounded-sm px-1" aria-label="FreshlyHub home">
          <Logo size={28} />
        </Link>
        <SiteNav links={PRIMARY_NAV} />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link href="/login" className="hidden h-10 items-center whitespace-nowrap rounded-full px-3.5 text-title-sm text-ink transition-colors hover:bg-surface-soft lg:inline-flex">
            Sign in
          </Link>
          <ButtonLink href="/shop" size="md" className="max-sm:px-3.5 max-[359px]:hidden">
            Start shopping
          </ButtonLink>
          <MobileMenu links={PRIMARY_NAV} secondary={MENU_EXTRAS} />
        </div>
      </div>
    </header>
  );
}
