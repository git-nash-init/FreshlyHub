import type { Metadata } from 'next';
import { ProductForm } from '@/components/catalog/ProductForm';
import { PageHeader } from '@/components/kit';

export const metadata: Metadata = { title: 'Add product' };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Add product" description="The product appears in the shop as soon as it is saved." back={{ href: '/products', label: 'Products' }} />
      <ProductForm />
    </>
  );
}
