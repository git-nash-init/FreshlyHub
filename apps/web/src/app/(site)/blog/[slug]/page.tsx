import { AddButton, Photo, Price } from '@freshlyhub/ui-web';
import { CaretLeft, Leaf } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getCategory, getProduct } from '@/components/site/data';
import { PostMeta } from '@/components/site/PostMeta';
import { CONTAINER, H1_PAGE, H3, TEXT_LINK, cx } from '@/components/site/ui';

interface RouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: 'Post not found' };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: RouteProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const product = getProduct(post.image);
  const variant = product?.variants.find((v) => v.inStock) ?? product?.variants[0];
  const category = product ? getCategory(product.categoryId) : undefined;
  const others = BLOG_POSTS.filter((p) => p.id !== post.id).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <article className={cx(CONTAINER, 'pb-16 pt-6 sm:pt-10 lg:pb-24')}>
      <div className="mx-auto max-w-[720px]">
        <Link href="/blog" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 text-title-sm text-body hover:text-ink hover:underline">
          <CaretLeft className="size-4" aria-hidden="true" />
          All posts
        </Link>
        <h1 className={cx(H1_PAGE, 'mt-4')}>{post.title}</h1>
        <PostMeta date={post.date} readMin={post.readMin} className="mt-4" />
      </div>

      <Photo imageKey={post.image} alt={product ? product.name : ''} categoryId={product?.categoryId} priority className="mx-auto mt-8 aspect-[16/9] max-w-[960px] rounded-lg max-sm:-mx-4 max-sm:rounded-none" fallback={<Leaf className="size-16" aria-hidden="true" />} />

      {/* Reading column: 18px type at 62 characters a line */}
      <div className="mx-auto mt-10 max-w-[62ch] text-[18px] leading-[1.7] text-body">
        <p className="text-[21px] font-medium leading-[1.5] text-ink">{post.excerpt}</p>
        {post.body.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="mt-6 text-pretty">
            {paragraph}
          </p>
        ))}
      </div>

      {product && variant ? (
        <aside aria-label="In the shop" className="mx-auto mt-12 flex max-w-[62ch] items-center gap-4 rounded-lg border border-hairline p-4 text-[18px] sm:gap-5 sm:p-5">
          <Link href={`/product/${product.id}`} className="shrink-0 rounded-md" tabIndex={-1} aria-hidden="true">
            <Photo imageKey={product.image} alt="" categoryId={product.categoryId} className="size-20 rounded-md sm:size-24" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-caption-sm text-muted">In the shop today</p>
            <Link href={`/product/${product.id}`} className="block text-title-md text-ink hover:underline">
              {product.name}
            </Link>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Price price={variant.price} mrp={variant.mrp} />
              <span className="text-caption-sm text-muted">{variant.label}</span>
            </p>
          </div>
          <AddButton product={product} variant={variant} />
        </aside>
      ) : null}

      {others.length ? (
        <nav aria-labelledby="more-posts-title" className="mx-auto mt-14 max-w-[720px] border-t border-hairline pt-8">
          <h2 id="more-posts-title" className={H3}>
            Keep reading
          </h2>
          <ul className="mt-2">
            {others.map((other) => (
              <li key={other.id} className="border-b border-hairline py-4">
                <Link href={`/blog/${other.slug}`} className="text-display-sm text-ink hover:underline">
                  {other.title}
                </Link>
                <p className="mt-1 text-body-sm text-body">{other.excerpt}</p>
              </li>
            ))}
          </ul>
          {category ? (
            <p className="mt-6 text-body-md text-body">
              Or go straight to{' '}
              <Link href={`/category/${category.id}`} className={TEXT_LINK}>
                {category.name}
              </Link>{' '}
              in the shop.
            </p>
          ) : null}
        </nav>
      ) : null}
    </article>
  );
}
