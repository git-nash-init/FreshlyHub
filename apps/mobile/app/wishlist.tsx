import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { isSafeUrl } from '@freshlyhub/shared';
import type { Product } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  ProductGridSkeleton,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

export default function WishlistScreen() {
  const router = useRouter();
  const { state, store, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [removeTarget, setRemoveTarget] = useState<Product | null>(null);

  const savedProducts = useMemo(() => {
    const productMap = new Map(state.products.map((p) => [p.id, p]));
    return state.wishlistIds
      .map((id) => productMap.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [state.products, state.wishlistIds]);

  const confirmRemove = () => {
    if (!removeTarget) return;
    triggerLight();
    store.toggleWishlist(removeTarget.id);
    setRemoveTarget(null);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.flexOne}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Wishlist</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {savedProducts.length} saved item{savedProducts.length === 1 ? '' : 's'}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/compare')}
          style={[styles.compareBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="compare" size={16} color={colors.forest} />
          <Text style={[styles.compareText, { color: colors.forest }]}>
            {state.compareIds.length}
          </Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {state.uiStateOverride === 'loading' ? (
          <ProductGridSkeleton count={4} />
        ) : savedProducts.length === 0 ? (
          <EmptyStateView
            icon="heart"
            title="Your wishlist is empty"
            message="Tap the heart icon on any fresh catch, seasonal green, or pantry staple to save it here for quick restocks."
            actionLabel="Browse Fresh Catalog"
            onAction={() => router.push('/(tabs)')}
          />
        ) : (
          <View style={styles.list}>
            {savedProducts.map((product) => {
              const variant = product.variants[0];
              const price = variant?.price ?? product.price;
              const mrp = Math.max(variant?.mrp ?? product.mrp, price);
              const stock = variant?.stock ?? product.stock;
              const isOutOfStock = stock <= 0;
              const qty = store.getProductQty(product.id, variant?.id);
              const isRestockRequested = state.restockRequestIds.includes(product.id);
              const showPhoto =
                !state.liteMode && !failedImages[product.id] && isSafeUrl(product.imageUrl);

              return (
                <View
                  key={product.id}
                  style={[
                    styles.itemCard,
                    { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
                  ]}
                >
                  <Pressable
                    onPress={() => router.push(`/product/${product.id}`)}
                    style={[styles.thumb, { backgroundColor: product.fallbackColor, borderRadius: radii.sm }]}
                  >
                    {showPhoto ? (
                      <Image
                        source={{ uri: product.imageUrl }}
                        style={styles.thumbImg}
                        resizeMode="cover"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                      />
                    ) : (
                      <View style={styles.thumbFallback}>
                        <FhIcon name="leaf" size={20} color="#141A16" />
                        <Text numberOfLines={2} style={styles.thumbLabel}>
                          {product.fallbackLabel}
                        </Text>
                      </View>
                    )}
                  </Pressable>

                  <View style={styles.itemBody}>
                    <View style={styles.itemTop}>
                      <Pressable
                        onPress={() => router.push(`/product/${product.id}`)}
                        style={styles.flexOne}
                      >
                        <Text numberOfLines={2} style={[styles.itemName, { color: colors.ink }]}>
                          {product.name}
                        </Text>
                        <Text style={[styles.itemUnit, { color: colors.inkMuted }]}>
                          {variant?.unitWeight ?? product.unitLabel} | {product.freshnessTag}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setRemoveTarget(product)}
                        hitSlop={8}
                        accessibilityLabel={`Remove ${product.name} from wishlist`}
                        style={styles.removeTouch}
                      >
                        <FhIcon name="trash" size={16} color={colors.inkSubtle} />
                      </Pressable>
                    </View>

                    <View style={styles.stockRow}>
                      <View
                        style={[
                          styles.stockDot,
                          {
                            backgroundColor: isOutOfStock
                              ? colors.danger
                              : stock <= 5
                                ? colors.warning
                                : colors.leaf,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.stockText,
                          {
                            color: isOutOfStock
                              ? colors.danger
                              : stock <= 5
                                ? colors.warning
                                : colors.leaf,
                          },
                        ]}
                      >
                        {isOutOfStock
                          ? 'Out of stock'
                          : stock <= 5
                            ? `Only ${stock} left`
                            : 'In stock today'}
                      </Text>
                    </View>

                    <View style={styles.itemFooter}>
                      <View>
                        <Text style={[styles.price, { color: colors.ink }]}>
                          {formatPrice(price)}
                        </Text>
                        {mrp > price && (
                          <Text style={[styles.mrp, { color: colors.inkSubtle }]}>
                            {formatPrice(mrp)}
                          </Text>
                        )}
                      </View>

                      {isOutOfStock ? (
                        <FhButton
                          label={isRestockRequested ? 'Alert Set' : 'Restock Alert'}
                          variant={isRestockRequested ? 'secondary' : 'accent'}
                          size="sm"
                          icon="bell"
                          onPress={() => {
                            triggerSuccess();
                            store.requestRestock(product.id);
                          }}
                        />
                      ) : qty > 0 ? (
                        <View
                          style={[
                            styles.stepper,
                            { backgroundColor: colors.forest, borderRadius: radii.sm },
                          ]}
                        >
                          <Pressable
                            onPress={() => {
                              triggerLight();
                              store.decrementCartItem(product.id, variant?.id);
                            }}
                            style={styles.stepBtn}
                          >
                            <FhIcon name="minus" size={14} color={colors.inkOnDark} strokeWidth={2.2} />
                          </Pressable>
                          <Text style={[styles.qtyText, { color: colors.inkOnDark }]}>{qty}</Text>
                          <Pressable
                            onPress={() => {
                              triggerLight();
                              store.addToCart(product.id, variant?.id, 1);
                            }}
                            style={styles.stepBtn}
                          >
                            <FhIcon name="plus" size={14} color={colors.inkOnDark} strokeWidth={2.2} />
                          </Pressable>
                        </View>
                      ) : (
                        <Pressable
                          onPress={() => {
                            triggerSuccess();
                            store.addToCart(product.id, variant?.id, 1);
                          }}
                          style={[
                            styles.addBtn,
                            {
                              backgroundColor: colors.forestSoft,
                              borderColor: colors.forest,
                              borderRadius: radii.sm,
                            },
                          ]}
                        >
                          <Text style={[styles.addBtnText, { color: colors.forest }]}>
                            ADD TO CART
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Confirm Remove Sheet */}
      <Modal
        visible={Boolean(removeTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRemoveTarget(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setRemoveTarget(null)} />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl },
            ]}
          >
            <FhIcon name="trash" size={26} color={colors.danger} />
            <Text style={[styles.modalTitle, { color: colors.ink }]}>Remove from wishlist?</Text>
            <Text style={[styles.modalSub, { color: colors.inkMuted }]}>
              {removeTarget?.name} will be removed from your saved list. You can always save it again later.
            </Text>
            <View style={styles.modalBtns}>
              <FhButton
                label="Keep Item"
                variant="secondary"
                onPress={() => setRemoveTarget(null)}
                style={styles.flexOne}
              />
              <FhButton
                label="Remove"
                variant="danger"
                onPress={confirmRemove}
                style={styles.flexOne}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexOne: { flex: 1 },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  compareText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 12,
  },
  list: {
    gap: 10,
  },
  itemCard: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 10,
    gap: 12,
  },
  thumb: {
    width: 88,
    height: 102,
    overflow: 'hidden',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  thumbFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 4,
  },
  thumbLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 10,
    fontWeight: '700',
    color: '#141A16',
    textAlign: 'center',
  },
  itemBody: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 5,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  itemName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  itemUnit: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    marginTop: 2,
  },
  removeTouch: {
    padding: 2,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stockText: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  price: {
    fontFamily: nativeFonts.mono,
    fontSize: 15.5,
    fontWeight: '800',
  },
  mrp: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    borderWidth: 1,
    height: 34,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 34,
    minWidth: 84,
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  stepBtn: {
    width: 26,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: nativeFonts.mono,
    fontSize: 13,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  modalSub: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
});
