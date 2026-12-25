import { getCategory } from '@freshlyhub/core';
import { EmptyState, IconButton, Screen, Tabs } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ProductListView } from '@/components/browse/ProductListView';

/** Product list for one category. `sub` preselects a subcategory: /category/fruits-vegetables?sub=leafy */
export default function CategoryScreen() {
  const router = useRouter();
  const { id, sub } = useLocalSearchParams<{ id: string; sub?: string }>();
  const category = getCategory(id);
  const [subId, setSubId] = useState<string | undefined>(() => (category?.subcategories.some((s) => s.id === sub) ? sub : undefined));

  if (!category) {
    return (
      <Screen title="Category" scroll={false}>
        <EmptyState
          icon="SquaresFour"
          title="We could not find this category"
          body="It may have been renamed or removed. All ten aisles are on the categories page."
          actionLabel="Browse categories"
          onAction={() => router.replace('/(tabs)/categories')}
        />
      </Screen>
    );
  }

  const current = category.subcategories.find((s) => s.id === subId);

  return (
    <Screen title={category.name} subtitle={category.blurb} scroll={false} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
      <ProductListView
        base={{ categoryId: category.id, subcategoryId: current?.id }}
        top={
          <Tabs
            scrollable
            items={[{ key: 'all', label: 'All' }, ...category.subcategories.map((s) => ({ key: s.id, label: s.name }))]}
            value={current?.id ?? 'all'}
            onChange={(key) => setSubId(key === 'all' ? undefined : key)}
          />
        }
        empty={
          <EmptyState
            icon="Basket"
            title={current ? `Nothing in ${current.name.toLowerCase()} right now` : `Nothing in ${category.name} right now`}
            body="This shelf is being restocked. The rest of the store is open."
            actionLabel={current ? `See all in ${category.name}` : 'Browse categories'}
            onAction={() => (current ? setSubId(undefined) : router.replace('/(tabs)/categories'))}
            fill={false}
          />
        }
      />
    </Screen>
  );
}
