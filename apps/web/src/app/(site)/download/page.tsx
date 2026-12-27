import { ButtonLink } from '@freshlyhub/ui-web';
import type { Metadata } from 'next';
import Link from 'next/link';
import { APP_DOWNLOADS } from '@/components/site/appDownloads';
import { NotifyForm } from '@/components/site/NotifyForm';
import { QrCode } from '@/components/site/QrCode';
import { Steps } from '@/components/site/Steps';
import { PartnerAppDownload, StoreBadges } from '@/components/site/StoreBadges';
import { CONTAINER, H1_PAGE, H2, LEAD, SECTION, TEXT_LINK, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Get the app',
  description: 'Download the FreshlyHub app for Android, or the partner app if you deliver with us. The iPhone app is on its way.',
};

const APP_ADDS: [string, string][] = [
  ['Order updates as notifications', 'Packed, on the way, at your door. You do not need to keep a tab open.'],
  ['Reorder in two taps', 'Your usual vegetables, milk and eggs, back in the cart from your last order.'],
  ['Saved addresses and payment', 'Home, office and your parents\u2019 place, each a tap away at checkout.'],
  ['Hindi and Bengali', 'Switch the whole app to the language you shop in.'],
];

export default function DownloadPage() {
  return (
    <>
      <div className={cx(CONTAINER, 'grid items-start gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24 lg:pb-24 lg:pt-20')}>
        <div className="max-w-[640px]">
          <h1 className={H1_PAGE}>Get the FreshlyHub app</h1>
          <p className={cx(LEAD, 'mt-4')}>The Android app is ready to install today as a test build. It is not on Google Play yet, so your phone asks you once to allow the install. The iPhone app is on its way.</p>
          <StoreBadges className="mt-8" />
        </div>
        <div className="flex items-start gap-5 rounded-lg border border-hairline p-5 lg:flex-col lg:p-6">
          <QrCode value={APP_DOWNLOADS.page} label="QR code that opens the FreshlyHub app download page" className="max-w-[140px] lg:max-w-[220px]" />
          <p className="max-w-[26ch] text-body-sm text-body">On a computer? Point your phone camera here to open the download page on your phone.</p>
        </div>
      </div>

      <section aria-labelledby="install-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <h2 id="install-title" className={H2}>
            Installing on Android
          </h2>
          <Steps
            tone="onSoft"
            steps={[
              { title: 'Tap Download for Android', body: 'Your browser saves the app file. Open it from the download notice or your Downloads folder.' },
              { title: 'Allow the install', body: 'Android asks whether your browser may install apps. Allow it, then tap Install.' },
              { title: 'If Play Protect asks, choose Install anyway', body: 'It asks because this is a test build from outside Google Play.' },
              { title: 'Open FreshlyHub', body: 'The test build opens in a demo account, so you can look around without signing up.' },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="partner-title" className={cx(CONTAINER, SECTION, 'grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16')}>
        <div className="max-w-[640px]">
          <h2 id="partner-title" className={H2}>
            Delivering with FreshlyHub?
          </h2>
          <p className={cx(LEAD, 'mt-3')}>
            Delivery partners use a separate app: it takes order requests, shows the route and tracks your earnings. Not signed up yet?{' '}
            <Link href="/deliver" className={TEXT_LINK}>
              See how delivering works
            </Link>
            .
          </p>
        </div>
        <PartnerAppDownload className="w-full" />
      </section>

      <section aria-labelledby="adds-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <h2 id="adds-title" className={H2}>
            What the app adds
          </h2>
          <dl className="self-start border-t border-hairline">
            {APP_ADDS.map(([term, detail]) => (
              <div key={term} className="border-b border-hairline py-4 sm:flex sm:gap-8">
                <dt className="text-title-md text-ink sm:w-64 sm:shrink-0">{term}</dt>
                <dd className="mt-1 text-body-md text-body sm:mt-0">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="iphone-title" className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16')}>
        <div className="max-w-[560px]">
          <h2 id="iphone-title" className={H2}>
            On an iPhone?
          </h2>
          <p className={cx(LEAD, 'mt-3')}>The iPhone app is not out yet. Leave your number and we will text you a link on the day it is. One text, nothing else.</p>
        </div>
        <div className="max-w-[480px] lg:pt-2">
          <NotifyForm idPrefix="app-notify" buttonLabel="Text me the link" success="Noted. We will text a link to {phone} on the day the iPhone app is out." />
        </div>
      </section>

      <section aria-labelledby="web-title" className="border-t border-hairline">
        <div className={cx(CONTAINER, 'flex flex-col gap-6 py-14 lg:flex-row lg:items-center lg:justify-between lg:py-20')}>
          <div className="max-w-[640px]">
            <h2 id="web-title" className={H2}>
              Or order in your browser
            </h2>
            <p className={cx(LEAD, 'mt-3')}>Everything you need to order works on this website, on a phone or a laptop: the full range, live tracking, your wallet and your past orders.</p>
          </div>
          <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
            Start shopping
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
