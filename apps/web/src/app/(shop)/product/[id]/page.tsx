import { getBrand, getProduct } from '@freshlyhub/core/src/data/catalog';
import type { Metadata } from 'next';
import { ProductView } from '@/components/shop/views/ProductView';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return { title: 'Product not found' };
  const brand = getBrand(product.brandId);
  return {
    title: brand && !product.name.startsWith(brand.name) ? `${product.name} by ${brand.name}` : product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  return <ProductView id={id} />;
}
