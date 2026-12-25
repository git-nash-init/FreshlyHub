import { ButtonLink, Photo } from '@freshlyhub/ui-web';
import { Storefront } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { DEFAULT_SETTINGS, SERVICE_AREAS, formatPrice } from '@/components/site/data';
import { PageIntro } from '@/components/site/PageIntro';
import { Steps } from '@/components/site/Steps';
import { CONTAINER, H2, LEAD, SECTION, TEXT_LINK, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'How it works',
  description: 'How a FreshlyHub order gets from your phone to your door: where it is packed, what it costs, how you pay, and what happens if something is wrong.',
};

export default function HowItWorksPage() {
  const s = DEFAULT_SETTINGS;
  const fees: [string, string, string][] = [
    ['Delivery fee', formatPrice(s.deliveryFee), `Free when your items come to ${formatPrice(s.freeDeliveryAbove)} or more.`],
    ['Handling fee', formatPrice(s.handlingFee), 'On every order. It covers bags, ice packs and packing.'],
    ['Small cart fee', formatPrice(s.smallCartFee), `Only when your items come to less than ${formatPrice(s.smallCartBelow)}.`],
    ['Minimum order', formatPrice(s.minOrderValue), 'The smallest order a rider will carry.'],
  ];

  return (
    <>
      <PageIntro
        title="How a FreshlyHub order reaches you"
        lead="There is no big warehouse on the highway. Your order is packed in a small store a few streets from you and carried over on a two-wheeler. Here is each step, and what it costs."
        aside={<Photo imageKey="store-hub" alt="Shelves and crates inside a FreshlyHub hub" priority className="aspect-[4/3] rounded-lg" fallback={<Storefront className="size-16" aria-hidden="true" />} />}
      >
        <ButtonLink href="/shop" size="lg">
          Start shopping
        </ButtonLink>
      </PageIntro>

      <section aria-labelledby="steps-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <h2 id="steps-title" className={H2}>
            The five steps
          </h2>
          <Steps
            tone="onSoft"
            steps={[
              {
                title: 'Tell us where you are',
                body: (
                  <>
                    Enter your pincode or pick your area. We deliver to {SERVICE_AREAS.length} areas of Guwahati today, and you see the delivery time for yours straight away.{' '}
                    <Link href="/areas" className={TEXT_LINK}>
                      Check your area
                    </Link>
                  </>
                ),
              },
              { title: 'Fill your cart', body: 'Prices are final and include taxes. Fresh items are sold by weight or count, and the pack size is on every card. Press ADD and the bill updates as you go.' },
              { title: 'Pay your way', body: 'UPI, credit or debit card, net banking, your FreshlyHub wallet, or cash at the door. The delivery time shown before you pay is the time we plan to keep.' },
              { title: 'A store near you packs it', body: 'Everyday groceries are packed at the closest hub. Fish, meat and bread come from partner counters. Fish is scaled, cleaned and cut after you order, which is why it takes a few minutes longer.' },
              { title: 'A rider brings it over', body: 'You can follow the rider on the map and call them from the order page. At the door, share your delivery code, check the bag and you are done.' },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="fees-title" className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
        <div>
          <h2 id="fees-title" className={H2}>
            What it costs
          </h2>
          <p className={cx(LEAD, 'mt-3 max-w-[40ch]')}>Every fee is on the bill before you pay. There is nothing added afterwards.</p>
        </div>
        <table className="w-full self-start text-left">
          <caption className="sr-only">Fees on a FreshlyHub order</caption>
          <thead>
            <tr className="border-b border-ink text-caption text-muted">
              <th scope="col" className="py-2 pr-4 font-medium">Fee</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Amount</th>
              <th scope="col" className="py-2 pl-4 font-medium max-sm:hidden">When it applies</th>
            </tr>
          </thead>
          <tbody>
            {fees.map(([name, amount, note]) => (
              <tr key={name} className="border-b border-hairline align-top">
                <th scope="row" className="py-4 pr-4 text-title-md font-semibold text-ink">
                  {name}
                  <span className="mt-1 block text-body-sm font-normal text-body sm:hidden">{note}</span>
                </th>
                <td className="tabular py-4 pr-4 text-right text-title-md text-ink">{amount}</td>
                <td className="py-4 pl-4 text-body-md text-body max-sm:hidden">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="wrong-title" className="border-t border-hairline">
        <div className={cx(CONTAINER, SECTION)}>
          <h2 id="wrong-title" className={cx(H2, 'max-w-[18ch]')}>
            When something is not right
          </h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-3">
            <div>
              <dt className="text-display-sm text-ink">An item is missing or damaged</dt>
              <dd className="mt-2 text-body-md text-body">
                Report it from the order page within 24 hours, with a photo. Approved refunds reach your wallet within an hour, or your bank in 3 to 5 working days.{' '}
                <Link href="/legal/refunds" className={TEXT_LINK}>
                  Refund policy
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-display-sm text-ink">You change your mind</dt>
              <dd className="mt-2 text-body-md text-body">
                Cancel free of charge until the store starts packing, usually a minute or two after you order.{' '}
                <Link href="/legal/cancellation" className={TEXT_LINK}>
                  Cancellation policy
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-display-sm text-ink">Something runs out</dt>
              <dd className="mt-2 text-body-md text-body">You choose at checkout: we send the closest match, call you, or refund that item.</dd>
            </div>
          </dl>
          <p className="mt-10 text-body-md text-body">
            Still unsure about something?{' '}
            <Link href="/faq" className={TEXT_LINK}>
              Read the common questions
            </Link>{' '}
            or{' '}
            <Link href="/contact" className={TEXT_LINK}>
              talk to us
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
