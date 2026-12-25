import { ButtonLink, EtaPill, Photo } from '@freshlyhub/ui-web';
import { Storefront } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { CONTACT, SERVICE_AREAS, STORES } from '@/components/site/data';
import { PartnerEnquiryForm } from '@/components/site/forms/PartnerEnquiryForm';
import { PageIntro } from '@/components/site/PageIntro';
import { Steps } from '@/components/site/Steps';
import { CONTAINER, H2, LEAD, SECTION, TEXT_LINK, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Sell through FreshlyHub',
  description: 'Fish counters, butchers, bakeries and speciality shops in Guwahati can take orders through FreshlyHub. See how it works for a partner store and send an enquiry.',
};

const PARTNERS = STORES.filter((store) => store.kind === 'partner');

const BENEFITS: [string, string][] = [
  ['Orders from across the city', `Your counter is open to households in all ${SERVICE_AREAS.length} areas we deliver to, not just the people who walk past.`],
  ['You keep doing what you do', 'You prepare the order the way you always have. Our rider collects it and handles the delivery, the customer and the payment.'],
  ['Your name stays on it', 'Customers see your store name, your speciality and your hours on every product you sell.'],
  ['Paid every week', 'Your sales are settled to your bank account weekly, with a statement that lists every order.'],
  ['Your hours, your stock', 'Mark an item sold out or close for the day from the store tablet. Orders stop at once.'],
];

export default function PartnerStoresPage() {
  return (
    <>
      <PageIntro
        title="Sell through FreshlyHub"
        lead="Some things are best bought from the people who know them: fish from the landing, meat from a trusted butcher, bread from the bakery. If that is your shop, we would like to deliver for you."
        aside={<Photo imageKey="store-fish" alt="A fish counter with the morning catch on ice" categoryId="fish-seafood" priority className="aspect-[4/3] rounded-lg" fallback={<Storefront className="size-16" aria-hidden="true" />} />}
      >
        <ButtonLink href="#enquire" size="lg" className="max-sm:w-full">
          Send an enquiry
        </ButtonLink>
      </PageIntro>

      <section aria-labelledby="benefits-title" className={cx(CONTAINER, 'pb-14 lg:pb-24')}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <h2 id="benefits-title" className={H2}>
            What a partner store gets
          </h2>
          <dl className="border-t border-hairline">
            {BENEFITS.map(([term, detail]) => (
              <div key={term} className="border-b border-hairline py-5 sm:flex sm:gap-8">
                <dt className="text-display-sm text-ink sm:w-56 sm:shrink-0">{term}</dt>
                <dd className="mt-1 max-w-[52ch] text-body-md text-body sm:mt-0">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="partners-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION)}>
          <div className="max-w-[720px]">
            <h2 id="partners-title" className={H2}>
              Stores already on FreshlyHub
            </h2>
            <p className={cx(LEAD, 'mt-3')}>These specialist counters take orders through us today, alongside our own hubs at Zoo Road and Beltola.</p>
          </div>
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-3">
            {PARTNERS.map((store) => (
              <li key={store.id}>
                <Photo imageKey={store.image} alt="" className="aspect-[3/2] rounded-md" fallback={<Storefront className="size-10" aria-hidden="true" />} />
                <h3 className="mt-3 text-display-sm text-ink">{store.name}</h3>
                <p className="mt-1 text-body-md text-body">{store.speciality}</p>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-muted">
                  <span>{store.area}</span>
                  <EtaPill minutes={store.etaMin} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="joining-title" className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
        <h2 id="joining-title" className={H2}>
          How joining works
        </h2>
        <Steps
          steps={[
            { title: 'Send an enquiry', body: 'Tell us about your store in the form below. We call you within three working days.' },
            { title: 'We visit your counter', body: 'About half an hour. We look at what you sell and how it is stored, and agree on prices and a commission in writing.' },
            { title: 'We list your products', body: 'Our team photographs your products and sets up your store page. You check every name, pack size and price before it goes live.' },
            { title: 'Orders arrive on your tablet', body: 'We lend you a tablet and show your staff how to accept, pack and hand over an order. Most stores take their first order within two weeks of the visit.' },
          ]}
        />
      </section>

      <section id="enquire" aria-labelledby="enquire-title" className="scroll-mt-24 border-t border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <div>
            <h2 id="enquire-title" className={H2}>
              Tell us about your store
            </h2>
            <p className={cx(LEAD, 'mt-3 max-w-[40ch]')}>Fields are needed unless they say optional. Sending this does not commit you to anything.</p>
            <p className="mt-4 text-body-md text-body">
              You can also write to{' '}
              <a href={`mailto:${CONTACT.partnersEmail}`} className={TEXT_LINK}>
                {CONTACT.partnersEmail}
              </a>
              .
            </p>
          </div>
          <div className="max-w-[680px] rounded-lg bg-canvas p-5 sm:p-8">
            <PartnerEnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
