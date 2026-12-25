'use client';

import type { Product } from '@freshlyhub/core';
import { ProductCardSkeleton, cn } from '@freshlyhub/ui-web';
import { ShopProductCard } from './ShopProvider';
import { PRODUCT_GRID } from './ui';

export function ProductGrid({ products, className, priorityCount = 0, label }: { products: Product[]; className?: string; priorityCount?: number; label?: string }) {
  return (
    <ul className={cn(className ?? PRODUCT_GRID)} aria-label={label}>
      {products.map((product, i) => (
        <li key={product.id} className="min-w-0">
          <ShopProductCard product={product} priority={i < priorityCount} className="h-full" />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 10, className }: { count?: number; className?: string }) {
  return (
    <div className={cn(className ?? PRODUCT_GRID)} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
