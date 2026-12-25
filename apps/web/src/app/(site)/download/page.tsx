import { ButtonLink } from '@freshlyhub/ui-web';
import type { Metadata } from 'next';
import { NotifyForm } from '@/components/site/NotifyForm';
import { QrPlaceholder } from '@/components/site/QrPlaceholder';
import { StoreBadges } from '@/components/site/StoreBadges';
import { CONTAINER, H1_PAGE, H2, LEAD, SECTION, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Get the app',
  description: 'The FreshlyHub apps for Android and iPhone are in testing. Leave your number to be told when they are out, or order on the website today.',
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
          <h1 className={H1_PAGE}>The FreshlyHub app is in testing</h1>
          <p className={cx(LEAD, 'mt-4')}>Android and iPhone apps are on their way to the stores. Leave your number and we will text you a download link on the day they are out. One text, nothing else.</p>
          <div className="mt-6 max-w-[480px]">
            <NotifyForm idPrefix="app-notify" buttonLabel="Text me the link" success="Noted. We will text a download link to {phone} on the day the apps are out." />
          </div>
          <StoreBadges className="mt-8" />
        </div>
        <div className="flex items-start gap-5 rounded-lg border border-hairline p-5 lg:flex-col lg:p-6">
          <QrPlaceholder className="max-w-[140px] lg:max-w-[220px]" />
          <p className="max-w-[26ch] text-body-sm text-body">Once the apps are live, point your phone camera here to go straight to the right store.</p>
        </div>
      </div>

      <section aria-labelledby="adds-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <h2 id="adds-title" className={H2}>
            What the app will add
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

      <section aria-labelledby="web-title" className={cx(CONTAINER, 'flex flex-col gap-6 py-14 lg:flex-row lg:items-center lg:justify-between lg:py-20')}>
        <div className="max-w-[640px]">
          <h2 id="web-title" className={H2}>
            No need to wait for it
          </h2>
          <p className={cx(LEAD, 'mt-3')}>Everything you need to order works on this website today, on a phone or a laptop: the full range, live tracking, your wallet and your past orders.</p>
        </div>
        <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
          Start shopping
        </ButtonLink>
      </section>
    </>
  );
}
