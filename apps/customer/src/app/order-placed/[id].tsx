import { DEFAULT_SETTINGS, PAYMENT_LABELS, formatPrice, getStore, pluralize, useOrder } from '@freshlyhub/core';
import { Button, Card, Icon, KeyValue, Row, Screen, Text, haptic, spacing, useTheme } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import Animated, { Easing, FadeIn, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { DeliveryCodeCard, OrderMissing } from '@/components/orders/OrderParts';

/** The order went through. Says when it arrives, what the door code is for, and where to go next. */
export default function OrderPlacedScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const reduced = useReducedMotion();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);

  useEffect(() => {
    haptic('success');
  }, []);

  // Checkout is gone from the stack by now, so the Android back button goes home instead of closing the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.replace('/(tabs)');
      return true;
    });
    return () => sub.remove();
  }, [router]);

  if (!order) return <OrderMissing title="Order placed" />;

  const store = getStore(order.storeId);
  const points = Math.round(order.bill.itemTotal * DEFAULT_SETTINGS.pointsPerRupee);
  const scheduled = order.slot.type === 'scheduled';
  const cod = order.payment.method === 'cod';

  return (
    <Screen
      bare
      padded
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button title="Track order" icon="MapTrifold" onPress={() => router.replace(`/order/${order.id}/track`)} />
          <Button title="Keep shopping" variant="ghost" onPress={() => router.replace('/(tabs)')} />
        </View>
      }
    >
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xxl, paddingBottom: spacing.lg }} accessibilityLiveRegion="polite">
        <Animated.View
          entering={reduced ? FadeIn.duration(200) : ZoomIn.duration(440).easing(Easing.out(Easing.back(1.8)))}
          style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}
        >
          <Icon name="Check" size={44} color={colors.onPrimary} weight="bold" />
        </Animated.View>
        <Text variant="displayXl" align="center" accessibilityRole="header">
          Order placed
        </Text>
        <Text variant="bodyMd" color="muted" align="center" style={{ fontVariant: ['tabular-nums'] }}>
          {order.number}, {pluralize(order.items.length, 'item')} from {store?.name ?? 'FreshlyHub'}
        </Text>
      </View>

      <View style={{ gap: spacing.base }}>
        <Card>
          <View accessible accessibilityLabel={scheduled ? `Scheduled for ${order.slot.label}` : `Arriving in about ${order.etaMin} minutes`} style={{ alignItems: 'center', gap: 2 }}>
            <Text variant="caption" color="muted">
              {scheduled ? 'Scheduled for' : 'Arriving in about'}
            </Text>
            {scheduled ? (
              <Text variant="displayLg" align="center">
                {order.slot.label}
              </Text>
            ) : (
              <Text variant="etaDisplay" color="primary">
                {order.etaMin} min
              </Text>
            )}
            <Text variant="bodySm" color="body" align="center" numberOfLines={2} style={{ marginTop: spacing.xs }}>
              To {order.address.line1}, {order.address.area}
            </Text>
          </View>
        </Card>

        <DeliveryCodeCard code={order.deliveryOtp} />

        <Card>
          <KeyValue
            label={cod ? 'To pay on delivery' : 'Paid'}
            hint={order.bill.walletUsed > 0 ? `${formatPrice(order.bill.walletUsed)} more was paid from your wallet balance` : undefined}
            value={`${formatPrice(order.bill.total)}, ${PAYMENT_LABELS[order.payment.method]}`}
          />
          {order.bill.totalSavings > 0 ? <KeyValue label="You saved" value={formatPrice(order.bill.totalSavings)} tone="success" /> : null}
          {points > 0 ? (
            <Row gap="sm" style={{ marginTop: spacing.sm, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairlineSoft }}>
              <Icon name="Coins" size={20} color={colors.primary} weight="fill" />
              <Text variant="bodySm" color="body" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
                You earned {pluralize(points, 'point')} on this order. Every 100 points convert to {formatPrice(DEFAULT_SETTINGS.rupeesPerHundredPoints)} of wallet money.
              </Text>
            </Row>
          ) : null}
        </Card>
      </View>
    </Screen>
  );
}
