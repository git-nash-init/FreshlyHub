'use client';

import { webImagePath } from '@freshlyhub/assets';
import { discountPercent, formatPrice, useCartQty, useCartStore, useIsWishlisted, useWishlistStore, type Product, type ProductVariant } from '@freshlyhub/core';
import { Heart, Lightning, Minus, Plus, Star } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { cn } from './cn';

/** Soft tint behind product photos, per category. Also the fallback tile when a photo is missing. */
const CATEGORY_TINT: Record<string, string> = {
  'fruits-vegetables': '#EAF3E3',
  'fish-seafood': '#E1ECF3',
  'meat-eggs': '#F6E7E2',
  'dairy-bakery': '#FBF3DC',
  'rice-atta-dal': '#F3EEDD',
  'oil-masala': '#FBE9DA',
  'snacks-drinks': '#F6E6EE',
  'tea-coffee': '#EFE6DA',
  'assam-specials': '#E4F1E8',
  'home-care': '#E6E9F6',
};

export interface PhotoProps {
  /** Image key from @freshlyhub/assets (a product id, `cat-…`, `banner-…`, `store-…`). */
  imageKey: string;
  alt: string;
  categoryId?: string;
  className?: string;
  /** Load eagerly: only for images visible without scrolling. */
  priority?: boolean;
  dimmed?: boolean;
  fallback?: ReactNode;
}

/** A photo on its tinted tile. Shows the tile alone when the key has no image yet. */
export function Photo({ imageKey, alt, categoryId, className, priority, dimmed, fallback }: PhotoProps) {
  const src = webImagePath(imageKey);
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn('relative overflow-hidden bg-surface-soft', className)} style={categoryId ? { backgroundColor: `light-dark(${CATEGORY_TINT[categoryId] ?? 'var(--fh-surface-soft)'}, var(--fh-surface-strong))` } : undefined}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- local, pre-sized WebP files; no optimiser needed
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className={cn('absolute inset-0 size-full object-cover', dimmed && 'opacity-50 grayscale')} />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center text-muted-soft">
          {fallback}
        </div>
      )}
    </div>
  );
}

export function Price({ price, mrp, size = 'md', className }: { price: number; mrp?: number; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const hasMrp = mrp !== undefined && mrp > price;
  return (
    <span className={cn('tabular inline-flex items-baseline gap-1.5', className)}>
      <span className={cn('font-semibold text-ink', size === 'lg' ? 'text-[22px] leading-tight' : size === 'sm' ? 'text-[14px]' : 'text-[15px]')}>{formatPrice(price)}</span>
      {hasMrp ? (
        <span className={cn('text-muted line-through', size === 'lg' ? 'text-body-sm' : 'text-caption-sm')}>
          <span className="sr-only">MRP </span>
          {formatPrice(mrp)}
        </span>
      ) : null}
    </span>
  );
}

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn('tabular inline-flex items-center gap-1 text-caption-sm text-body', className)} aria-label={`Rated ${value.toFixed(1)} out of 5${count ? ` by ${count} people` : ''}`}>
      <Star weight="fill" className="size-3 text-ink" aria-hidden="true" />
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count ? <span className="text-muted">({count > 999 ? `${(count / 1000).toFixed(1)}k` : count})</span> : null}
    </span>
  );
}

export function DealTag({ percent, className }: { percent: number; className?: string }) {
  if (percent < 1) return null;
  return <span className={cn('tabular inline-flex items-center rounded-[6px] bg-deal px-1.5 py-[3px] text-badge text-deal-ink', className)}>{percent}% off</span>;
}

export function EtaPill({ minutes, className }: { minutes: number; className?: string }) {
  return (
    <span className={cn('tabular inline-flex items-center gap-0.5 text-caption-sm font-semibold text-primary', className)}>
      <Lightning weight="fill" className="size-3" aria-hidden="true" />
      {minutes} min
    </span>
  );
}

export interface AddButtonProps {
  product: Product;
  variant?: ProductVariant;
  size?: 'sm' | 'md' | 'lg';
  /** Called instead of adding when the product has several pack sizes and none is chosen yet. */
  onOptions?: (product: Product) => void;
  onNotify?: (product: Product) => void;
  className?: string;
}

/** The signature control: "ADD" turns into a quantity stepper once the item is in the cart. */
export function AddButton({ product, variant, size = 'md', onOptions, onNotify, className }: AddButtonProps) {
  const chosen = variant ?? product.variants.find((v) => v.inStock) ?? product.variants[0]!;
  const qty = useCartQty(product.id, chosen.id);
  const add = useCartStore((s) => s.add);
  const increment = useCartStore((s) => s.increment);
  const decrement = useCartStore((s) => s.decrement);
  const dims = size === 'lg' ? 'h-[52px] min-w-[148px] text-title-md rounded-md' : size === 'sm' ? 'h-8 min-w-[68px] text-caption rounded-sm' : 'h-9 min-w-[76px] text-title-sm rounded-sm';

  if (!chosen.inStock) {
    return (
      <button type="button" onClick={() => onNotify?.(product)} className={cn('inline-flex items-center justify-center border border-hairline bg-canvas px-3 font-semibold text-body transition-colors hover:border-ink', dims, className)}>
        Notify me
      </button>
    );
  }

  if (qty === 0) {
    const needsChoice = !variant && product.variants.length > 1 && !!onOptions;
    return (
      <button
        type="button"
        aria-label={`Add ${product.name} to cart`}
        onClick={() => (needsChoice ? onOptions(product) : add(product.id, chosen.id))}
        className={cn('inline-flex items-center justify-center border border-primary bg-canvas px-3 font-bold text-primary transition-[background-color,transform] duration-150 hover:bg-primary-tint active:scale-95', dims, className)}
      >
        ADD
        {needsChoice ? <span className="sr-only">, choose a pack size</span> : null}
      </button>
    );
  }

  const atMax = qty >= product.maxQty;
  return (
    <div role="group" aria-label={`${product.name} quantity`} className={cn('inline-flex items-stretch justify-between overflow-hidden bg-primary font-bold text-on-primary', dims, className)}>
      <button type="button" aria-label="Remove one" onClick={() => decrement(product.id, chosen.id)} className="flex flex-1 items-center justify-center px-1.5 transition-colors hover:bg-primary-active">
        <Minus weight="bold" className={size === 'lg' ? 'size-5' : 'size-3.5'} />
      </button>
      <span aria-live="polite" className="tabular flex min-w-6 items-center justify-center">
        {qty}
      </span>
      <button type="button" aria-label="Add one more" disabled={atMax} title={atMax ? `Up to ${product.maxQty} per order` : undefined} onClick={() => increment(product.id, chosen.id)} className="flex flex-1 items-center justify-center px-1.5 transition-colors hover:bg-primary-active disabled:opacity-40">
        <Plus weight="bold" className={size === 'lg' ? 'size-5' : 'size-3.5'} />
      </button>
    </div>
  );
}

export function WishlistButton({ productId, name, className }: { productId: string; name: string; className?: string }) {
  const on = useIsWishlisted(productId);
  const toggle = useWishlistStore((s) => s.toggle);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
      }}
      className={cn('flex size-8 items-center justify-center rounded-full bg-canvas/90 text-ink shadow-float backdrop-blur transition-transform active:scale-90', className)}
    >
      <Heart weight={on ? 'fill' : 'regular'} className={cn('size-4', on && 'text-error')} />
    </button>
  );
}

export interface ProductCardProps {
  product: Product;
  /** Where the card links to. Defaults to `/product/<id>`. */
  href?: string;
  onOptions?: (product: Product) => void;
  onNotify?: (product: Product) => void;
  priority?: boolean;
  className?: string;
}

/** Photo-first product card used in every rail and grid. */
export function ProductCard({ product, href, onOptions, onNotify, priority, className }: ProductCardProps) {
  const v = product.variants.find((x) => x.inStock) ?? product.variants[0]!;
  const off = discountPercent(v);
  const soldOut = !product.variants.some((x) => x.inStock);
  return (
    <article className={cn('group relative flex flex-col', className)}>
      <div className="relative">
        <Link href={href ?? `/product/${product.id}`} className="block rounded-md" aria-label={product.name} tabIndex={-1}>
          <Photo imageKey={product.image} alt="" categoryId={product.categoryId} priority={priority} dimmed={soldOut} className="aspect-square rounded-md" />
        </Link>
        {off >= 5 ? <DealTag percent={off} className="absolute left-2 top-2" /> : null}
        <WishlistButton productId={product.id} name={product.name} className="absolute right-2 top-2 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 aria-pressed:opacity-100 max-md:opacity-100" />
        <div className="absolute -bottom-3 right-2">
          <AddButton product={product} size="sm" onOptions={onOptions} onNotify={onNotify} className="shadow-float" />
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-0.5">
        <span className="text-caption-sm text-muted">{product.variants.length > 1 ? `${v.label}, ${product.variants.length} sizes` : v.label}</span>
        <Link href={href ?? `/product/${product.id}`} className="line-clamp-2 text-title-sm text-ink hover:underline">
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          {soldOut ? <span className="text-caption-sm text-muted">Out of stock</span> : <Price price={v.price} mrp={v.mrp} />}
          {product.ratingCount > 0 ? <Rating value={product.rating} /> : null}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      <div className="aspect-square animate-pulse rounded-md bg-surface-strong" />
      <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface-strong" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-surface-strong" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-surface-strong" />
    </div>
  );
}
