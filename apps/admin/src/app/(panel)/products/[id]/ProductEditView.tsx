'use client';

import { formatDate, useAdminStore } from '@freshlyhub/core';
import { ButtonLink, EmptyState } from '@freshlyhub/ui-web';
import { Package } from '@phosphor-icons/react';
import { ProductForm } from '@/components/catalog/ProductForm';
import { PageHeader, Panel } from '@/components/kit';

export function ProductEditView({ id }: { id: string }) {
  const product = useAdminStore((s) => s.products.find((p) => p.id === id));

  if (!product) {
    return (
      <>
        <PageHeader title="Product not found" back={{ href: '/products', label: 'Products' }} />
        <Panel>
          <EmptyState icon={<Package />} title="There is no product with this address" body={`Nothing in the catalogue has the id "${id}". It may have been deleted, or the link may be mistyped.`} action={<ButtonLink href="/products">Back to products</ButtonLink>} />
        </Panel>
      </>
    );
  }

  return (
    <>
      <PageHeader title={product.name} description={`Added on ${formatDate(product.createdAt)}. Changes reach the shop when you save.`} back={{ href: '/products', label: 'Products' }} />
      <ProductForm key={product.id} product={product} />
    </>
  );
}
