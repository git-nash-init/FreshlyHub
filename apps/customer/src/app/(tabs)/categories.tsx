import { api, productsInCategory, useQuery, type Category } from '@freshlyhub/core';
import {
  ErrorState, Icon, IconButton, Photo, ProductCardSkeleton, Screen, Skeleton, Tap, Text, layout, radius, spacing, useTheme,
} from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { SubHeading, StaleNotice } from '@/components/browse/layout';
import { ProductTile } from '@/components/ProductActions';

const RAIL_WIDTH = 88;

/** Categories tab: a rail of the ten aisles on the left, the chosen aisle's shelves and top picks on the right. */
export default function CategoriesScreen() {
  const router = useRouter();
  const categories = useQuery(() => api.categories(), []);
  const [selectedId, setSelectedId] = useState<string>();
  const list = categories.data;
  const selected = list?.find((c) => c.id === selectedId) ?? list?.[0];

  return (
    <Screen noBack title="Categories" inTabs scroll={false} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
      {categories.status === 'error' ? (
        <ErrorState error={categories.error} onRetry={categories.refetch} />
      ) : (
        <View style={{ flex: 1 }}>
          {list ? <StaleNotice error={categories.error} onRetry={categories.refetch} /> : null}
          <View style={{ flex: 1, flexDirection: 'row' }}>
            <Rail categories={list} selectedId={selected?.id} onSelect={setSelectedId} />
            {selected ? <Pane key={selected.id} category={selected} /> : <PaneSkeleton />}
          </View>
        </View>
      )}
    </Screen>
  );
}

function Rail({ categories, selectedId, onSelect }: { categories: Category[] | undefined; selectedId: string | undefined; onSelect: (id: string) => void }) {
  const { colors } = useTheme();
  return (
    <ScrollView style={{ width: RAIL_WIDTH, flexGrow: 0, backgroundColor: colors.surfaceSoft }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.lg }}>
      {categories
        ? categories.map((c) => {
            const active = c.id === selectedId;
            return (
              <Tap
                key={c.id}
                feedback="none"
                haptics="select"
                hitSlop={0}
                onPress={() => onSelect(c.id)}
                label={c.name}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={{ alignItems: 'center', gap: 6, paddingVertical: spacing.md, paddingHorizontal: spacing.xs, backgroundColor: active ? colors.canvas : 'transparent' }}
              >
                {active ? <View style={{ position: 'absolute', left: 0, top: spacing.md, bottom: spacing.md, width: 3, borderTopRightRadius: 3, borderBottomRightRadius: 3, backgroundColor: colors.ink }} /> : null}
                <Photo imageKey={c.image} categoryId={c.id} width={52} radius={radius.md} />
                <Text variant={active ? 'titleSm' : 'caption'} color={active ? 'ink' : 'muted'} align="center" numberOfLines={1} style={{ fontSize: 12, lineHeight: 15 }}>
                  {c.shortName}
                </Text>
              </Tap>
            );
          })
        : Array.from({ length: 8 }, (_, i) => (
            <View key={i} style={{ alignItems: 'center', gap: 6, paddingVertical: spacing.md }}>
              <Skeleton width={52} height={52} radius={radius.md} />
              <Skeleton width={44} height={10} />
            </View>
          ))}
    </ScrollView>
  );
}

/** Columns that fit beside the rail: two on phones, more as the pane widens. */
function usePaneColumns() {
  const { width } = useWindowDimensions();
  const pane = width - RAIL_WIDTH - layout.gutter * 2;
  const columns = Math.max(2, Math.min(5, Math.floor(pane / 150)));
  const gap = spacing.md;
  return { columns, gap, tile: Math.floor((pane - gap * (columns - 1)) / columns) };
}

function Pane({ category }: { category: Category }) {
  const { colors } = useTheme();
  const router = useRouter();
  const { columns, gap, tile } = usePaneColumns();
  const picks = useQuery(() => api.products({ categoryId: category.id }), [category.id]);
  const top = picks.data?.slice(0, columns * 3);

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: layout.gutter, paddingBottom: spacing.xl, gap: spacing.lg }}>
      <View style={{ gap: spacing.xxs }}>
        <Text variant="displaySm" accessibilityRole="header">
          {category.name}
        </Text>
        <Text variant="bodySm" color="muted" style={{ maxWidth: 420 }}>
          {category.blurb}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: spacing.base }}>
        {category.subcategories.map((sub) => {
          const sample = productsInCategory(category.id, sub.id)[0];
          return (
            <Tap key={sub.id} feedback="scale" onPress={() => router.push(`/category/${category.id}?sub=${sub.id}`)} label={sub.name} style={{ width: tile, gap: 6 }}>
              <Photo imageKey={sample?.image ?? category.image} categoryId={category.id} width={tile} aspectRatio={4 / 3} />
              <Text variant="titleSm" numberOfLines={2}>
                {sub.name}
              </Text>
            </Tap>
          );
        })}
      </View>

      <Tap
        onPress={() => router.push(`/category/${category.id}`)}
        hitSlop={0}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline }}
      >
        <Text variant="titleSm" style={{ flex: 1 }} numberOfLines={2}>
          See all in {category.name}
        </Text>
        <Icon name="CaretRight" size={18} color={colors.ink} weight="bold" />
      </Tap>

      {picks.status === 'error' ? (
        <ErrorState error={picks.error} onRetry={picks.refetch} fill={false} />
      ) : !top || top.length > 0 ? (
        <View style={{ gap: spacing.md }}>
          <SubHeading>Top picks</SubHeading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: spacing.lg }}>
            {top ? top.map((product) => <ProductTile key={product.id} product={product} width={tile} />) : Array.from({ length: columns * 2 }, (_, i) => <ProductCardSkeleton key={i} width={tile} />)}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

function PaneSkeleton() {
  const { columns, gap, tile } = usePaneColumns();
  return (
    <View style={{ flex: 1, padding: layout.gutter, gap: spacing.lg }} accessibilityLabel="Loading categories">
      <View style={{ gap: spacing.sm }}>
        <Skeleton width="60%" height={20} />
        <Skeleton width="85%" height={14} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {Array.from({ length: columns * 2 }, (_, i) => (
          <View key={i} style={{ width: tile, gap: 6 }}>
            <Skeleton width={tile} height={Math.round(tile * 0.75)} radius={radius.md} />
            <Skeleton width="70%" height={12} />
          </View>
        ))}
      </View>
    </View>
  );
}
