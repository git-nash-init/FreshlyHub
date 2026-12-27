import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_URL } from '@/components/site/data';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteMotion } from '@/components/site/SiteMotion';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    siteName: 'FreshlyHub',
    locale: 'en_IN',
    images: [{ url: '/og-icon.png', width: 512, height: 512, alt: 'FreshlyHub' }],
  },
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-3 focus-visible:z-50 focus-visible:rounded-sm focus-visible:bg-ink focus-visible:px-4 focus-visible:py-3 focus-visible:text-title-sm focus-visible:text-canvas"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <SiteMotion />
    </>
  );
}
