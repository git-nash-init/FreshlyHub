'use client';

import type { Product } from '@freshlyhub/core';
import { IconButton, ProductCardSkeleton, cn } from '@freshlyhub/ui-web';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Children, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ShopProductCard } from './ShopProvider';
import { SectionTitle, SeeAllLink } from './ui';

export interface RailProps {
  title: string;
  subtitle?: string;
  /** Sits beside the title, e.g. a countdown. */
  trailing?: ReactNode;
  /** "See all" destination. */
  href?: string;
  /** Keep the title for screen readers only, for rails that sit under their own heading. */
  titleHidden?: boolean;
  /** Width of each item. Product cards use the default. */
  itemClassName?: string;
  className?: string;
  children: ReactNode;
}

/** A titled row that scrolls sideways: swipe on touch, previous and next buttons on desktop. */
export function Rail({ title, subtitle, trailing, href, titleHidden, itemClassName = 'w-[148px] sm:w-[168px]', className, children }: RailProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [measure]);

  const page = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: calm ? 'auto' : 'smooth' });
  };

  const scrollable = !(edges.start && edges.end);
  const controls = (
    <>
      {href ? <SeeAllLink href={href} label={`See all: ${title}`} /> : null}
      {scrollable ? (
        <div className="hidden items-center gap-1.5 md:flex">
          <IconButton label={`Scroll ${title} back`} variant="outline" size="sm" disabled={edges.start} onClick={() => page(-1)}>
            <CaretLeft className="size-4" weight="bold" />
          </IconButton>
          <IconButton label={`Scroll ${title} forward`} variant="outline" size="sm" disabled={edges.end} onClick={() => page(1)}>
            <CaretRight className="size-4" weight="bold" />
          </IconButton>
        </div>
      ) : null}
    </>
  );

  return (
    <section aria-labelledby={headingId} className={className}>
      {titleHidden ? (
        <div className={cn('flex items-center justify-end gap-2', (href || scrollable) && 'mb-3')}>
          <h2 id={headingId} className="sr-only">
            {title}
          </h2>
          {controls}
        </div>
      ) : (
        <SectionTitle id={headingId} title={title} subtitle={subtitle} trailing={trailing} action={controls} />
      )}
      <div ref={scroller} onScroll={measure} className="no-scrollbar -mx-4 snap-x overflow-x-auto scroll-px-4 px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:scroll-px-0 md:px-0">
        <ul className="flex w-max gap-4">
          {Children.map(children, (child) => (child === null || child === undefined || child === false ? null : <li className={cn('shrink-0 snap-start', itemClassName)}>{child}</li>))}
        </ul>
      </div>
    </section>
  );
}

/** A rail of product cards. Pass `undefined` while loading to show skeleton cards. */
export function ProductRail({ products, skeletonCount = 7, ...rest }: Omit<RailProps, 'children'> & { products: Product[] | undefined; skeletonCount?: number }) {
  return (
    <Rail {...rest}>
      {products
        ? products.map((product) => <ShopProductCard key={product.id} product={product} className="h-full" />)
        : Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)}
    </Rail>
  );
}
