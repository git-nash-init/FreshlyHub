'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavLink } from './data';
import { cx } from './ui';

/** Desktop primary links. Marks the current page so it reads as "you are here". */
export function SiteNav({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul className="flex items-center gap-0.5 xl:gap-1">
        {links.map((link) => {
          const current = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? 'page' : undefined}
                className={cx(
                  'inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-title-sm transition-colors hover:bg-surface-soft hover:text-ink xl:px-3.5',
                  current ? 'text-ink underline decoration-2 underline-offset-[10px]' : 'text-body',
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
