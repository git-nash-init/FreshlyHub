import { StoreHydration, THEME_SCRIPT, ToastProvider } from '@freshlyhub/ui-web';
import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import './globals.css';

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'FreshlyHub Admin', template: '%s | FreshlyHub Admin' },
  description: 'Operations console for FreshlyHub: orders, catalogue, delivery partners and stores.',
  // A back-office console has no place in search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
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
