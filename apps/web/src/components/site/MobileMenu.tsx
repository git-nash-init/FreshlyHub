'use client';

import { ButtonLink, Dialog, IconButton } from '@freshlyhub/ui-web';
import { CaretRight, List } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { NavLink } from './data';

/** Menu button plus full-height drawer, shown below the desktop breakpoint. */
export function MobileMenu({ links, secondary }: { links: NavLink[]; secondary: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <IconButton label="Open menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className="size-11!">
        <List className="size-6" aria-hidden="true" />
      </IconButton>
      <Dialog
        open={open}
        onClose={close}
        title="Menu"
        variant="drawer"
        flush
        footer={
          <div className="grid gap-2.5">
            <ButtonLink href="/shop" size="lg" block onClick={close}>
              Start shopping
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary" size="lg" block onClick={close}>
              Sign in
            </ButtonLink>
          </div>
        }
      >
        <nav aria-label="Menu">
          <ul>
            {links.map((link) => (
              <li key={link.href} className="border-b border-hairline-soft">
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  className="flex min-h-14 items-center justify-between gap-3 px-5 text-display-sm text-ink hover:bg-surface-soft aria-[current=page]:bg-surface-soft"
                >
                  {link.label}
                  <CaretRight className="size-4 text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <ul className="px-5 py-3">
            {secondary.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="flex min-h-11 items-center text-body-md text-body hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Dialog>
    </div>
  );
}
