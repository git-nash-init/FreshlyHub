import { getBrand } from '@freshlyhub/core';
import { Badge, EmptyState, IconButton, Row, Screen, Text, layout, spacing } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { BrandMark } from '@/components/browse/BrandMark';
import { ProductListView } from '@/components/browse/ProductListView';

/** Everything we stock from one brand. */
export default function BrandScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const brand = getBrand(id);

  if (!brand) {
    return (
      <Screen title="Brand" scroll={false}>
        <EmptyState icon="Tag" title="We could not find this brand" body="It may no longer be stocked. The full list is on the brands page." actionLabel="See all brands" onAction={() => router.replace('/brands')} />
      </Screen>
    );
  }

  return (
    <Screen title={brand.name} scroll={false} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
      <ProductListView
        base={{ brandIds: [brand.id] }}
        hideBrands
        intro={
          <Row gap="md" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.md }}>
            <BrandMark name={brand.name} width={72} height={72} size={24} />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Text variant="displaySm" accessibilityRole="header" numberOfLines={2}>
                {brand.name}
              </Text>
              <Text variant="bodySm" color="muted">
                {brand.isLocal ? `Made in ${brand.origin}` : `From ${brand.origin}`}
              </Text>
              {brand.isLocal ? <Badge label="Local producer" tone="success" icon="Leaf" /> : null}
            </View>
          </Row>
        }
        empty={
          <EmptyState
            icon="Basket"
            title={`Nothing from ${brand.name} right now`}
            body="Their products are out of stock today. Other brands are on the shelves."
            actionLabel="See all brands"
            onAction={() => router.replace('/brands')}
            fill={false}
          />
        }
      />
    </Screen>
  );
}
