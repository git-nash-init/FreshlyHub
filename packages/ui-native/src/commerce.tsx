import { nativeImages } from '@freshlyhub/assets/native';
import {
  CATEGORIES, discountPercent, formatCompact, formatPrice, getProduct, useCartQty, useCartStore, useIsWishlisted, useProductCartQty,
  useWishlistStore, type Product, type ProductVariant,
} from '@freshlyhub/core';
import { brand } from '@freshlyhub/tokens';
import { Image } from 'expo-image';
import { memo, useEffect } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Icon } from './icons';
import { DietMark, Row, Tap, Text, haptic } from './primitives';
import { motion, radius, shadow, spacing, type, useTheme } from './theme';

/** Soft backdrop per category, used behind photos and for items that have no photo yet. */
const CATEGORY_TINT: Record<string, string> = {
  'fruits-vegetables': '#E8F3E4', 'fish-seafood': '#E3EEF4', 'meat-eggs': '#F7E9E4', 'dairy-bakery': '#FBF3DD', 'rice-atta-dal': '#F3EEDF',
  'oil-masala': '#FBE9DA', 'snacks-drinks': '#F6E6EE', 'tea-coffee': '#EEE6DA', 'assam-specials': '#E4F1EA', 'home-care': '#E6EAF6',
};

export interface PhotoProps {
  /** Image key from @freshlyhub/assets (a product id, `cat-…`, `banner-…`, `store-…`). */
  imageKey: string;
  /** Category id, used to tint the placeholder and pick its icon. */
  categoryId?: string;
  /** What the photo shows, for screen readers. Omit for decorative photos. */
  alt?: string;
  radius?: number;
  aspectRatio?: number;
  width?: DimensionValue;
  height?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  /** Dim the photo (out-of-stock items). */
  dimmed?: boolean;
}

/** A catalogue photo. Falls back to a tinted tile with the category icon when no photo exists. */
export function Photo({ imageKey, categoryId, alt, radius: r = radius.md, aspectRatio = 1, width, height, style, dimmed }: PhotoProps) {
  const { colors, isDark } = useTheme();
  const source = nativeImages[imageKey];
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const tint = isDark ? colors.surfaceStrong : ((categoryId && CATEGORY_TINT[categoryId]) ?? colors.surfaceSoft);
  return (
    <View
      accessible={!!alt}
      accessibilityRole={alt ? 'image' : undefined}
      accessibilityLabel={alt}
      style={[{ width, height, aspectRatio: height ? undefined : aspectRatio, borderRadius: r, backgroundColor: tint, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {source ? (
        <Image source={source} style={{ width: '100%', height: '100%', opacity: dimmed ? 0.45 : 1 }} contentFit="cover" transition={160} recyclingKey={imageKey} />
      ) : (
        <Icon name={category?.icon ?? 'Package'} size={36} color={isDark ? colors.mutedSoft : '#8A968E'} weight="duotone" />
      )}
    </View>
  );
}

export function Price({ price, mrp, size = 'md' }: { price: number; mrp?: number; size?: 'md' | 'lg' }) {
  return (
    <Row gap="xs" align="baseline" accessibilityLabel={mrp && mrp > price ? `${formatPrice(price)}, was ${formatPrice(mrp)}` : formatPrice(price)}>
      <Text variant={size === 'lg' ? 'priceLg' : 'price'}>{formatPrice(price)}</Text>
      {mrp && mrp > price ? (
        <Text variant={size === 'lg' ? 'bodySm' : 'captionSm'} color="muted" strike style={{ fontVariant: ['tabular-nums'] }}>
          {formatPrice(mrp)}
        </Text>
      ) : null}
    </Row>
  );
}

export function Rating({ value, count, size = 12 }: { value: number; count?: number; size?: number }) {
  const { colors } = useTheme();
  if (!value) return null;
  return (
    <Row gap="xxs" accessibilityLabel={`Rated ${value.toFixed(1)} out of 5${count ? ` by ${count} people` : ''}`}>
      <Icon name="Star" size={size} color={colors.star} weight="fill" />
      <Text variant="captionSm" color="body" style={{ fontSize: size, lineHeight: size + 4, fontFamily: type('caption').fontFamily }}>
        {value.toFixed(1)}
      </Text>
      {count ? (
        <Text variant="captionSm" color="muted" style={{ fontSize: size, lineHeight: size + 4 }}>
          ({formatCompact(count)})
        </Text>
      ) : null}
    </Row>
  );
}

/** Turmeric tag for discounts. Turmeric is reserved for deals and appears nowhere else. */
export function DealTag({ percent, label }: { percent?: number; label?: string }) {
  if (!label && (!percent || percent < 5)) return null;
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: brand.turmeric, paddingHorizontal: 6, paddingVertical: 3, borderRadius: radius.xs + 2 }}>
      <Text variant="badge" style={{ color: brand.turmericInk }}>
        {label ?? `${percent}% off`}
      </Text>
    </View>
  );
}

export interface AddButtonProps {
  product: Product;
  /** Variant to add. Defaults to the first one in stock. */
  variant?: ProductVariant;
  size?: 'sm' | 'lg';
  /** For products with several pack sizes: open a chooser instead of adding directly. */
  onOptions?: (product: Product) => void;
  onNotify?: (product: Product) => void;
}

/** ADD turns into a quantity stepper once the item is in the cart. The signature interaction of the app. */
export function AddButton({ product, variant, size = 'sm', onOptions, onNotify }: AddButtonProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const chosen = variant ?? product.variants.find((v) => v.inStock) ?? product.variants[0];
  const hasOptions = !variant && product.variants.length > 1 && !!onOptions;
  const variantQty = useCartQty(product.id, chosen.id);
  const productQty = useProductCartQty(product.id);
  const qty = hasOptions ? productQty : variantQty;
  const setQty = useCartStore((s) => s.setQty);
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  useEffect(() => {
    if (reduced || qty === 0) return;
    scale.set(withSequence(withTiming(1.08, { duration: 70 }), withSpring(1, motion.spring.add)));
  }, [qty, reduced, scale]);

  const height = size === 'lg' ? 48 : 34;
  const width = size === 'lg' ? 132 : 76;
  const r = size === 'lg' ? radius.md : radius.sm + 2;
  const inStock = variant ? variant.inStock : product.variants.some((v) => v.inStock);

  if (!inStock) {
    return (
      <Tap
        label={`Notify me when ${product.name} is back`}
        onPress={() => onNotify?.(product)}
        style={{ height, minWidth: width, paddingHorizontal: spacing.sm, borderRadius: r, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text variant={size === 'lg' ? 'buttonMd' : 'caption'} color="muted">
          Notify me
        </Text>
      </Tap>
    );
  }

  if (qty === 0) {
    return (
      <Tap
        label={`Add ${product.name} to cart`}
        feedback="scale"
        onPress={() => {
          if (hasOptions) return onOptions?.(product);
          haptic('light');
          setQty(product.id, chosen.id, 1);
        }}
        style={[{ height, width, borderRadius: r, borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }, size === 'sm' && shadow]}
      >
        <Text variant={size === 'lg' ? 'buttonMd' : 'buttonSm'} color="primary" style={{ letterSpacing: 0.4 }}>
          ADD
        </Text>
        {hasOptions ? (
          <Text variant="badge" color="primary" style={{ position: 'absolute', bottom: -15, fontSize: 10 }}>
            {product.variants.length} sizes
          </Text>
        ) : null}
      </Tap>
    );
  }

  const step = (delta: number) => {
    if (hasOptions) return onOptions?.(product);
    if (delta > 0 && qty >= product.maxQty) return haptic('error');
    haptic('light');
    setQty(product.id, chosen.id, qty + delta);
  };
  const iconSize = size === 'lg' ? 18 : 14;
  return (
    <Animated.View
      accessibilityRole="adjustable"
      accessibilityLabel={`${product.name} quantity`}
      accessibilityValue={{ text: String(qty) }}
      style={[{ height, width, borderRadius: r, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, size === 'sm' && shadow, style]}
    >
      <Tap label="Remove one" onPress={() => step(-1)} style={{ width: width / 3, height, alignItems: 'center', justifyContent: 'center' }} hitSlop={4}>
        <Icon name={qty === 1 && !hasOptions ? 'Trash' : 'Minus'} size={iconSize} color={colors.onPrimary} weight="bold" />
      </Tap>
      <Text variant={size === 'lg' ? 'buttonMd' : 'buttonSm'} color="onPrimary" style={{ fontVariant: ['tabular-nums'] }}>
        {qty}
      </Text>
      <Tap label="Add one more" onPress={() => step(1)} style={{ width: width / 3, height, alignItems: 'center', justifyContent: 'center', opacity: qty >= product.maxQty && !hasOptions ? 0.4 : 1 }} hitSlop={4}>
        <Icon name="Plus" size={iconSize} color={colors.onPrimary} weight="bold" />
      </Tap>
    </Animated.View>
  );
}

export function WishlistButton({ productId, size = 32 }: { productId: string; size?: number }) {
  const { colors, isDark } = useTheme();
  const on = useIsWishlisted(productId);
  const toggle = useWishlistStore((s) => s.toggle);
  return (
    <Tap
      label={on ? 'Remove from wishlist' : 'Save to wishlist'}
      accessibilityState={{ selected: on }}
      haptics="select"
      onPress={() => toggle(productId)}
      hitSlop={8}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: isDark ? 'rgba(16,19,17,0.8)' : 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name="Heart" size={size * 0.56} color={on ? '#D93B5C' : colors.ink} weight={on ? 'fill' : 'regular'} />
    </Tap>
  );
}

export interface ProductCardProps {
  product: Product;
  onPress?: (product: Product) => void;
  onOptions?: (product: Product) => void;
  onNotify?: (product: Product) => void;
  /** Fixed width for horizontal rails. Leave unset inside grids (the card fills its column). */
  width?: number;
  showWishlist?: boolean;
}

export const ProductCard = memo(function ProductCard({ product, onPress, onOptions, onNotify, width, showWishlist = true }: ProductCardProps) {
  const variant = product.variants.find((v) => v.inStock) ?? product.variants[0];
  const off = discountPercent(variant);
  const soldOut = !product.variants.some((v) => v.inStock);
  return (
    <View style={{ width, flex: width ? undefined : 1 }}>
      <Tap feedback="none" onPress={() => onPress?.(product)} label={`${product.name}, ${variant.label}, ${formatPrice(variant.price)}${soldOut ? ', out of stock' : ''}`}>
        <View>
          <Photo imageKey={product.image} categoryId={product.categoryId} dimmed={soldOut} />
          <View style={{ position: 'absolute', top: 8, left: 8 }}>{soldOut ? <SoldOutTag /> : <DealTag percent={off} />}</View>
        </View>
      </Tap>
      {showWishlist ? (
        <View style={{ position: 'absolute', top: 6, right: 6 }}>
          <WishlistButton productId={product.id} size={30} />
        </View>
      ) : null}
      <View style={{ alignItems: 'flex-end', marginTop: -22, paddingRight: 8, marginBottom: 2 }}>
        <AddButton product={product} onOptions={onOptions} onNotify={onNotify} />
      </View>
      <Tap feedback="none" onPress={() => onPress?.(product)} accessible={false} style={{ gap: 3, paddingTop: 4 }}>
        <Row gap="xs">
          <DietMark diet={product.diet} size={12} />
          <Text variant="captionSm" color="muted" numberOfLines={1} style={{ flex: 1 }}>
            {variant.label}
          </Text>
        </Row>
        <Text variant="titleSm" numberOfLines={2} style={{ minHeight: 36 }}>
          {product.name}
        </Text>
        <Rating value={product.rating} count={product.ratingCount} />
        <Price price={variant.price} mrp={variant.mrp} />
      </Tap>
    </View>
  );
});

function SoldOutTag() {
  const { colors } = useTheme();
  return (
    <View style={{ backgroundColor: colors.ink, paddingHorizontal: 6, paddingVertical: 3, borderRadius: radius.xs + 2 }}>
      <Text variant="badge" color="canvas">
        Out of stock
      </Text>
    </View>
  );
}

/** Compact horizontal row: cart lines, order items, search results. */
export function ProductRow({ productId, variantId, onPress, trailing, onOptions, onNotify }: { productId: string; variantId?: string; onPress?: (product: Product) => void; trailing?: 'add' | 'none'; onOptions?: (product: Product) => void; onNotify?: (product: Product) => void }) {
  const product = getProduct(productId);
  if (!product) return null;
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants.find((v) => v.inStock) ?? product.variants[0];
  return (
    <Row gap="md" style={{ paddingVertical: spacing.md }}>
      <Tap feedback="none" onPress={() => onPress?.(product)} label={product.name} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
        <Photo imageKey={product.image} categoryId={product.categoryId} width={64} radius={radius.sm + 2} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="titleSm" numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="captionSm" color="muted">
            {variant.label}
          </Text>
          <Price price={variant.price} mrp={variant.mrp} />
        </View>
      </Tap>
      {trailing === 'none' ? null : <AddButton product={product} variant={variantId ? variant : undefined} onOptions={onOptions} onNotify={onNotify} />}
    </Row>
  );
}
