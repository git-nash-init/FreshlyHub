import { api, pluralize, productsByBrand, useQuery, type Brand } from '@freshlyhub/core';
import { Badge, EmptyState, ErrorState, IconButton, Screen, Skeleton, Tap, Text, layout, radius, spacing } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { BrandMark } from '@/components/browse/BrandMark';
import { StaleNotice, useListBottomInset } from '@/components/browse/layout';
import { CartBar } from '@/components/CartBar';
import { useGridColumns } from '@/components/ProductActions';

const CELL_PAD = spacing.sm - 2;

/** Brand directory: every brand we stock, local producers first. */
export default function BrandsScreen() {
  const router = useRouter();
  const columns = useGridColumns();
  const bottomInset = useListBottomInset();
  const brands = useQuery(() => api.brands(), []);
  const sorted = brands.data ? [...brands.data].sort((a, b) => Number(b.isLocal) - Number(a.isLocal) || a.name.localeCompare(b.name)) : undefined;
  const cell = { width: `${100 / columns}%` as const, paddingHorizontal: CELL_PAD, paddingBottom: spacing.lg };

  return (
    <View style={{ flex: 1 }}>
      <Screen
        title="Brands"
        right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}
        onRefresh={brands.refetch}
        refreshing={brands.isRefreshing}
        contentStyle={{ paddingBottom: spacing.xl + bottomInset }}
      >
        {brands.status === 'error' ? (
          <ErrorState error={brands.error} onRetry={brands.refetch} />
        ) : sorted && sorted.length === 0 ? (
          <EmptyState icon="Tag" title="No brands to show yet" body="Products are still on the shelves. Browse them by category instead." actionLabel="Browse categories" onAction={() => router.replace('/(tabs)/categories')} />
        ) : (
          <>
            {sorted ? <StaleNotice error={brands.error} onRetry={brands.refetch} /> : null}
            {sorted ? (
              <Text variant="caption" color="muted" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
                {pluralize(sorted.length, 'brand')}
              </Text>
            ) : (
              <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
                <Skeleton width={72} height={14} />
              </View>
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: layout.gutter - CELL_PAD }}>
              {sorted
                ? sorted.map((brand) => (
                    <View key={brand.id} style={cell}>
                      <BrandCard brand={brand} onPress={() => router.push(`/brand/${brand.id}`)} />
                    </View>
                  ))
                : Array.from({ length: columns * 3 }, (_, i) => (
                    <View key={i} style={[cell, { gap: spacing.sm }]}>
                      <Skeleton height={88} radius={radius.md} />
                      <Skeleton width="70%" height={14} />
                      <Skeleton width="45%" height={12} />
                    </View>
                  ))}
            </View>
          </>
        )}
      </Screen>
      <CartBar />
    </View>
  );
}

function BrandCard({ brand, onPress }: { brand: Brand; onPress: () => void }) {
  const count = productsByBrand(brand.id).length;
  return (
    <Tap feedback="scale" onPress={onPress} label={`${brand.name}, ${brand.origin}, ${pluralize(count, 'product')}`} style={{ gap: spacing.sm }}>
      <View>
        <BrandMark name={brand.name} />
        {brand.isLocal ? (
          <View style={{ position: 'absolute', top: 8, left: 8 }}>
            <Badge label="From Assam" tone="success" />
          </View>
        ) : null}
      </View>
      <View style={{ gap: 2 }}>
        <Text variant="titleSm" numberOfLines={1}>
          {brand.name}
        </Text>
        <Text variant="captionSm" color="muted" numberOfLines={1}>
          {brand.origin}
        </Text>
        <Text variant="captionSm" color="muted">
          {pluralize(count, 'product')}
        </Text>
      </View>
    </Tap>
  );
}
