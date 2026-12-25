import { getBrand, getStore, type ProductQuery, type ProductTag } from '@freshlyhub/core';
import { EmptyState, IconButton, Screen } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ProductListView } from '@/components/browse/ProductListView';

const TAG_TITLES: Record<ProductTag, string> = {
  bestseller: 'Bestsellers',
  new: 'New this week',
  local: 'From Assam',
  organic: 'Organic',
  deal: 'On offer',
};

const isTag = (value: string | undefined): value is ProductTag => !!value && value in TAG_TITLES;

/**
 * A product list driven by search params, for "See all" links:
 * /products?tag=bestseller&title=Bestsellers, /products?brand=luit-tea, /products?store=hub-zoo-road
 * `tag`, `brand` and `store` can be combined. `title` overrides the heading.
 */
export default function ProductsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tag?: string; brand?: string; store?: string; title?: string }>();
  const tag = isTag(params.tag) ? params.tag : undefined;
  const brand = params.brand ? getBrand(params.brand) : undefined;
  const store = params.store ? getStore(params.store) : undefined;

  const base: ProductQuery = { tag, brandIds: brand ? [brand.id] : undefined, storeId: store?.id };
  const title = params.title || (tag ? TAG_TITLES[tag] : undefined) || brand?.name || store?.name || 'All products';
  const subtitle = tag && brand ? brand.name : (tag || brand) && store ? store.name : undefined;

  return (
    <Screen title={title} subtitle={subtitle} scroll={false} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
      <ProductListView
        base={base}
        hideBrands={!!brand}
        empty={
          <EmptyState
            icon="Basket"
            title="Nothing here right now"
            body="This list is empty today. Every aisle is on the categories page."
            actionLabel="Browse categories"
            onAction={() => router.replace('/(tabs)/categories')}
            fill={false}
          />
        }
      />
    </Screen>
  );
}
