import { Photo } from '@freshlyhub/ui-web';
import { Leaf } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BLOG_POSTS, getProduct } from '@/components/site/data';
import { PageIntro } from '@/components/site/PageIntro';
import { PostMeta } from '@/components/site/PostMeta';
import { CONTAINER, H2, LEAD, cx } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Short reads from FreshlyHub on Assam produce, river fish and tea: what makes them different, how to choose them and how we handle them.',
};

const POSTS = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));

export default function BlogPage() {
  const [lead, ...rest] = POSTS;
  return (
    <>
      <PageIntro title="Notes from the counter" lead="Short reads on the produce, fish and tea we sell: what makes them different, how to choose them and how we handle them." tight />
      <div className={cx(CONTAINER, 'pb-16 lg:pb-24')}>
        {lead ? (
          <article className="group relative grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
            <Photo imageKey={lead.image} alt="" categoryId={getProduct(lead.image)?.categoryId} priority className="aspect-[16/10] rounded-lg lg:col-span-7" fallback={<Leaf className="size-14" aria-hidden="true" />} />
            <div className="lg:col-span-5">
              <PostMeta date={lead.date} readMin={lead.readMin} />
              <h2 className={cx(H2, 'mt-3')}>
                <Link href={`/blog/${lead.slug}`} className="rounded-sm after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                  {lead.title}
                </Link>
              </h2>
              <p className={cx(LEAD, 'mt-3')}>{lead.excerpt}</p>
            </div>
          </article>
        ) : (
          <p className={LEAD}>Nothing has been published yet. Check back soon.</p>
        )}

        {rest.length ? (
          <ul className="mt-12 grid gap-x-8 gap-y-12 border-t border-hairline pt-12 sm:grid-cols-2 lg:mt-16 lg:gap-x-12 lg:pt-16">
            {rest.map((post) => (
              <li key={post.id}>
                <article className="group relative">
                  <Photo imageKey={post.image} alt="" categoryId={getProduct(post.image)?.categoryId} className="aspect-[3/2] rounded-lg" fallback={<Leaf className="size-12" aria-hidden="true" />} />
                  <PostMeta date={post.date} readMin={post.readMin} className="mt-4" />
                  <h2 className="mt-2 text-display-xl text-ink">
                    <Link href={`/blog/${post.slug}`} className="rounded-sm after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2 max-w-[56ch] text-body-md text-body">{post.excerpt}</p>
                </article>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}
