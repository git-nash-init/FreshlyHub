import { api, formatDate, formatPrice, pluralize, useCartStore, useQuery, type Coupon } from '@freshlyhub/core';
import { Badge, Button, EmptyState, ErrorState, Icon, Row, Screen, Skeleton, Text, layout, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';
import { StaleNotice, useListBottomInset } from '@/components/browse/layout';
import { CartBar } from '@/components/CartBar';

const CELL_PAD = spacing.sm;
const isExpired = (coupon: Coupon) => new Date(`${coupon.expiresAt}T23:59:59`).getTime() < Date.now();

/** Offers and coupons: every code, what it needs, and a way to copy it or put it on the cart. */
export default function OffersScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const columns = width >= 760 ? 2 : 1;
  const bottomInset = useListBottomInset();
  const coupons = useQuery(() => api.coupons(), []);
  const list = coupons.data ? [...coupons.data].sort((a, b) => Number(isExpired(a)) - Number(isExpired(b))) : undefined;
  const cell = { width: `${100 / columns}%` as const, paddingHorizontal: CELL_PAD, paddingBottom: spacing.base };

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Offers and coupons" onRefresh={coupons.refetch} refreshing={coupons.isRefreshing} contentStyle={{ paddingBottom: spacing.xl + bottomInset }}>
        {coupons.status === 'error' ? (
          <ErrorState error={coupons.error} onRetry={coupons.refetch} />
        ) : list && list.length === 0 ? (
          <EmptyState icon="Ticket" title="No coupons right now" body="New offers show up here first. Prices on the deals page are already marked down." actionLabel="See deals" onAction={() => router.push('/deals')} />
        ) : (
          <>
            {list ? <StaleNotice error={coupons.error} onRetry={coupons.refetch} /> : null}
            <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.base }}>
              {list ? (
                <Text variant="bodySm" color="muted" style={{ maxWidth: 520 }}>
                  {pluralize(list.length, 'coupon')}. One coupon works per order. Apply it here or enter the code in your cart.
                </Text>
              ) : (
                <Skeleton width="80%" height={14} />
              )}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: layout.gutter - CELL_PAD }}>
              {list
                ? list.map((coupon) => (
                    <View key={coupon.code} style={cell}>
                      <CouponTicket coupon={coupon} />
                    </View>
                  ))
                : Array.from({ length: columns * 3 }, (_, i) => (
                    <View key={i} style={cell}>
                      <Skeleton height={228} radius={radius.md} />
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

const NOTCH = 16;

/** A coupon drawn as a ticket: the offer above the perforation, the code and actions on the stub below. */
function CouponTicket({ coupon }: { coupon: Coupon }) {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const applied = useCartStore((s) => s.couponCode === coupon.code);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const expired = isExpired(coupon);

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(coupon.code);
      toast('Code copied', { tone: 'success' });
    } catch {
      toast(`We could not copy the code. It is ${coupon.code}.`, { tone: 'error' });
    }
  };
  const apply = () => {
    const result = applyCoupon(coupon.code);
    if (!result.ok) return toast(result.reason ?? `${coupon.code} cannot be used on this cart.`, { tone: 'error' });
    toast(result.freeDelivery ? `${coupon.code} applied. Delivery is free on this order.` : `${coupon.code} applied. You save ${formatPrice(result.discount)}.`, {
      tone: 'success',
      action: { label: 'View cart', onPress: () => router.push('/cart') },
    });
  };
  const remove = () => {
    removeCoupon();
    toast(`${coupon.code} removed from your cart.`);
  };

  return (
    <View style={{ borderRadius: radius.md, backgroundColor: colors.surfaceSoft, opacity: expired ? 0.6 : 1 }}>
      <Row gap="md" align="flex-start" style={{ padding: spacing.base, paddingBottom: spacing.md }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.deal, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={coupon.type === 'free_delivery' ? 'Moped' : 'SealPercent'} size={24} color={colors.dealInk} weight="fill" />
        </View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text variant="titleMd" accessibilityRole="header">
            {coupon.title}
          </Text>
          <Text variant="bodySm" color="body">
            {coupon.description}
          </Text>
          <Text variant="captionSm" color="muted">
            Minimum order {formatPrice(coupon.minOrder)}
          </Text>
          <Text variant="captionSm" color={expired ? 'error' : 'muted'}>
            {expired ? `Expired on ${formatDate(coupon.expiresAt)}` : `Valid till ${formatDate(coupon.expiresAt)}`}
          </Text>
          {coupon.firstOrderOnly || applied ? (
            <Row gap="sm" wrap style={{ marginTop: spacing.xxs }}>
              {coupon.firstOrderOnly ? <Badge label="First order only" tone="info" /> : null}
              {applied ? <Badge label="Applied to your cart" tone="success" icon="CheckCircle" /> : null}
            </Row>
          ) : null}
        </View>
      </Row>

      <View style={{ height: NOTCH, justifyContent: 'center' }}>
        <View style={{ marginHorizontal: NOTCH, flexDirection: 'row', justifyContent: 'space-between', overflow: 'hidden' }}>
          {Array.from({ length: 28 }, (_, i) => (
            <View key={i} style={{ width: 5, height: 2, borderRadius: 1, backgroundColor: colors.borderStrong }} />
          ))}
        </View>
        <View style={{ position: 'absolute', left: -NOTCH / 2, width: NOTCH, height: NOTCH, borderRadius: NOTCH / 2, backgroundColor: colors.canvas }} />
        <View style={{ position: 'absolute', right: -NOTCH / 2, width: NOTCH, height: NOTCH, borderRadius: NOTCH / 2, backgroundColor: colors.canvas }} />
      </View>

      <View style={{ padding: spacing.base, paddingTop: spacing.md, gap: spacing.md }}>
        <Row gap="md">
          <View accessible accessibilityLabel={`Coupon code ${coupon.code}`} style={{ flex: 1, height: 40, borderRadius: radius.sm, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderStrong, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md }}>
            <Text variant="titleMd" numberOfLines={1} selectable style={{ letterSpacing: 1.2 }}>
              {coupon.code}
            </Text>
          </View>
          <Button title="Copy code" variant="secondary" size="sm" icon="Copy" onPress={copy} />
        </Row>
        {applied ? (
          <Button title="Remove from cart" variant="secondary" size="sm" block onPress={remove} />
        ) : (
          <Button title="Apply to cart" size="sm" block disabled={expired} onPress={apply} />
        )}
      </View>
    </View>
  );
}
