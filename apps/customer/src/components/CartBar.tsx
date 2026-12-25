import { formatPrice, getProduct, useCartBill, useCartStore, useT } from '@freshlyhub/core';
import { Icon, Photo, Row, Tap, Text, layout, radius, shadow, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Height the bar takes up when visible, for screens that need to pad their scroll content. */
export const CART_BAR_SPACE = layout.cartBarHeight + spacing.md;

/** True when there is something in the cart, i.e. the floating bar is showing. */
export const useCartBarVisible = () => useCartStore((s) => s.lines.length > 0);

/**
 * The floating cart bar. It appears the moment the first item is added and stays
 * within thumb reach on every browsing screen.
 * `docked` renders it in normal flow (inside the tab bar); otherwise it floats over the screen bottom.
 */
export function CartBar({ docked }: { docked?: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const t = useT();
  const lines = useCartStore((s) => s.lines);
  const bill = useCartBill();
  if (lines.length === 0) return null;
  const thumbs = lines.slice(-3).reverse();
  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(140)}
      pointerEvents="box-none"
      style={docked ? { paddingHorizontal: spacing.md, paddingBottom: spacing.sm } : { position: 'absolute', left: spacing.md, right: spacing.md, bottom: Math.max(insets.bottom, spacing.md) }}
    >
      <Tap
        feedback="scale"
        haptics="light"
        onPress={() => router.push('/cart')}
        label={`View cart, ${bill.itemCount} ${bill.itemCount === 1 ? 'item' : 'items'}, ${formatPrice(bill.itemTotal)}`}
        style={[{ height: layout.cartBarHeight, borderRadius: radius.lg, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.sm, paddingRight: spacing.base }, shadow]}
      >
        <Row style={{ marginRight: spacing.md }}>
          {thumbs.map((line, i) => {
            const product = getProduct(line.productId);
            return (
              <View key={`${line.productId}-${line.variantId}`} style={{ marginLeft: i === 0 ? 0 : -14, borderRadius: 12, borderWidth: 2, borderColor: colors.primary }}>
                <Photo imageKey={product?.image ?? ''} categoryId={product?.categoryId} width={36} radius={10} />
              </View>
            );
          })}
        </Row>
        <View style={{ flex: 1 }}>
          <Text variant="titleSm" color="onPrimary">
            {bill.itemCount === 1 ? t('cart.item') : t('cart.items', { count: bill.itemCount })}
          </Text>
          <Text variant="captionSm" color="onPrimary" style={{ opacity: 0.85, fontVariant: ['tabular-nums'] }}>
            {formatPrice(bill.itemTotal)}
            {bill.productSavings > 0 ? `  saved ${formatPrice(bill.productSavings)}` : ''}
          </Text>
        </View>
        <Text variant="buttonMd" color="onPrimary">
          {t('cart.viewCart')}
        </Text>
        <Icon name="CaretRight" size={18} color={colors.onPrimary} weight="bold" />
      </Tap>
    </Animated.View>
  );
}
