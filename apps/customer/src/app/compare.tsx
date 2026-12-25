import { MAX_COMPARE, getBrand, getProduct, getStore, useWishlistStore, type Product } from '@freshlyhub/core';
import { AddButton, Button, EmptyState, IconButton, InlineNotice, Photo, Price, Rating, Screen, Tap, Text, layout, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useProductActions } from '@/components/ProductActions';

const GAP = spacing.md;

export default function CompareScreen() {
  const router = useRouter();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const actions = useProductActions();
  const ids = useWishlistStore((s) => s.compareIds);
  const toggleCompare = useWishlistStore((s) => s.toggleCompare);
  const clearCompare = useWishlistStore((s) => s.clearCompare);
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.set(e.contentOffset.x);
  });

  const products = ids.flatMap((id) => getProduct(id) ?? []);
  const browse = () => router.push('/(tabs)/categories');

  if (products.length === 0) {
    return (
      <Screen title="Compare">
        <EmptyState
          icon="Scales"
          title="Nothing to compare yet"
          body={`Open a product and choose Compare to add it here. You can line up ${MAX_COMPARE} products side by side.`}
          actionLabel="Browse categories"
          onAction={browse}
        />
      </Screen>
    );
  }

  // Two columns fill a phone; a third scrolls in from the right. Wider screens fit all three.
  const available = width - layout.gutter * 2;
  const column = Math.max(148, Math.min(220, (available - GAP * (Math.min(products.length, 2) - 1)) / Math.min(products.length, 2)));
  const tableWidth = column * products.length + GAP * (products.length - 1);
  const highlightLabels = [...new Set(products.flatMap((p) => p.highlights.map((h) => h.label)))];

  const remove = (product: Product) => {
    toggleCompare(product.id);
    toast(`${product.name} removed from comparison.`, { action: { label: 'Undo', onPress: () => void toggleCompare(product.id) } });
  };

  const cells = (render: (product: Product) => ReactNode) => (
    <View style={{ flexDirection: 'row', gap: GAP, alignItems: 'stretch' }}>
      {products.map((product) => (
        <View key={product.id} style={{ width: column }}>
          {render(product)}
        </View>
      ))}
    </View>
  );

  return (
    <Screen
      title="Compare"
      subtitle={`${products.length} of ${MAX_COMPARE} products`}
      right={<Button title="Clear all" variant="ghost" size="sm" onPress={clearCompare} />}
    >
      {products.length === 1 ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.md }}>
          <InlineNotice tone="info" text="Add one more product to see them side by side." actionLabel="Browse" onAction={browse} />
        </View>
      ) : null}

      <Animated.ScrollView horizontal onScroll={onScroll} scrollEventThrottle={16} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.base }}>
        <View style={{ width: tableWidth }}>
          {cells((product) => {
            const soldOut = !product.variants.some((v) => v.inStock);
            return (
              <View style={{ gap: spacing.sm }}>
                <View>
                  <Tap feedback="none" onPress={() => actions.open(product)} label={`${product.name}. Open product`}>
                    <Photo imageKey={product.image} categoryId={product.categoryId} dimmed={soldOut} />
                  </Tap>
                  <View style={{ position: 'absolute', top: 6, right: 6 }}>
                    <IconButton icon="X" label={`Remove ${product.name} from comparison`} variant="floating" size={32} weight="bold" onPress={() => remove(product)} />
                  </View>
                </View>
                <Text variant="titleSm" numberOfLines={2} style={{ minHeight: 36 }}>
                  {product.name}
                </Text>
              </View>
            );
          })}

          <Band label="Price by pack size" scrollX={scrollX} />
          {cells((product) => (
            <View style={{ gap: spacing.sm }}>
              {product.variants.map((variant) => (
                <View key={variant.id} style={{ gap: 2, opacity: variant.inStock ? 1 : 0.55 }}>
                  <Text variant="captionSm" color="muted">
                    {variant.label}
                    {variant.inStock ? '' : ' (out of stock)'}
                  </Text>
                  <Price price={variant.price} mrp={variant.mrp} />
                </View>
              ))}
            </View>
          ))}

          <Band label="Rating" scrollX={scrollX} />
          {cells((product) =>
            product.rating ? (
              <Rating value={product.rating} count={product.ratingCount} size={13} />
            ) : (
              <Text variant="bodySm" color="muted">
                No ratings yet
              </Text>
            ),
          )}

          <Band label="Brand" scrollX={scrollX} />
          {cells((product) => {
            const brand = getBrand(product.brandId);
            return (
              <View style={{ gap: 2 }}>
                <Text variant="bodySm">{brand?.name ?? 'Not listed'}</Text>
                {brand?.origin ? (
                  <Text variant="captionSm" color="muted">
                    {brand.origin}
                  </Text>
                ) : null}
              </View>
            );
          })}

          <Band label="Sold by" scrollX={scrollX} />
          {cells((product) => {
            const store = getStore(product.storeId);
            return (
              <View style={{ gap: 2 }}>
                <Text variant="bodySm">{store?.name ?? 'FreshlyHub'}</Text>
                {store ? (
                  <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
                    Delivers in about {store.etaMin} min
                  </Text>
                ) : null}
              </View>
            );
          })}

          {highlightLabels.map((label) => (
            <View key={label}>
              <Band label={label} scrollX={scrollX} />
              {cells((product) => {
                const value = product.highlights.find((h) => h.label === label)?.value;
                return (
                  <Text variant="bodySm" color={value ? 'ink' : 'muted'}>
                    {value ?? 'Not listed'}
                  </Text>
                );
              })}
            </View>
          ))}

          <View style={{ height: spacing.lg }} />
          {cells((product) => (
            <AddButton product={product} size="lg" onOptions={actions.options} onNotify={actions.notify} />
          ))}
        </View>
      </Animated.ScrollView>

      {products.length < MAX_COMPARE ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.md }}>
          <Button title="Add another product" variant="secondary" icon="Plus" onPress={browse} />
        </View>
      ) : null}
    </Screen>
  );
}

/** Row heading that stays at the left edge while the table scrolls sideways. */
function Band({ label, scrollX }: { label: string; scrollX: SharedValue<number> }) {
  const { colors } = useTheme();
  const pinned = useAnimatedStyle(() => ({ transform: [{ translateX: Math.max(0, scrollX.get()) }] }));
  return (
    <View style={{ backgroundColor: colors.surfaceSoft, borderRadius: radius.sm, marginTop: spacing.base, marginBottom: spacing.sm }}>
      <Animated.View style={[{ alignSelf: 'flex-start', paddingHorizontal: spacing.sm + 2, paddingVertical: spacing.xs + 2 }, pinned]}>
        <Text variant="caption" color="body" accessibilityRole="header">
          {label}
        </Text>
      </Animated.View>
    </View>
  );
}
