import { EnvelopeSimple, Phone } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTACT, STORES } from '@/components/site/data';
import { ContactForm } from '@/components/site/forms/ContactForm';
import { CONTAINER, H1_PAGE, LEAD, TEXT_LINK, cx, formatClock } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Reach FreshlyHub support in Guwahati by phone, email or the contact form. Support is open every day from 6 am to 11:30 pm.',
};

const HUBS = STORES.filter((store) => store.kind === 'hub');

export default function ContactPage() {
  return (
    <div className={cx(CONTAINER, 'grid gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20 lg:pb-24 lg:pt-20')}>
      <div className="min-w-0">
        <h1 className={H1_PAGE}>Talk to us</h1>
        <p className={cx(LEAD, 'mt-4 max-w-[56ch]')}>
          For an order that is on its way right now, calling is quickest. For everything else, write to us here and a person replies within a few hours. Many answers are already in the{' '}
          <Link href="/faq" className={TEXT_LINK}>
            common questions
          </Link>
          .
        </p>
        <div className="mt-8 max-w-[680px]">
          <h2 className="sr-only">Send us a message</h2>
          <ContactForm urgentPhone={CONTACT.phone} />
        </div>
      </div>

      <aside aria-label="Contact details" className="self-start lg:sticky lg:top-28">
        <dl className="border-t border-hairline">
          <div className="border-b border-hairline py-5">
            <dt className="text-caption text-muted">Call, toll free</dt>
            <dd className="mt-1">
              <a href={CONTACT.phoneHref} className="tabular inline-flex min-h-11 items-center gap-2 text-display-lg text-ink hover:underline">
                <Phone className="size-5" aria-hidden="true" />
                {CONTACT.phone}
              </a>
            </dd>
          </div>
          <div className="border-b border-hairline py-5">
            <dt className="text-caption text-muted">Email</dt>
            <dd className="mt-1">
              <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-11 items-center gap-2 break-all text-display-sm text-ink hover:underline">
                <EnvelopeSimple className="size-5 shrink-0" aria-hidden="true" />
                {CONTACT.email}
              </a>
            </dd>
          </div>
          <div className="border-b border-hairline py-5">
            <dt className="text-caption text-muted">Support hours</dt>
            <dd className="mt-1 text-body-md text-ink">{CONTACT.hours}</dd>
          </div>
          <div className="border-b border-hairline py-5">
            <dt className="text-caption text-muted">For riders and stores</dt>
            <dd className="mt-1 space-y-1 text-body-md">
              <a href={`mailto:${CONTACT.ridersEmail}`} className={cx(TEXT_LINK, 'block break-all')}>
                {CONTACT.ridersEmail}
              </a>
              <a href={`mailto:${CONTACT.partnersEmail}`} className={cx(TEXT_LINK, 'block break-all')}>
                {CONTACT.partnersEmail}
              </a>
            </dd>
          </div>
          <div className="py-5">
            <dt className="text-caption text-muted">Our hubs</dt>
            <dd className="mt-2 space-y-4">
              {HUBS.map((hub) => (
                <address key={hub.id} className="not-italic">
                  <span className="block text-title-md text-ink">{hub.name}</span>
                  <span className="block text-body-sm text-body">{hub.address}</span>
                  <span className="block text-body-sm text-muted">
                    Open {formatClock(hub.opensAt)} to {formatClock(hub.closesAt)}
                  </span>
                </address>
              ))}
            </dd>
          </div>
        </dl>
        <p className="mt-2 text-caption-sm text-muted">Demo build: the phone number and email addresses on this page are placeholders.</p>
      </aside>
    </div>
  );
}
