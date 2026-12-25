'use client';

import {
  MAX_COMPARE, api, discountPercent, formatDate, formatPrice, getBrand, getCategory, pluralize, useDeliveryContext, useIsWishlisted, useQuery,
  useWishlistStore, type ProductDetail, type Review,
} from '@freshlyhub/core';
import { AddButton, Badge, Button, ButtonLink, DealTag, EmptyState, EtaPill, Photo, Price, Rating, Skeleton, cn, useHydrated, useToast } from '@freshlyhub/ui-web';
import { CheckCircle, Heart, Lightning, MagnifyingGlass, Scales, ShareNetwork, Star, Storefront } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { ProductRail } from '../Rail';
import { useProductOptions, useShop } from '../ShopProvider';
import { Breadcrumbs, CONTAINER, CategoryIcon, QueryError } from '../ui';

const TAG_LABEL: Record<string, string> = { bestseller: 'Bestseller', new: 'New', local: 'Made in Assam', organic: 'Organic' };

export function ProductView({ id }: { id: string }) {
  const detail = useQuery(() => api.product(id), [id]);

  if (detail.isLoading) return <ProductSkeleton />;
  if (detail.status === 'error' || !detail.data) {
    return (
      <div className={cn(CONTAINER, 'py-10')}>
        {detail.error?.code === 'not_found' ? (
          <>
            <h1 className="sr-only">Product not found</h1>
            <EmptyState
              icon={<MagnifyingGlass aria-hidden="true" />}
              title="We could not find this product"
              body="It may have been removed or renamed. Search for it, or browse the categories."
              action={
                <>
                  <ButtonLink href="/categories">Browse categories</ButtonLink>
                  <ButtonLink href="/shop" variant="ghost">
                    Go to the shop
                  </ButtonLink>
                </>
              }
            />
          </>
        ) : (
          <>
            <h1 className="sr-only">Product</h1>
            <QueryError error={detail.error} onRetry={detail.refetch} />
          </>
        )}
      </div>
    );
  }
  return <ProductBody key={detail.data.product.id} data={detail.data} />;
}

function ProductSkeleton() {
  return (
    <div className={cn(CONTAINER, 'py-5 md:py-8')} aria-busy="true">
      <h1 className="sr-only">Loading product</h1>
      <Skeleton className="h-4 w-64" />
      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-12" aria-hidden="true">
        <Skeleton className="mx-auto aspect-square w-full max-w-[560px] rounded-lg" />
        <div>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-8 w-3/4" />
          <Skeleton className="mt-3 h-4 w-40" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Skeleton className="h-[84px] rounded-md" />
            <Skeleton className="h-[84px] rounded-md" />
          </div>
          <Skeleton className="mt-6 h-8 w-32" />
          <Skeleton className="mt-5 h-[52px] w-48 rounded-md" />
          <Skeleton className="mt-6 h-14 w-full rounded-md" />
          <Skeleton className="mt-6 h-32 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}

function ProductBody({ data }: { data: ProductDetail }) {
  const { product, reviews, related, moreFromStore, store } = data;
  const toast = useToast();
  const hydrated = useHydrated();
  const { onNotify } = useProductOptions();
  const { openLocation } = useShop();
  const delivery = useDeliveryContext();
  const wishlisted = useIsWishlisted(product.id);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const inCompare = useWishlistStore((s) => s.compareIds.includes(product.id));
  const toggleCompare = useWishlistStore((s) => s.toggleCompare);

  const [variantId, setVariantId] = useState(() => (product.variants.find((v) => v.inStock) ?? product.variants[0]!).id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]!;
  const off = discountPercent(variant);
  const category = getCategory(product.categoryId);
  const sub = category?.subcategories.find((s) => s.id === product.subcategoryId);
  const brand = getBrand(product.brandId);
  const saved = hydrated && wishlisted;
  const comparing = hydrated && inCompare;

  const share = async () => {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: product.name, text: `${product.name} on FreshlyHub`, url });
        return;
      } catch (error) {
        // Closing the share sheet is not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied. Paste it anywhere to share.', { tone: 'success' });
    } catch {
      toast('We could not copy the link. Copy it from the address bar instead.', { tone: 'error' });
    }
  };

  const compare = () => {
    const problem = toggleCompare(product.id);
    if (problem) return toast(problem, { tone: 'error' });
    const total = useWishlistStore.getState().compareIds.length;
    toast(comparing ? `${product.name} removed from compare.` : `Added to compare. ${total} of ${MAX_COMPARE} chosen.`);
  };

  const facts = [
    ...product.highlights,
    ...(brand ? [{ label: 'Brand', value: brand.name }] : []),
    ...(product.diet !== 'none' ? [{ label: 'Diet', value: product.diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian' }] : []),
    { label: 'Order limit', value: `Up to ${product.maxQty} per order` },
  ];

  return (
    <div className={cn(CONTAINER, 'py-5 md:py-8')}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/shop' },
          ...(category ? [{ label: category.name, href: `/category/${category.id}` }] : []),
          ...(category && sub ? [{ label: sub.name, href: `/category/${category.id}?sub=${sub.id}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Photo */}
        <div className="lg:sticky lg:top-[96px] lg:self-start">
          <div className="relative mx-auto max-w-[560px]">
            <Photo
              imageKey={product.image}
              alt={product.name}
              categoryId={product.categoryId}
              priority
              dimmed={!variant.inStock}
              className="aspect-square rounded-lg"
              fallback={category ? <CategoryIcon name={category.icon} className="size-20" weight="duotone" /> : undefined}
            />
            {off >= 5 ? <DealTag percent={off} className="absolute left-3 top-3" /> : null}
          </div>
        </div>

        {/* Details */}
        <div className="min-w-0">
          {brand ? (
            <Link href={`/brand/${brand.id}`} className="inline-flex min-h-6 items-center rounded-xs text-caption text-primary underline-offset-2 hover:underline">
              {brand.name}
            </Link>
          ) : null}
          <h1 className="mt-1 text-display-lg text-ink md:text-display-xl">{product.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            {product.ratingCount > 0 ? (
              <a href="#reviews" className="inline-flex items-center gap-1.5 rounded-xs text-caption text-body underline-offset-2 hover:underline">
                <Rating value={product.rating} />
                <span className="tabular">{pluralize(product.ratingCount, 'rating')}</span>
              </a>
            ) : (
              <span className="text-caption text-muted">No ratings yet</span>
            )}
            {product.tags
              .filter((t) => TAG_LABEL[t])
              .map((t) => (
                <Badge key={t}>{TAG_LABEL[t]}</Badge>
              ))}
          </div>

          <fieldset className="mt-6 min-w-0">
            <legend className="mb-2 text-title-sm text-ink">Pack size</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {product.variants.map((v) => {
                const selected = v.id === variant.id;
                const vOff = discountPercent(v);
                return (
                  <label
                    key={v.id}
                    className={cn(
                      'relative flex cursor-pointer flex-col gap-1 rounded-md border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                      selected ? 'border-ink shadow-[0_0_0_1px_var(--fh-ink)]' : 'border-hairline hover:border-border-strong',
                    )}
                  >
                    <input type="radio" name="pack-size" className="sr-only" checked={selected} onChange={() => setVariantId(v.id)} />
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-title-sm text-ink">{v.label}</span>
                      {selected ? <CheckCircle className="size-4 shrink-0 text-ink" weight="fill" aria-hidden="true" /> : null}
                    </span>
                    {v.inStock ? <Price price={v.price} mrp={v.mrp} size="sm" /> : <span className="text-caption-sm text-muted">Out of stock</span>}
                    {v.inStock && vOff >= 5 ? <DealTag percent={vOff} className="w-fit" /> : null}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-3" aria-live="polite">
              <Price price={variant.price} mrp={variant.mrp} size="lg" />
              <DealTag percent={off} />
            </div>
            <p className="mt-1 text-caption-sm text-muted">
              {variant.mrp > variant.price ? `You save ${formatPrice(variant.mrp - variant.price)}. ` : ''}Price includes all taxes.
            </p>
            {!variant.inStock ? <p className="mt-2 text-body-sm text-body">This pack is out of stock. Ask us to tell you when it is back.</p> : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <AddButton product={product} variant={variant} size="lg" onNotify={onNotify} />
            <Button
              variant="secondary"
              size="lg"
              aria-pressed={saved}
              icon={<Heart className={cn('size-5', saved && 'text-error')} weight={saved ? 'fill' : 'regular'} aria-hidden="true" />}
              onClick={() => {
                const now = toggleWishlist(product.id);
                toast(now ? 'Saved to your wishlist.' : 'Removed from your wishlist.');
              }}
            >
              {saved ? 'Saved' : 'Save'}
            </Button>
            <Button variant="ghost" size="lg" aria-pressed={comparing} icon={<Scales className="size-5" weight={comparing ? 'fill' : 'regular'} aria-hidden="true" />} onClick={compare}>
              {comparing ? 'In compare' : 'Compare'}
            </Button>
            <Button variant="ghost" size="lg" icon={<ShareNetwork className="size-5" aria-hidden="true" />} onClick={share}>
              Share
            </Button>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-md bg-surface-soft p-3.5">
            <Lightning className="size-5 shrink-0 text-primary" weight="fill" aria-hidden="true" />
            <div className="min-w-0 flex-1 text-body-sm text-body">
              {!hydrated ? (
                <Skeleton className="h-4 w-48" />
              ) : !delivery.hasLocation ? (
                'Set your delivery location to see how soon this arrives.'
              ) : !delivery.serviceable ? (
                `We do not deliver to ${delivery.areaName ?? 'this area'} yet.`
              ) : (
                <>
                  Delivery in <span className="tabular font-semibold text-ink">{delivery.etaMin} min</span> to {delivery.areaName}
                </>
              )}
            </div>
            <button type="button" onClick={openLocation} className="shrink-0 rounded-xs px-1 text-title-sm text-primary underline-offset-2 hover:underline max-md:min-h-11">
              {hydrated && delivery.hasLocation ? 'Change' : 'Set location'}
            </button>
          </div>

          <section aria-labelledby="product-facts" className="mt-8">
            <h2 id="product-facts" className="mb-2 text-display-sm text-ink">
              Highlights
            </h2>
            <table className="w-full text-left text-body-sm">
              <tbody>
                {facts.map((fact) => (
                  <tr key={fact.label} className="border-b border-hairline-soft last:border-b-0">
                    <th scope="row" className="w-2/5 py-2.5 pr-4 align-top font-normal text-muted">
                      {fact.label}
                    </th>
                    <td className="py-2.5 text-ink">{fact.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="product-about" className="mt-8">
            <h2 id="product-about" className="mb-2 text-display-sm text-ink">
              About this product
            </h2>
            <p className="max-w-prose text-body-md text-body">{product.description}</p>
          </section>

          <section aria-labelledby="product-store" className="mt-8">
            <h2 id="product-store" className="mb-2 text-display-sm text-ink">
              Sold by
            </h2>
            <Link href={`/store/${store.id}`} className="flex items-center gap-3.5 rounded-md border border-hairline p-3.5 transition-colors hover:border-ink">
              <Photo imageKey={store.image} alt="" className="size-14 shrink-0 rounded-sm" fallback={<Storefront className="size-6" aria-hidden="true" />} />
              <span className="min-w-0 flex-1">
                <span className="block text-title-md text-ink">{store.name}</span>
                <span className="block truncate text-caption-sm text-muted">{store.speciality}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Rating value={store.rating} count={store.ratingCount} />
                  {store.isOpen ? <EtaPill minutes={store.etaMin} /> : <span className="text-caption-sm text-muted">Closed, opens at {store.opensAt}</span>}
                </span>
              </span>
              <span className="shrink-0 text-title-sm text-primary">Visit store</span>
            </Link>
          </section>
        </div>
      </div>

      <Reviews rating={product.rating} ratingCount={product.ratingCount} reviews={reviews} />

      <div className="mt-12 flex flex-col gap-12">
        {related.length > 0 ? <ProductRail title="You may also like" products={related} /> : null}
        {moreFromStore.length > 0 ? <ProductRail title="More from this store" subtitle={store.name} href={`/store/${store.id}`} products={moreFromStore} /> : null}
      </div>
    </div>
  );
}

// ---------- Reviews ----------

function Reviews({ rating, ratingCount, reviews }: { rating: number; ratingCount: number; reviews: Review[] }) {
  const stars = [5, 4, 3, 2, 1].map((n) => ({ n, count: reviews.filter((r) => Math.round(r.rating) === n).length }));
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-12 scroll-mt-28 border-t border-hairline pt-8">
      <h2 id="reviews-heading" className="text-display-md text-ink">
        Ratings and reviews
      </h2>
      {reviews.length === 0 ? (
        <p className="mt-3 text-body-sm text-muted">No reviews yet. Order this and be the first to rate it.</p>
      ) : (
        <div className="mt-5 grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="flex items-end gap-2">
              <span className="tabular text-eta text-ink">{rating.toFixed(1)}</span>
              <span className="pb-1.5 text-body-sm text-muted">out of 5</span>
            </p>
            <p className="tabular mt-1 text-body-sm text-muted">
              {pluralize(ratingCount, 'rating')}, {pluralize(reviews.length, 'written review')}
            </p>
            <ul className="mt-4 flex flex-col gap-1.5" aria-label="Written reviews by star rating">
              {stars.map(({ n, count }) => (
                <li key={n} className="flex items-center gap-2.5 text-caption text-body">
                  <span className="tabular flex w-9 shrink-0 items-center gap-1">
                    {n}
                    <Star className="size-3 text-ink" weight="fill" aria-hidden="true" />
                    <span className="sr-only">stars</span>
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-strong" aria-hidden="true">
                    <span className="block h-full rounded-full bg-ink" style={{ width: `${(count / reviews.length) * 100}%` }} />
                  </span>
                  <span className="tabular w-6 shrink-0 text-right text-muted">
                    {count}
                    <span className="sr-only"> {count === 1 ? 'review' : 'reviews'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="flex flex-col divide-y divide-hairline-soft">
            {reviews.map((review) => (
              <li key={review.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-title-sm text-ink">{review.author}</span>
                  <Rating value={review.rating} />
                  <span className="text-caption-sm text-muted">{formatDate(review.date)}</span>
                </div>
                <p className="mt-1.5 max-w-prose text-body-sm text-body">{review.comment}</p>
                {review.storeReply ? (
                  <p className="mt-2.5 max-w-prose rounded-sm bg-surface-soft px-3 py-2.5 text-body-sm text-body">
                    <span className="block text-caption text-muted">Reply from the store</span>
                    {review.storeReply}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
