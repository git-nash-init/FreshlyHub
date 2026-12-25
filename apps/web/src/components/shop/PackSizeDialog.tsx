'use client';

import { discountPercent, type Product } from '@freshlyhub/core';
import { AddButton, Button, DealTag, Dialog, Photo, Price, useToast } from '@freshlyhub/ui-web';

/** Lets the shopper pick a pack size before a multi-variant product goes into the cart. */
export function PackSizeDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const toast = useToast();
  return (
    <Dialog
      open={!!product}
      onClose={onClose}
      title={product ? product.name : 'Choose a pack size'}
      description="Choose a pack size"
      size="sm"
      footer={
        <Button block onClick={onClose}>
          Done
        </Button>
      }
    >
      {product ? (
        <ul className="flex flex-col divide-y divide-hairline-soft">
          {product.variants.map((variant) => (
            <li key={variant.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <Photo imageKey={product.image} alt="" categoryId={product.categoryId} dimmed={!variant.inStock} className="size-14 shrink-0 rounded-sm" />
              <div className="min-w-0 flex-1">
                <p className="text-title-sm text-ink">{variant.label}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <Price price={variant.price} mrp={variant.mrp} />
                  <DealTag percent={discountPercent(variant)} />
                </div>
                {!variant.inStock ? <p className="mt-0.5 text-caption-sm text-muted">Out of stock</p> : null}
              </div>
              <AddButton
                product={product}
                variant={variant}
                onNotify={() => {
                  onClose();
                  toast(`We will tell you when ${product.name}, ${variant.label} is back in stock.`, { tone: 'success' });
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </Dialog>
  );
}
