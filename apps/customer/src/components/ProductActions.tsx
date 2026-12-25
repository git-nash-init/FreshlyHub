import { discountPercent, formatPrice, type Product } from '@freshlyhub/core';
import { AddButton, DealTag, Photo, ProductCard, ProductCardSkeleton, Row, Sheet, Text, layout, spacing, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';

interface ProductActions {
  /** Open the product page. */
  open: (product: Product) => void;
  /** Open the pack-size chooser for products sold in several sizes. */
  options: (product: Product) => void;
  /** Register a back-in-stock alert. */
  notify: (product: Product) => void;
}

const Ctx = createContext<ProductActions>({ open: () => {}, options: () => {}, notify: () => {} });
export const useProductActions = () => use(Ctx);

/** One place that knows what tapping a product, its ADD button or "Notify me" does, for every list in the app. */
export function ProductActionsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [chooser, setChooser] = useState<Product | null>(null);
  const actions = useMemo<ProductActions>(
    () => ({
      open: (product) => router.push(`/product/${product.id}`),
      options: (product) => setChooser(product),
      notify: (product) => toast(`We will tell you when ${product.name} is back in stock.`, { tone: 'success' }),
    }),
    [router, toast],
  );
  return (
    <Ctx value={actions}>
      {children}
      <Sheet visible={!!chooser} onClose={() => setChooser(null)} title={chooser?.name}>
        {chooser ? (
          <View style={{ gap: spacing.md }}>
            {chooser.variants.map((variant) => (
              <Row key={variant.id} gap="md" style={{ opacity: variant.inStock ? 1 : 0.55 }}>
                <Photo imageKey={chooser.image} categoryId={chooser.categoryId} width={56} radius={10} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleMd">{variant.label}</Text>
                  <Row gap="sm">
                    <Text variant="price">{formatPrice(variant.price)}</Text>
                    {variant.mrp > variant.price ? (
                      <Text variant="captionSm" color="muted" strike>
                        {formatPrice(variant.mrp)}
                      </Text>
                    ) : null}
                    <DealTag percent={discountPercent(variant)} />
                  </Row>
                </View>
                <AddButton product={chooser} variant={variant} onNotify={actions.notify} />
              </Row>
            ))}
          </View>
        ) : null}
      </Sheet>
    </Ctx>
  );
}

/** ProductCard already wired to the app's product actions. Use this everywhere instead of the bare card. */
export function ProductTile({ product, width }: { product: Product; width?: number }) {
  const actions = useProductActions();
  return <ProductCard product={product} width={width} onPress={actions.open} onOptions={actions.options} onNotify={actions.notify} />;
}

/** Horizontal rail of products. Shows skeletons while `products` is undefined. */
export function ProductRail({ products, cardWidth = 148 }: { products: Product[] | undefined; cardWidth?: number }) {
  if (!products) {
    return (
      <Row gap="md" style={{ paddingHorizontal: layout.gutter }}>
        {[0, 1, 2].map((i) => (
          <ProductCardSkeleton key={i} width={cardWidth} />
        ))}
      </Row>
    );
  }
  return (
    <FlatList
      horizontal
      data={products}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <ProductTile product={item} width={cardWidth} />}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: spacing.md, paddingBottom: spacing.xs }}
      initialNumToRender={4}
      windowSize={5}
    />
  );
}

/** Number of grid columns for the current width: 2 on phones, 3 on large phones in landscape, 4 on tablets. */
export function useGridColumns() {
  const { width } = useWindowDimensions();
  return width >= 900 ? 4 : width >= 600 ? 3 : 2;
}

/** Vertical grid of products for list screens. Pass `header` for filters and counts above the grid. */
export function ProductGrid({ products, header, footer, empty, onRefresh, refreshing, bottomInset = 0 }: { products: Product[] | undefined; header?: ReactNode; footer?: ReactNode; empty?: ReactNode; onRefresh?: () => void; refreshing?: boolean; bottomInset?: number }) {
  const columns = useGridColumns();
  if (!products) {
    return (
      <View>
        {header}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: layout.gutter, gap: spacing.md }}>
          {Array.from({ length: columns * 3 }, (_, i) => (
            <View key={i} style={{ width: `${100 / columns - 3}%` }}>
              <ProductCardSkeleton />
            </View>
          ))}
        </View>
      </View>
    );
  }
  return (
    <FlatList
      key={columns}
      data={products}
      numColumns={columns}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => (
        <View style={{ flex: 1 / columns, maxWidth: `${100 / columns}%`, paddingHorizontal: spacing.sm - 2, paddingBottom: spacing.lg }}>
          <ProductTile product={item} />
        </View>
      )}
      ListHeaderComponent={<>{header}</>}
      ListFooterComponent={<>{footer}</>}
      ListEmptyComponent={<>{empty}</>}
      contentContainerStyle={{ paddingHorizontal: layout.gutter - (spacing.sm - 2), paddingBottom: spacing.xl + bottomInset, flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      onRefresh={onRefresh}
      refreshing={!!refreshing}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={8}
    />
  );
}
