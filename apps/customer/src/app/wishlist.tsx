import { getProduct, useCartStore, useWishlistStore } from '@freshlyhub/core';
import { Button, EmptyState, Row, Screen, Text, layout, spacing, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { ProductGrid } from '@/components/ProductActions';

export default function WishlistScreen() {
  const router = useRouter();
  const toast = useToast();
  const ids = useWishlistStore((s) => s.ids);
  const cartLines = useCartStore((s) => s.lines);
  const addToCart = useCartStore((s) => s.add);

  const products = ids.flatMap((id) => getProduct(id) ?? []);
  const inStock = products.filter((p) => p.variants.some((v) => v.inStock));
  const soldOut = products.length - inStock.length;
  const notInCart = inStock.filter((p) => !cartLines.some((l) => l.productId === p.id));

  const addAll = () => {
    if (notInCart.length === 0) return toast('Everything in stock here is already in your cart.', { action: { label: 'View cart', onPress: () => router.push('/cart') } });
    for (const product of notInCart) addToCart(product.id);
    const added = `${notInCart.length} ${notInCart.length === 1 ? 'item' : 'items'} added to your cart.`;
    toast(soldOut > 0 ? `${added} ${soldOut} out of stock ${soldOut === 1 ? 'was' : 'were'} skipped.` : added, {
      tone: 'success',
      action: { label: 'View cart', onPress: () => router.push('/cart') },
    });
  };

  return (
    <Screen title="Wishlist" subtitle={products.length ? `${products.length} saved` : undefined} scroll={false}>
      <ProductGrid
        products={products}
        header={
          products.length > 0 ? (
            <Row gap="md" style={{ paddingHorizontal: spacing.sm - 2, paddingTop: spacing.sm, paddingBottom: spacing.base }}>
              <View style={{ flex: 1 }}>
                <Text variant="bodySm" color="muted">
                  {inStock.length === products.length ? 'All in stock today.' : `${inStock.length} of ${products.length} in stock today.`}
                </Text>
              </View>
              <Button title="Add all to cart" icon="Basket" size="sm" variant="secondary" onPress={addAll} disabled={inStock.length === 0} />
            </Row>
          ) : null
        }
        empty={
          <EmptyState
            icon="Heart"
            title="Nothing saved yet"
            body="Tap the heart on a product to keep it here for next time."
            actionLabel="Browse categories"
            onAction={() => router.push('/(tabs)/categories')}
          />
        }
        bottomInset={layout.gutter}
      />
    </Screen>
  );
}
