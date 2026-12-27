import { StoreHydration, THEME_SCRIPT, ToastProvider } from '@freshlyhub/ui-web';
import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import { SITE_URL } from '@/components/site/data';
import './globals.css';

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  // Sharing tags need full addresses; this turns /opengraph-image into one.
  metadataBase: new URL(SITE_URL),
  title: { default: 'FreshlyHub: groceries in minutes, across Guwahati', template: '%s | FreshlyHub' },
  description: 'Fresh vegetables, fish, dairy and daily essentials from stores near you, delivered across Guwahati in minutes.',
  // The picture itself comes from opengraph-image.tsx beside this file.
  openGraph: { type: 'website', siteName: 'FreshlyHub', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#101311' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <StoreHydration>
          <ToastProvider>{children}</ToastProvider>
        </StoreHydration>
      </body>
    </html>
  );
}
