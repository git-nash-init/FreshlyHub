import { ButtonLink } from '@freshlyhub/ui-web';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AreaDirectory } from '@/components/site/AreaDirectory';
import { SERVICE_AREAS, STORES } from '@/components/site/data';
import { PageIntro } from '@/components/site/PageIntro';
import { CONTAINER, H2, TEXT_LINK, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Areas we deliver to in Guwahati',
  description: 'Every Guwahati area and pincode FreshlyHub delivers to, with the delivery time for each: Zoo Road, Chandmari, Silpukhuri, Ganeshguri, Panbazar, Ulubari, Beltola, Khanapara, Kahilipara and Six Mile.',
};

const HUBS = STORES.filter((store) => store.kind === 'hub');
const ETAS = SERVICE_AREAS.map((a) => a.etaMin);

export default function AreasPage() {
  return (
    <>
      <PageIntro
        title="Where FreshlyHub delivers"
        lead={`${SERVICE_AREAS.length} areas of Guwahati today, each ${Math.min(...ETAS)} to ${Math.max(...ETAS)} minutes from a hub. The time beside an area is door to door for a grocery order.`}
        tight
      />
      <div className={cx(CONTAINER, 'pb-14 lg:pb-24')}>
        <AreaDirectory areas={SERVICE_AREAS} hubs={HUBS} />
        <p className="mt-10 max-w-[62ch] text-body-md text-body">
          Fish, meat and bread come from partner counters in Uzan Bazar, Ganeshguri and Panbazar, and take 15 to 25 minutes.{' '}
          <Link href="/how-it-works" className={TEXT_LINK}>
            How delivery works
          </Link>
        </p>
      </div>
      <section aria-labelledby="areas-next-title" className="border-t border-hairline bg-surface-soft">
        <div className={cx(CONTAINER, 'flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-16')}>
          <h2 id="areas-next-title" className={H2}>
            Your area is on the list?
          </h2>
          <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
            Start shopping
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
