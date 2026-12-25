import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTACT, FAQS } from '@/components/site/data';
import { FaqList } from '@/components/site/FaqList';
import { PageIntro } from '@/components/site/PageIntro';
import { CONTAINER, H2, TEXT_LINK, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Help and common questions',
  description: 'Answers about FreshlyHub delivery times and fees, cancelling an order, refunds, payments, the wallet and your account.',
};

export default function FaqPage() {
  return (
    <>
      <PageIntro title="Help and common questions" lead="Delivery, orders, payments and your account. Search for a word, or go straight to a topic." tight />
      <div className={cx(CONTAINER, 'pb-14 lg:pb-24')}>
        <FaqList faqs={FAQS} />
      </div>
      <section aria-labelledby="more-help-title" className="border-t border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, 'flex flex-col gap-4 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-16')}>
          <div>
            <h2 id="more-help-title" className={H2}>
              Did not find your answer?
            </h2>
            <p className="mt-2 max-w-[56ch] text-body-md text-body">
              Call{' '}
              <a href={CONTACT.phoneHref} className={cx(TEXT_LINK, 'tabular')}>
                {CONTACT.phone}
              </a>{' '}
              for an order that is on its way, or{' '}
              <Link href="/contact" className={TEXT_LINK}>
                send us a message
              </Link>{' '}
              for anything else. Support is open {CONTACT.hours.charAt(0).toLowerCase() + CONTACT.hours.slice(1)}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
