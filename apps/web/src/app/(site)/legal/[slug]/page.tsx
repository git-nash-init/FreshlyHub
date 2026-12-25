import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CONTACT, LEGAL_DOCS, formatDate } from '@/components/site/data';
import { CONTAINER, H1_PAGE, TEXT_LINK, cx } from '@/components/site/ui';

interface RouteProps {
  params: Promise<{ slug: string }>;
}

const anchor = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The opening of the first section, cut at a sentence end, for the meta description. */
function summary(text: string): string {
  const parts = text.split('. ');
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    const sentence = i < parts.length - 1 ? `${parts[i]}.` : (parts[i] ?? '');
    if (out && out.length + sentence.length + 1 > 160) break;
    out = out ? `${out} ${sentence}` : sentence;
  }
  return out;
}

export function generateStaticParams() {
  return LEGAL_DOCS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);
  if (!doc) return { title: 'Page not found' };
  return { title: doc.title, description: summary(doc.sections[0]?.body ?? doc.title) };
}

export default async function LegalPage({ params }: RouteProps) {
  const { slug } = await params;
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);
  if (!doc) notFound();

  const others = LEGAL_DOCS.filter((d) => d.slug !== doc.slug);

  return (
    <div className={cx(CONTAINER, 'grid gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20 lg:pb-24 lg:pt-20')}>
      <aside className="max-lg:hidden">
        <div className="sticky top-28">
          <nav aria-labelledby="toc-title">
            <h2 id="toc-title" className="text-caption text-muted">
              On this page
            </h2>
            <ol className="mt-2 border-l border-hairline">
              {doc.sections.map((section) => (
                <li key={section.heading}>
                  <a href={`#${anchor(section.heading)}`} className="-ml-px flex min-h-9 items-center border-l border-transparent pl-4 text-body-sm text-body hover:border-ink hover:text-ink">
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-labelledby="policies-title" className="mt-8">
            <h2 id="policies-title" className="text-caption text-muted">
              Other policies
            </h2>
            <ul className="mt-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link href={`/legal/${other.slug}`} className="flex min-h-9 items-center text-body-sm text-body hover:text-ink hover:underline">
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      <article className="min-w-0 max-w-[65ch]">
        <h1 className={H1_PAGE}>{doc.title}</h1>
        <p className="mt-3 text-body-sm text-muted">
          Last updated <time dateTime={doc.updatedAt}>{formatDate(doc.updatedAt)}</time>
        </p>

        {doc.sections.map((section) => (
          <section key={section.heading} aria-labelledby={anchor(section.heading)} className="mt-10">
            <h2 id={anchor(section.heading)} className="scroll-mt-28 text-display-lg text-ink">
              {section.heading}
            </h2>
            <p className="mt-3 text-pretty text-[17px] leading-[1.65] text-body">{section.body}</p>
          </section>
        ))}

        <p className="mt-12 border-t border-hairline pt-6 text-body-md text-body">
          Questions about this page? Write to{' '}
          <a href={`mailto:${CONTACT.email}`} className={TEXT_LINK}>
            {CONTACT.email}
          </a>
          .
        </p>

        <nav aria-label="Other policies" className="mt-8 lg:hidden">
          <h2 className="text-title-md text-ink">Other policies</h2>
          <ul className="mt-1 border-t border-hairline">
            {others.map((other) => (
              <li key={other.slug} className="border-b border-hairline">
                <Link href={`/legal/${other.slug}`} className="flex min-h-12 items-center text-body-md text-ink hover:underline">
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </div>
  );
}
