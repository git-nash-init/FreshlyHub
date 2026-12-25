'use client';

import { MAX_COMPARE, getProduct, pluralize, useCartStore, useWishlistStore, type Product } from '@freshlyhub/core';
import { Button, ButtonLink, Chip, EmptyState, ProductCard, ProductCardSkeleton, useToast } from '@freshlyhub/ui-web';
import { Heart, Scales, ShoppingCartSimple } from '@phosphor-icons/react';
import { DataGate, HIT_AREA, PageHeader } from './shared';

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

function Wishlist({ products }: { products: Product[] }) {
  const toast = useToast();
  const compareIds = useWishlistStore((s) => s.compareIds);

  const toggleCompare = (product: Product) => {
    const problem = useWishlistStore.getState().toggleCompare(product.id);
    if (problem) toast(problem, { tone: 'error' });
  };

  if (products.length === 0) {
    return <EmptyState icon={<Heart />} title="Your wishlist is empty" body="Tap the heart on any product to save it here for later." action={<ButtonLink href="/shop">Browse the shop</ButtonLink>} />;
  }

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => {
        const comparing = compareIds.includes(product.id);
        return (
          <li key={product.id} className="flex flex-col">
            <ProductCard product={product} priority={i < 4} className="flex-1" onNotify={(p) => toast(`We will tell you when ${p.name} is back in stock.`)} />
            <Chip className={`${HIT_AREA} mt-3 self-start`} selected={comparing} onClick={() => toggleCompare(product)} aria-label={`Compare ${product.name}`}>
              <Scales className="size-4" aria-hidden="true" />
              {comparing ? 'Comparing' : 'Compare'}
            </Chip>
          </li>
        );
      })}
    </ul>
  );
}

export function WishlistView() {
  const toast = useToast();
  const ids = useWishlistStore((s) => s.ids);
  const compareCount = useWishlistStore((s) => s.compareIds.length);
  const products = ids.flatMap((id) => getProduct(id) ?? []);

  const addAll = () => {
    const cart = useCartStore.getState();
    let added = 0;
    let already = 0;
    let soldOut = 0;
    for (const product of products) {
      const variant = product.variants.find((v) => v.inStock);
      if (!variant) soldOut += 1;
      else if (cart.lines.some((l) => l.productId === product.id)) already += 1;
      else {
        cart.add(product.id, variant.id);
        added += 1;
      }
    }
    const parts = [
      added > 0 ? `${pluralize(added, 'item')} added to your cart.` : 'Nothing new was added.',
      already > 0 ? `${already} already in your cart.` : '',
      soldOut > 0 ? `${soldOut} out of stock.` : '',
    ].filter(Boolean);
    toast(parts.join(' '), { tone: added > 0 ? 'success' : 'default' });
  };

  return (
    <>
      <PageHeader
        title="Wishlist"
        description={products.length > 0 ? `${pluralize(products.length, 'saved product')}. Compare up to ${MAX_COMPARE} side by side.` : 'Products you save for later.'}
        actions={
          products.length > 0 ? (
            <>
              {compareCount > 0 ? (
                <ButtonLink href="/account/compare" variant="secondary" icon={<Scales className="size-4" aria-hidden="true" />}>
                  Compare {compareCount}
                </ButtonLink>
              ) : null}
              <Button onClick={addAll} icon={<ShoppingCartSimple className="size-4" aria-hidden="true" />}>
                Add all to cart
              </Button>
            </>
          ) : null
        }
      />
      <DataGate skeleton={<GridSkeleton />}>
        <Wishlist products={products} />
      </DataGate>
    </>
  );
}
