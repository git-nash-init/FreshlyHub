import React, { useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { isSafeUrl } from '@freshlyhub/shared';
import type { Product } from '@freshlyhub/shared';
import { useFreshly, useSafeHaptics, nativeFonts } from '../hooks/useFreshly';
import { FhIcon } from './FhIcon';

export interface ProductCardProps {
  product: Product;
  width?: number;
  compact?: boolean;
  onPress?: () => void;
}

/**
 * Blinkit/Zepto-grade native ProductCard with:
 * - Safe image fallback (Lite Mode / network error -> fallbackColor + fallbackLabel)
 * - Veg/Non-veg square dietary mark (no emoji)
 * - Wishlist heart toggle
 * - Instant morphing ADD -> [- qty +] stepper with Animated.spring detent & haptics
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  width,
  compact = false,
  onPress,
}) => {
  const router = useRouter();
  const { state, store, colors, radii, formatPrice, t } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();
  const [imgFailed, setImgFailed] = useState(false);

  const springScale = useRef(new Animated.Value(1)).current;

  const variant = product.variants[0];
  const price = variant?.price ?? product.price;
  const mrp = Math.max(variant?.mrp ?? product.mrp, price);
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : product.discountPct;
  const stock = variant?.stock ?? product.stock;
  const isOutOfStock = stock <= 0;

  const qty = store.getProductQty(product.id, variant?.id);
  const isWishlisted = state.wishlistIds.includes(product.id);
  const isRestockRequested = state.restockRequestIds.includes(product.id);
  const showPhoto = !state.liteMode && !imgFailed && isSafeUrl(product.imageUrl);

  const pulseStepper = () => {
    Animated.sequence([
      Animated.spring(springScale, {
        toValue: 0.92,
        speed: 40,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.spring(springScale, {
        toValue: 1,
        speed: 28,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleOpen = () => {
    if (onPress) {
      onPress();
      return;
    }
    router.push(`/product/${product.id}`);
  };

  const handleAdd = () => {
    const ok = store.addToCart(product.id, variant?.id, 1);
    if (ok) {
      triggerSuccess();
      pulseStepper();
    }
  };

  const handleInc = () => {
    const ok = store.addToCart(product.id, variant?.id, 1);
    if (ok) {
      triggerLight();
      pulseStepper();
    }
  };

  const handleDec = () => {
    store.decrementCartItem(product.id, variant?.id);
    triggerLight();
    pulseStepper();
  };

  const handleWishlist = () => {
    triggerLight();
    store.toggleWishlist(product.id);
  };

  const handleNotify = () => {
    triggerLight();
    store.requestRestock(product.id);
  };

  const imgHeight = compact ? 96 : 122;

  return (
    <Pressable
      onPress={handleOpen}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(price)}`}
      style={({ pressed }) => [
        styles.card,
        {
          width: width ?? undefined,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          opacity: pressed ? 0.96 : 1,
        },
      ]}
    >
      {/* Image / Safe Color Tile */}
      <View
        style={[
          styles.mediaWrap,
          {
            height: imgHeight,
            borderRadius: radii.sm,
            backgroundColor: product.fallbackColor,
          },
        ]}
      >
        {showPhoto ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <View style={styles.fallbackTile}>
            <FhIcon
              name={product.productType === 'digital' ? 'doc-legal' : 'leaf'}
              size={24}
              color="#141A16"
            />
            <Text numberOfLines={2} style={styles.fallbackLabel}>
              {product.fallbackLabel}
            </Text>
          </View>
        )}

        {/* Top-left Discount or Freshness Pill */}
        {discountPct > 0 ? (
          <View
            style={[
              styles.discountTag,
              { backgroundColor: colors.vermilion, borderRadius: radii.xs },
            ]}
          >
            <Text style={[styles.discountText, { color: colors.inkOnAccent }]}>
              {discountPct}% OFF
            </Text>
          </View>
        ) : (
          <View
            style={[
              styles.freshTag,
              { backgroundColor: colors.forest, borderRadius: radii.xs },
            ]}
          >
            <Text numberOfLines={1} style={[styles.discountText, { color: colors.inkOnDark }]}>
              {product.freshnessTag}
            </Text>
          </View>
        )}

        {/* Top-right Wishlist Button */}
        <Pressable
          onPress={handleWishlist}
          hitSlop={8}
          accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          style={[
            styles.wishBtn,
            { backgroundColor: 'rgba(253, 252, 249, 0.9)', borderRadius: radii.pill },
          ]}
        >
          <FhIcon
            name="heart"
            size={14}
            color={isWishlisted ? colors.vermilion : '#3A443D'}
            fill={isWishlisted ? colors.vermilion : 'none'}
          />
        </Pressable>

        {/* Bottom-left Veg/Non-Veg Dietary Square */}
        <View
          style={[
            styles.dietSquare,
            { borderColor: product.isVeg ? '#2D8A56' : '#B42A26' },
          ]}
        >
          <View
            style={[
              styles.dietDot,
              { backgroundColor: product.isVeg ? '#2D8A56' : '#B42A26' },
            ]}
          />
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text
          numberOfLines={1}
          style={[styles.unit, { color: colors.inkMuted }]}
        >
          {variant?.unitWeight ?? product.unitLabel}
        </Text>
        <Text
          numberOfLines={2}
          style={[
            styles.name,
            { color: colors.ink, minHeight: compact ? 32 : 36 },
          ]}
        >
          {product.name}
        </Text>

        {/* Freshness Micro Row */}
        {!compact && (
          <View style={styles.metaRow}>
            <FhIcon name="star" size={11} color={colors.gold} fill={colors.gold} />
            <Text style={[styles.ratingText, { color: colors.inkSecondary }]}>
              {product.rating.toFixed(1)}
            </Text>
            <Text numberOfLines={1} style={[styles.originText, { color: colors.inkSubtle }]}>
              {product.freshnessTag}
            </Text>
          </View>
        )}

        {/* Price + Morphing Stepper */}
        <View style={styles.footer}>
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

          <Animated.View style={{ transform: [{ scale: springScale }] }}>
            {isOutOfStock ? (
              <Pressable
                onPress={handleNotify}
                style={[
                  styles.notifyBtn,
                  {
                    borderColor: isRestockRequested ? colors.leaf : colors.borderStrong,
                    backgroundColor: isRestockRequested ? colors.leafSoft : colors.surfaceRaised,
                    borderRadius: radii.sm,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.notifyText,
                    { color: isRestockRequested ? colors.leaf : colors.inkSecondary },
                  ]}
                >
                  {isRestockRequested ? t.home.notified : t.home.notifyMe}
                </Text>
              </Pressable>
            ) : qty > 0 ? (
              <View
                style={[
                  styles.stepper,
                  { backgroundColor: colors.forest, borderRadius: radii.sm },
                ]}
              >
                <Pressable
                  onPress={handleDec}
                  hitSlop={6}
                  accessibilityLabel="Decrease quantity"
                  style={styles.stepTouch}
                >
                  <FhIcon name="minus" size={14} color={colors.inkOnDark} strokeWidth={2.3} />
                </Pressable>
                <Text style={[styles.qtyText, { color: colors.inkOnDark }]}>{qty}</Text>
                <Pressable
                  onPress={handleInc}
                  hitSlop={6}
                  accessibilityLabel="Increase quantity"
                  style={styles.stepTouch}
                >
                  <FhIcon name="plus" size={14} color={colors.inkOnDark} strokeWidth={2.3} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={handleAdd}
                accessibilityLabel={`Add ${product.name} to basket`}
                style={({ pressed }) => [
                  styles.addBtn,
                  {
                    backgroundColor: pressed ? colors.forest : colors.forestSoft,
                    borderColor: colors.forest,
                    borderRadius: radii.sm,
                  },
                ]}
              >
                {({ pressed }) => (
                  <Text
                    style={[
                      styles.addText,
                      { color: pressed ? colors.inkOnDark : colors.forest },
                    ]}
                  >
                    {t.home.add}
                  </Text>
                )}
              </Pressable>
            )}
          </Animated.View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 8,
    marginBottom: 12,
  },
  mediaWrap: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackTile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  fallbackLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 11,
    fontWeight: '700',
    color: '#141A16',
    textAlign: 'center',
  },
  discountTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: '72%',
  },
  freshTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: '72%',
  },
  discountText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  wishBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dietSquare: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    width: 14,
    height: 14,
    borderWidth: 1.4,
    borderRadius: 3,
    backgroundColor: '#FDFCF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dietDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  body: {
    paddingTop: 8,
    gap: 3,
  },
  unit: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '600',
  },
  name: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  ratingText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  originText: {
    fontFamily: nativeFonts.body,
    fontSize: 10.5,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 4,
  },
  price: {
    fontFamily: nativeFonts.mono,
    fontSize: 14.5,
    fontWeight: '700',
  },
  mrp: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    borderWidth: 1,
    minWidth: 58,
    height: 32,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    paddingHorizontal: 3,
    minWidth: 74,
    justifyContent: 'space-between',
  },
  stepTouch: {
    width: 24,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '700',
    minWidth: 18,
    textAlign: 'center',
  },
  notifyBtn: {
    borderWidth: 1,
    height: 30,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifyText: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    fontWeight: '700',
  },
});
