import { ButtonLink } from '@freshlyhub/ui-web';
import type { Metadata } from 'next';
import { CONTACT, formatPrice } from '@/components/site/data';
import { EarningsEstimator } from '@/components/site/EarningsEstimator';
import { RiderApplicationForm } from '@/components/site/forms/RiderApplicationForm';
import { PageIntro } from '@/components/site/PageIntro';
import { RIDER_PAY } from '@/components/site/riderPay';
import { Steps } from '@/components/site/Steps';
import { PartnerAppDownload } from '@/components/site/StoreBadges';
import { CONTAINER, H2, LEAD, SECTION, TEXT_LINK, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Deliver with FreshlyHub',
  description: 'Become a FreshlyHub delivery partner in Guwahati. Paid per delivery, all tips are yours, weekly bank payouts. See how earnings work, what you need, and apply.',
};

export default function DeliverPage() {
  const [top, mid] = RIDER_PAY.bonusTiers;
  const pay: [string, string][] = [
    ['Base pay', `${formatPrice(RIDER_PAY.basePerDelivery)} for each delivery you complete. Longer trips pay more, and the amount is shown before you accept.`],
    ['Tips', 'Every rupee a customer tips goes to you. We take no cut.'],
    ['Daily bonus', `${formatPrice(mid.bonus)} extra on a day you complete ${mid.deliveries} deliveries, ${formatPrice(top.bonus)} if you reach ${top.deliveries}.`],
    ['Payouts', `Your balance is paid to your bank account every week. You can also withdraw early once it crosses ${formatPrice(RIDER_PAY.minPayout)}.`],
    ['What you pay for', 'Your own fuel, phone data and vehicle upkeep. There is no joining fee, no deposit and no charge for the delivery bag.'],
    ['No hidden penalties', 'You can decline an order. Pay is never cut for a late delivery caused by the store, traffic or rain.'],
  ];
  const needs: [string, string][] = [
    ['You', '18 or older, with an Android phone and mobile data.'],
    ['A vehicle', 'A bicycle, e-bike, scooter or motorbike that you can ride every day.'],
    ['Identity', 'Aadhaar card and a clear photo of yourself. PAN is needed only if your payouts cross \u20b950,000 in a year.'],
    ['Licence and RC', 'Driving licence and vehicle registration for a scooter or motorbike. Not needed for a bicycle.'],
    ['A bank account', 'In your own name, for weekly payouts.'],
  ];

  return (
    <>
      <PageIntro
        title="Deliver with FreshlyHub"
        lead="Ride in your own part of Guwahati, on the hours you choose. You are paid for every delivery, you keep your tips, and the money reaches your bank each week."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <ButtonLink href="#apply" size="lg" className="max-sm:w-full sm:h-auto sm:min-h-[56px]">
            Apply to deliver
          </ButtonLink>
          <PartnerAppDownload className="w-full sm:w-auto" />
        </div>
      </PageIntro>

      <section aria-labelledby="pay-title" className="border-y border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION)}>
          <div className="max-w-[720px]">
            <h2 id="pay-title" className={H2}>
              How the pay works
            </h2>
            <p className={cx(LEAD, 'mt-3')}>No slabs to decode and no targets hidden in small print. This is all of it.</p>
            <p className="mt-2 text-body-sm text-muted">The rates on this page are examples for the demo build. Your actual rates are confirmed in writing before your first shift.</p>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <dl className="border-t border-hairline">
              {pay.map(([term, detail]) => (
                <div key={term} className="border-b border-hairline py-4 sm:flex sm:gap-6">
                  <dt className="text-title-md text-ink sm:w-40 sm:shrink-0">{term}</dt>
                  <dd className="mt-1 text-body-md text-body sm:mt-0">{detail}</dd>
                </div>
              ))}
            </dl>
            <EarningsEstimator />
          </div>
        </div>
      </section>

      <section aria-labelledby="needs-title" className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
        <div>
          <h2 id="needs-title" className={H2}>
            What you need
          </h2>
          <p className={cx(LEAD, 'mt-3 max-w-[40ch]')}>If you have these five things, you can start within the week.</p>
        </div>
        <dl className="self-start border-t border-hairline">
          {needs.map(([term, detail]) => (
            <div key={term} className="border-b border-hairline py-4 sm:flex sm:gap-6">
              <dt className="text-title-md text-ink sm:w-40 sm:shrink-0">{term}</dt>
              <dd className="mt-1 text-body-md text-body sm:mt-0">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="onboarding-title" className="border-t border-hairline">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <h2 id="onboarding-title" className={H2}>
            From application to first delivery
          </h2>
          <Steps
            steps={[
              { title: 'Apply below', body: 'It takes two minutes. We call you within two working days.' },
              { title: 'Bring your documents to a hub', body: 'Zoo Road or Beltola, whichever is closer. We check your papers while you wait, usually in under half an hour.' },
              { title: 'Ride one shift with a senior rider', body: 'You learn the pickup counters, the delivery code and how cash orders are settled. You are paid for the deliveries you make on this shift.' },
              { title: 'Go online', body: 'Open the partner app, switch to online, and orders near you start coming in. Your bag and rain cover are handed over at the hub.' },
            ]}
          />
        </div>
      </section>

      <section id="apply" aria-labelledby="apply-title" className="scroll-mt-24 border-t border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, SECTION, 'grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16')}>
          <div>
            <h2 id="apply-title" className={H2}>
              Apply to deliver
            </h2>
            <p className={cx(LEAD, 'mt-3 max-w-[40ch]')}>Every field is needed. We use your number only to call you about this application.</p>
            <p className="mt-4 text-body-md text-body">
              Prefer to ask first? Write to{' '}
              <a href={`mailto:${CONTACT.ridersEmail}`} className={TEXT_LINK}>
                {CONTACT.ridersEmail}
              </a>
              .
            </p>
          </div>
          <div className="max-w-[680px] rounded-lg bg-canvas p-5 sm:p-8">
            <RiderApplicationForm />
          </div>
        </div>
      </section>
    </>
  );
}
