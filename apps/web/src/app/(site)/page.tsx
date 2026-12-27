import { webImagePath } from '@freshlyhub/assets';
import { ButtonLink, EtaPill, Photo, ProductCard } from '@freshlyhub/ui-web';
import { Carrot, Fish, Leaf, Storefront } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AreaChecker } from '@/components/site/AreaChecker';
import { CategoryIcon } from '@/components/site/CategoryIcon';
import { Journey, type JourneyAisle } from '@/components/landing/Journey';
import { CATEGORIES, COUPONS, DEFAULT_SETTINGS, FAQS, PRODUCTS, SERVICE_AREAS, STORES, formatPrice, getProduct, getStore } from '@/components/site/data';
import { FaqItem } from '@/components/site/FaqItem';
import { OrderPreview } from '@/components/site/OrderPreview';
import { APP_DOWNLOADS } from '@/components/site/appDownloads';
import { QrCode } from '@/components/site/QrCode';
import { SourceList } from '@/components/site/SourceList';
import { Steps } from '@/components/site/Steps';
import { PartnerAppDownload, StoreBadges } from '@/components/site/StoreBadges';
import { CONTAINER, H1, H2, H3, LEAD, SECTION, TEXT_LINK, cx, formatClock } from '@/components/site/ui';

export const metadata: Metadata = {
  title: { absolute: 'FreshlyHub: groceries in minutes, across Guwahati' },
  description: 'Vegetables from Kamrup farms, river fish from Uzan Bazar and daily essentials from stores near you. Check the delivery time to your area of Guwahati and order in minutes.',
};

const ETAS = SERVICE_AREAS.map((a) => a.etaMin);
const FASTEST = Math.min(...ETAS);
const SLOWEST = Math.max(...ETAS);

const ORDER_PRODUCTS = ['fv-tomato', 'fish-rohu', 'dairy-milk', 'egg-white', 'fv-kaji-nemu', 'rice-joha', 'tea-ctc', 'fv-coriander'];
const LOCAL_PRODUCTS = ['as-til-pitha', 'as-bhut-jolokia', 'as-bamboo-shoot', 'as-honey'].map(getProduct).filter((p) => p !== undefined);
const TEASER_FAQS = ['f1', 'f3', 'f6', 'f8'].map((id) => FAQS.find((f) => f.id === id)).filter((f) => f !== undefined);
const FIRST_ORDER = COUPONS.find((c) => c.firstOrderOnly);

/** Photos for the 3D journey at the top of the page: only products that have a photo. */
const photo = (id: string) => webImagePath(getProduct(id)?.image ?? id);
const photos = (ids: string[]) => ids.map(photo).filter((src) => src !== undefined);
const HERO_IMAGES = photos(['fv-tomato', 'fish-rohu', 'fv-kaji-nemu', 'dairy-milk', 'as-til-pitha', 'fv-banana', 'tea-ctc', 'egg-brown', 'fv-carrot', 'bakery-buns', 'fv-orange', 'as-bhut-jolokia', 'fv-papaya', 'dairy-paneer']).slice(0, 12);
const ORDER_IMAGES = photos(ORDER_PRODUCTS);
const AISLES: JourneyAisle[] = ['fruits-vegetables', 'fish-seafood', 'dairy-bakery', 'assam-specials']
  .map((id) => CATEGORIES.find((c) => c.id === id))
  .filter((c) => c !== undefined)
  .map((category) => {
    const products = PRODUCTS.filter((p) => p.categoryId === category.id);
    return { id: category.id, name: category.name, blurb: category.blurb, count: products.length, images: photos(products.map((p) => p.id)).slice(0, 8) };
  });
const FASTEST_AREA = SERVICE_AREAS.reduce((best, area) => (area.etaMin < best.etaMin ? area : best));
const RIDE = { store: getStore(FASTEST_AREA.storeId)?.name ?? 'the nearest hub', area: FASTEST_AREA.area, minutes: FASTEST_AREA.etaMin };

/** The top of the page without the 3D journey: for reduced motion, and for browsers without WebGL. */
function HomeIntro() {
  const [featureA, featureB, ...restCategories] = CATEGORIES;
  return (
    <>
      {/* Hero: the promise, and the control that tests it */}
      <section className={cx(CONTAINER, 'grid items-center gap-10 pb-14 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:pb-24 lg:pt-16')}>
        <div className="min-w-0">
          <h1 className={H1}>
            Groceries at your door in {FASTEST} to {SLOWEST} minutes
          </h1>
          <p className={cx(LEAD, 'mt-4 max-w-[52ch]')}>
            That is the range across the {SERVICE_AREAS.length} areas of Guwahati we deliver to. Pick yours to see the exact time and the store your order comes from.
          </p>
          <AreaChecker className="mt-7 max-w-[560px]" />
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
              Start shopping
            </ButtonLink>
            <Link href="/how-it-works" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
              See how it works
            </Link>
          </div>
        </div>

        <div className="relative grid aspect-[5/4] grid-cols-5 grid-rows-2 gap-3 sm:aspect-[16/10] lg:aspect-square">
          <Photo imageKey="banner-vegetables" alt="Fresh vegetables" categoryId="fruits-vegetables" priority className="col-span-3 row-span-2 rounded-lg" fallback={<Carrot className="size-16" aria-hidden="true" />} />
          <Photo imageKey="banner-fish" alt="River fish on ice" categoryId="fish-seafood" priority className="col-span-2 rounded-lg" fallback={<Fish className="size-10" aria-hidden="true" />} />
          <Photo imageKey="fv-kaji-nemu" alt="Kaji nemu, the long Assam lemon" categoryId="assam-specials" priority className="col-span-2 rounded-lg" fallback={<Leaf className="size-10" aria-hidden="true" />} />
          <p className="absolute left-3 top-3 rounded-full bg-canvas px-3 py-1.5 text-badge text-ink shadow-float">Picked this morning around Kamrup</p>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="categories-title" className={cx(CONTAINER, 'pb-14 lg:pb-24')}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="categories-title" className={H2}>
            Shop by category
          </h2>
          <Link href="/shop" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
            Browse the whole shop
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-4 gap-x-3 gap-y-5 md:gap-4 lg:grid-cols-8">
          {[featureA, featureB].map((category) =>
            category ? (
              <li key={category.id} className="col-span-2 lg:row-span-2">
                <Link href={`/category/${category.id}`} className="group flex h-full flex-col rounded-lg">
                  <Photo imageKey={category.image} alt="" categoryId={category.id} className="aspect-[4/3] w-full rounded-lg lg:aspect-auto lg:flex-1" fallback={<CategoryIcon name={category.icon} className="size-14" />} />
                  <span className="mt-2.5 block text-title-md text-ink group-hover:underline sm:text-display-sm">{category.name}</span>
                  <span className="mt-0.5 block text-caption-sm text-muted sm:text-body-sm">{category.blurb}</span>
                </Link>
              </li>
            ) : null,
          )}
          {restCategories.map((category) => (
            <li key={category.id}>
              <Link href={`/category/${category.id}`} className="group block rounded-md">
                <Photo imageKey={category.image} alt="" categoryId={category.id} className="aspect-square w-full rounded-md" fallback={<CategoryIcon name={category.icon} className="size-8" />} />
                <span className="mt-2 block text-caption text-ink group-hover:underline sm:text-title-sm">
                  <span className="sm:hidden">{category.shortName}</span>
                  <span className="max-sm:hidden">{category.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function HomePage() {
  const s = DEFAULT_SETTINGS;

  return (
    <>
      <Journey
        heroImages={HERO_IMAGES}
        aisles={AISLES}
        orderImages={ORDER_IMAGES}
        fastest={FASTEST}
        slowest={SLOWEST}
        areaCount={SERVICE_AREAS.length}
        ride={RIDE}
        fallback={<HomeIntro />}
      />

      {/* A real order */}
      <section aria-labelledby="order-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION)}>
          <div className="max-w-[720px]">
            <h2 id="order-title" className={H2}>
              What a FreshlyHub order looks like
            </h2>
            <p className={cx(LEAD, 'mt-3')}>
              These cards are the real thing. Add a few items and watch the bill: the prices you see, a {formatPrice(s.handlingFee)} handling fee, and delivery that turns free at {formatPrice(s.freeDeliveryAbove)}.
            </p>
          </div>
          <div data-reveal className="mt-8 lg:mt-10">
            <OrderPreview productIds={ORDER_PRODUCTS} />
          </div>
        </div>
      </section>

      {/* How it works: a true sequence, so it is numbered */}
      <section aria-labelledby="how-title" className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16')}>
        <div>
          <h2 id="how-title" className={H2}>
            From your phone to your door in three steps
          </h2>
          <p className={cx(LEAD, 'mt-3 max-w-[44ch]')}>No warehouse on the edge of town. Your order is packed a few streets away, which is why it arrives quickly.</p>
          <Link href="/how-it-works" className={cx(TEXT_LINK, 'mt-4 inline-flex min-h-11 items-center')}>
            Fees, refunds and the rest
          </Link>
        </div>
        <Steps
          steps={[
            { title: 'You order', body: 'Fill your cart and pay by UPI, card, wallet or cash. The delivery time shown before you pay is the time we plan to keep.' },
            { title: 'A store near you packs it', body: 'Groceries are packed at the closest FreshlyHub hub. Fish, meat and bread come from partner counters, and fish is cleaned and cut after you order, not before.' },
            { title: 'A rider brings it to your door', body: 'Follow the rider on the map. Share your delivery code at the door, check the bag, and you are done.' },
          ]}
        />
      </section>

      {/* Local sourcing */}
      <section aria-labelledby="local-title" className={cx(CONTAINER, 'pb-14 lg:pb-24')}>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <Photo imageKey="banner-assam" alt="Assamese pantry foods: pitha, laru and pickles" categoryId="assam-specials" className="aspect-[16/10] rounded-lg max-sm:-mx-4 max-sm:rounded-none lg:col-span-7" fallback={<Leaf className="size-16" aria-hidden="true" />} />
          <div className="lg:col-span-5">
            <h2 id="local-title" className={H2}>
              Bought close to home, the same morning
            </h2>
            <p className={cx(LEAD, 'mt-3')}>By the time most vegetables reach a city kitchen they have spent days in trucks. Ours come from farms and fish landings around Guwahati, and go out from small hubs inside the neighbourhoods we serve.</p>
            <Link href="/about" className={cx(TEXT_LINK, 'mt-4 inline-flex min-h-11 items-center')}>
              Read our story
            </Link>
          </div>
        </div>

        <SourceList className="mt-10" />

        <div className="mt-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-1">
          <h3 className={H3}>Assam specials, made the way home makes them</h3>
          <Link href="/category/assam-specials" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
            All Assam specials
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:gap-x-6">
          {LOCAL_PRODUCTS.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} className="h-full" />
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-wrap items-end justify-between gap-x-8 gap-y-1">
          <h3 className={H3}>The stores that pack your order</h3>
          <Link href="/stores" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
            See all stores
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
          {STORES.map((store) => (
            <li key={store.id}>
              <Photo imageKey={store.image} alt="" className="aspect-[4/3] rounded-md" fallback={<Storefront className="size-9" aria-hidden="true" />} />
              <p className="mt-2.5 text-title-sm text-ink">{store.name}</p>
              <p className="mt-0.5 text-body-sm text-body">{store.speciality}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-sm text-muted">
                <EtaPill minutes={store.etaMin} />
                <span>
                  {formatClock(store.opensAt)} to {formatClock(store.closesAt)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Coverage */}
      <section id="coverage" aria-labelledby="coverage-title" className="scroll-mt-20 border-t border-hairline">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16')}>
          <div>
            <h2 id="coverage-title" className={H2}>
              Where we deliver today
            </h2>
            <p className={cx(LEAD, 'mt-3 max-w-[44ch]')}>Ten areas, served from hubs at Zoo Road and Beltola. The time beside each one is door to door for a grocery order.</p>
            <Link href="/areas" className={cx(TEXT_LINK, 'mt-4 inline-flex min-h-11 items-center')}>
              Search areas by pincode
            </Link>
          </div>
          <table className="w-full self-start text-left">
            <caption className="sr-only">Delivery areas, pincodes and delivery times</caption>
            <thead>
              <tr className="border-b border-ink text-caption text-muted">
                <th scope="col" className="py-2 pr-4 font-medium">Area</th>
                <th scope="col" className="py-2 pr-4 font-medium max-sm:hidden">Packed at</th>
                <th scope="col" className="py-2 text-right font-medium">Delivery</th>
              </tr>
            </thead>
            <tbody>
              {SERVICE_AREAS.map((area) => (
                <tr key={area.pincode} className="border-b border-hairline">
                  <th scope="row" className="py-3 pr-4 text-title-md font-semibold text-ink">
                    {area.area}
                    <span className="tabular ml-2 text-body-sm font-normal text-muted">{area.pincode}</span>
                  </th>
                  <td className="py-3 pr-4 text-body-sm text-body max-sm:hidden">{getStore(area.storeId)?.name}</td>
                  <td className="tabular py-3 text-right text-title-md text-ink">{area.etaMin} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Apps */}
      <section aria-labelledby="app-title" className="bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-20')}>
          <div className="max-w-[560px]">
            <h2 id="app-title" className={H2}>
              Get the app on Android
            </h2>
            <p className={cx(LEAD, 'mt-3')}>Order updates as notifications, and your usual order back in the cart in two taps. The Android app installs today as a test build; the iPhone app is on its way. Everything also works right here in your browser.</p>
            <StoreBadges className="mt-6" />
            <Link href="/download" className={cx(TEXT_LINK, 'mt-4 inline-flex min-h-11 items-center')}>
              How to install it
            </Link>
          </div>
          <QrCode value={APP_DOWNLOADS.page} label="QR code that opens the FreshlyHub app download page" caption="Scan to open the download page on your phone." className="max-md:hidden" />
        </div>
      </section>

      {/* Riders */}
      <section aria-labelledby="riders-title" className={cx(CONTAINER, 'pt-14 lg:pt-24')}>
        <div data-reveal className="grid items-end gap-6 rounded-lg bg-ink px-6 py-10 text-canvas sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:rounded-xl lg:px-14 lg:py-16">
          <div>
            <h2 id="riders-title" className={H2}>
              Have a two-wheeler and a few free hours?
            </h2>
            <p className="mt-3 max-w-[56ch] text-[17px] leading-[1.55] text-canvas/80">Deliver for FreshlyHub in your own part of the city. You are paid for every order, you keep all of your tips, and the money reaches your bank every week.</p>
          </div>
          <div className="flex flex-col gap-3">
            <ButtonLink href="/deliver" variant="secondary" size="lg" className="max-sm:w-full">
              See how riders earn
            </ButtonLink>
            <PartnerAppDownload onDark className="w-full" />
          </div>
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="faq-title" className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16')}>
        <div>
          <h2 id="faq-title" className={H2}>
            Questions people ask first
          </h2>
          <Link href="/faq" className={cx(TEXT_LINK, 'mt-3 inline-flex min-h-11 items-center')}>
            All questions and answers
          </Link>
        </div>
        <div className="border-t border-hairline">
          {TEASER_FAQS.map((faq) => (
            <FaqItem key={faq.id} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </section>

      {/* Closing offer */}
      <section aria-labelledby="start-title" className="border-t border-hairline">
        <div className={cx(CONTAINER, 'flex flex-col gap-6 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20')}>
          <div className="max-w-[720px]">
            {FIRST_ORDER ? (
              <>
                <h2 id="start-title" className={H1}>
                  {formatPrice(FIRST_ORDER.value)} off your first order
                </h2>
                <p className={cx(LEAD, 'mt-4')}>
                  Use code <span className="tabular rounded-[6px] bg-deal px-2 py-0.5 text-[15px] font-semibold text-deal-ink">{FIRST_ORDER.code}</span> at checkout on a first order above {formatPrice(FIRST_ORDER.minOrder)}.
                </p>
              </>
            ) : (
              <h2 id="start-title" className={H1}>
                Dinner can be on its way in a minute
              </h2>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
              Start shopping
            </ButtonLink>
            <Link href="/offers" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
              See all offers
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
