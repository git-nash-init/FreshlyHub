import { ButtonLink, Photo } from '@freshlyhub/ui-web';
import { Carrot } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SERVICE_AREAS, STORES } from '@/components/site/data';
import { SourceList } from '@/components/site/SourceList';
import { CONTAINER, H1_PAGE, H2, LEAD, SECTION, TEXT_LINK, cx, formatClock } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'About FreshlyHub',
  description: 'FreshlyHub is a Guwahati grocery service. We buy from Kamrup farms and local fish landings each morning and deliver from small hubs inside the neighbourhoods we serve.',
};

const VALUES: [string, string][] = [
  ['Fair prices for growers', 'We buy directly from growers where we can, so more of what you pay reaches the farm.'],
  ['Honest weights', 'Fresh items are weighed at packing. If something is more than 10% under the stated weight, we refund the difference.'],
  ['Riders paid per order', 'Delivery partners earn on every delivery and keep all of their tips. There are no hidden penalties.'],
  ['Packaging we would accept ourselves', 'Sealed trays and ice for fish and meat, paper where paper works, and nothing wrapped twice for show.'],
];

export default function AboutPage() {
  return (
    <>
      <div className={cx(CONTAINER, 'pb-10 pt-10 sm:pt-14 lg:pb-14 lg:pt-20')}>
        <h1 className={cx(H1_PAGE, 'max-w-[20ch]')}>A Guwahati grocery service that buys close to home</h1>
        <p className={cx(LEAD, 'mt-4 max-w-[60ch]')}>FreshlyHub delivers groceries, fresh produce, fish, meat and dairy across {SERVICE_AREAS.length} areas of the city, from small stores inside the neighbourhoods we serve.</p>
      </div>

      <div className={CONTAINER}>
        <Photo imageKey="banner-vegetables" alt="Vegetables laid out at a morning market" categoryId="fruits-vegetables" priority className="aspect-[4/3] rounded-lg max-sm:-mx-4 max-sm:rounded-none sm:aspect-[21/9]" fallback={<Carrot className="size-16" aria-hidden="true" />} />
      </div>

      <section aria-labelledby="story-title" className={cx(CONTAINER, SECTION, 'grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
        <h2 id="story-title" className={H2}>
          It started with a complaint
        </h2>
        <div className="max-w-[62ch] space-y-5 text-[18px] leading-[1.65] text-body">
          <p>By the time vegetables reach a city kitchen, they have usually spent days in trucks. In Guwahati that never made sense. The farms of Kamrup are an hour away. Boats land river fish at Uzan Bazar before sunrise. Some of the best tea in the world grows a day&rsquo;s drive upriver.</p>
          <p>So we buy close by, each morning, and we keep the distance short at the other end too. Instead of one large warehouse on the edge of town, FreshlyHub runs small hubs inside the neighbourhoods we deliver to. Each hub stocks everyday groceries and takes in fresh produce twice a day.</p>
          <p>For the things a specialist does better, we work with the specialist. The Uzan Bazar fish counter cleans and cuts your fish after you order it. A butcher in Ganeshguri and a bakery in Panbazar do the same for meat and bread. A delivery partner on a two-wheeler brings it all to your door in minutes.</p>
        </div>
      </section>

      <section aria-labelledby="sources-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION)}>
          <h2 id="sources-title" className={H2}>
            Where it comes from
          </h2>
          <SourceList className="mt-8" />
          <p className="mt-6 max-w-[62ch] text-body-md text-body">
            Packaged goods such as atta, dal, snacks and cleaning supplies come from regular distributors. The source is listed on every product page.
          </p>
        </div>
      </section>

      <section aria-labelledby="values-title" className={cx(CONTAINER, SECTION)}>
        <h2 id="values-title" className={H2}>
          What we care about
        </h2>
        <dl className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">
          {VALUES.map(([term, detail]) => (
            <div key={term} className="border-t border-ink pt-4">
              <dt className="text-display-lg text-ink">{term}</dt>
              <dd className="mt-2 max-w-[48ch] text-body-md text-body">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="stores-title" className="border-t border-hairline">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <div>
            <h2 id="stores-title" className={H2}>
              Where your order is packed
            </h2>
            <p className={cx(LEAD, 'mt-3 max-w-[40ch]')}>Our own hubs carry everyday groceries. Partner counters prepare fish, meat and bread to order.</p>
            <Link href="/partner-stores" className={cx(TEXT_LINK, 'mt-4 inline-flex min-h-11 items-center')}>
              Bring your store on board
            </Link>
          </div>
          <ul className="self-start border-t border-hairline">
            {STORES.map((store) => (
              <li key={store.id} className="grid gap-x-6 gap-y-1 border-b border-hairline py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                  <h3 className="text-title-md text-ink">{store.name}</h3>
                  <p className="text-body-sm text-body">{store.speciality}</p>
                  <p className="text-body-sm text-muted">{store.address}</p>
                </div>
                <p className="tabular text-body-sm text-muted sm:text-right">
                  {store.kind === 'hub' ? 'FreshlyHub hub' : 'Partner store'}
                  <br />
                  {formatClock(store.opensAt)} to {formatClock(store.closesAt)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="next-title" className="border-t border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, 'flex flex-col gap-6 py-14 lg:flex-row lg:items-center lg:justify-between lg:py-20')}>
          <h2 id="next-title" className={cx(H2, 'max-w-[22ch]')}>
            The quickest way to judge us is to order something
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
              Start shopping
            </ButtonLink>
            <Link href="/deliver" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
              Deliver with us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
