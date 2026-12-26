import { ORDER_STATUS_LABEL, formatDateTime, formatPrice, getStore, isActiveOrder, isSeedOrder, pluralize, useOrder, type Order } from '@freshlyhub/core';
import { Button, Card, Icon, IconButton, ListRow, Row, Screen, Text, Timeline, layout, radius, shadow, spacing, useTheme } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useEffect, useMemo } from 'react';
import { BackHandler, View } from 'react-native';
import { STORE_POINT, planTrackingRide, trackingPin } from '@/components/buy/geo';
import { MiniMap } from '@/components/MiniMap';
import { DeliveryCodeCard, OrderMissing, RiderCard, useNow, useReorder } from '@/components/orders/OrderParts';
import { buildTimeline, canCancel, cancelRefundAmount, riderFor, statusLine } from '@/components/orders/orderMeta';

/** How long the demo keeps an order "on the way" (see useOrderSimulation). The rider crosses the map in this time. */
const RIDE_MS = 45000;

/** Minutes of the promised time that are spent riding. */
const rideMinutes = (order: Order) => Math.max(2, Math.round(order.etaMin * 0.6));

/**
 * How long the ride from the store takes. Orders placed in the app are delivered by the demo simulation
 * 45 seconds after the rider leaves. The sample orders are not moved, so their ride takes the minutes their ETA promises.
 */
const rideMs = (order: Order) => (isSeedOrder(order.id) ? rideMinutes(order) * 60000 : RIDE_MS);

/** Where the rider is along the route (0 to 1) and how many minutes are left. */
function progressOf(order: Order, now: number): { progress: number; minutes: number } {
  const rideMin = rideMinutes(order);
  if (order.status === 'out_for_delivery') {
    const leftAt = order.timeline.find((entry) => entry.status === 'out_for_delivery')?.at;
    // Never quite arrives on the map until the order is marked delivered.
    const progress = leftAt ? Math.max(0, Math.min(0.94, (now - new Date(leftAt).getTime()) / rideMs(order))) : 0;
    return { progress, minutes: Math.max(1, Math.ceil((1 - progress) * rideMin)) };
  }
  if (order.status === 'delivered') return { progress: 1, minutes: 0 };
  const beforeLeaving = order.status === 'placed' ? order.etaMin : order.status === 'confirmed' ? order.etaMin - 1 : order.etaMin - 2;
  return { progress: 0, minutes: Math.max(rideMin + 1, beforeLeaving) };
}

export default function TrackOrderScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const reorder = useReorder();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const order = useOrder(id);
  const live = !!order && isActiveOrder(order.status);
  const now = useNow(live);

  // Reached straight from "Order placed", there is nothing to go back to: send the Android back button to the orders list.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (router.canGoBack()) return false;
      router.replace('/(tabs)/orders');
      return true;
    });
    return () => sub.remove();
  }, [router]);

  if (!order) return <OrderMissing title="Track order" />;

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/orders'));
  // Opened from the order page: going "to the order" is simply going back.
  const openDetails = () => (from === 'detail' && router.canGoBack() ? router.back() : router.push(`/order/${order.id}`));
  const help = <IconButton icon="Headset" label="Get help with this order" onPress={() => router.push({ pathname: '/support/new', params: { orderId: order.id } })} size={44} />;
  const summary = (
    <ListRow icon="Receipt" title="Order details" subtitle={`${pluralize(order.items.length, 'item')}, ${formatPrice(order.bill.total + order.bill.walletUsed)}`} onPress={openDetails} divider={false} />
  );

  if (order.status === 'delivered') {
    return (
      <Screen title="Track order" subtitle={order.number} onBack={leave} right={help}>
        <Outcome
          icon="CheckCircle"
          tone="good"
          title="Delivered"
          body={order.deliveredAt ? `Your order arrived on ${formatDateTime(order.deliveredAt)}.` : 'Your order has arrived.'}
        >
          {order.rating ? (
            <Text variant="bodySm" color="muted" align="center">
              Thanks for rating this order.
            </Text>
          ) : (
            <Button title="Rate order" icon="Star" onPress={() => router.push(`/order/${order.id}/rate`)} />
          )}
          <Button title="Order again" variant="secondary" icon="ArrowClockwise" onPress={() => reorder(order)} />
        </Outcome>
        {summary}
      </Screen>
    );
  }

  if (!live) {
    const refunded = cancelRefundAmount(order);
    return (
      <Screen title="Track order" subtitle={order.number} onBack={leave} right={help}>
        <Outcome
          icon="XCircle"
          tone="bad"
          title={order.status === 'cancelled' ? 'This order was cancelled' : ORDER_STATUS_LABEL[order.status]}
          body={`${statusLine(order)}${order.status === 'cancelled' && refunded > 0 ? ` ${formatPrice(refunded)} was returned to your wallet.` : ''}`}
        >
          <Button title="Order again" icon="ArrowClockwise" onPress={() => reorder(order)} />
        </Outcome>
        {summary}
      </Screen>
    );
  }

  const { minutes } = progressOf(order, now);
  const rider = riderFor(order);
  const store = getStore(order.storeId);
  const onTheWay = order.status === 'out_for_delivery';
  const waitingForSlot = order.slot.type === 'scheduled' && !onTheWay;

  return (
    <Screen title="Track order" subtitle={order.number} onBack={leave} right={help}>
      <View>
        <RideMap order={order} />
        <View style={[{ position: 'absolute', left: spacing.md, bottom: spacing.md, backgroundColor: colors.canvas, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 5 }, shadow]}>
          <Text variant="badge" color="body">
            Map preview, not live GPS
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, gap: spacing.lg }}>
        <View style={{ gap: spacing.xs }}>
          <Row gap="sm" justify="space-between" align="flex-end">
            <View style={{ flex: 1 }} accessible accessibilityLabel={waitingForSlot ? `Scheduled for ${order.slot.label}` : `Arriving in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`}>
              <Text variant="caption" color="muted">
                {waitingForSlot ? 'Scheduled for' : 'Arriving in'}
              </Text>
              {waitingForSlot ? (
                <Text variant="displayLg">{order.slot.label}</Text>
              ) : (
                <Text variant="etaDisplay" color="primary">
                  {minutes} min
                </Text>
              )}
            </View>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={onTheWay ? 'Moped' : 'Package'} size={26} color={colors.primary} weight="fill" />
            </View>
          </Row>
          {/* The status changes a few times per order; the minutes change every few seconds, so only the status is announced. */}
          <View accessibilityLiveRegion="polite">
            <Text variant="titleMd">{ORDER_STATUS_LABEL[order.status]}</Text>
            <Text variant="bodySm" color="body">
              {statusLine(order)}
            </Text>
          </View>
        </View>

        {rider ? (
          <RiderCard order={order} rider={rider} contact />
        ) : (
          <Card>
            <Row gap="md">
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="Moped" size={24} color={colors.muted} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="titleMd">Delivery partner not assigned yet</Text>
                <Text variant="bodySm" color="muted">
                  You will see who is bringing your order once {store?.name ?? 'the store'} has packed it.
                </Text>
              </View>
            </Row>
          </Card>
        )}

        <DeliveryCodeCard code={order.deliveryOtp} />

        <Card>
          <Timeline steps={buildTimeline(order)} />
        </Card>
      </View>

      <View style={{ paddingTop: spacing.sm }}>
        {summary}
        {canCancel(order) ? (
          <ListRow icon="XCircle" title="Cancel order" subtitle="Free until the order leaves the store" danger onPress={() => router.push(`/order/${order.id}/cancel`)} divider={false} />
        ) : null}
      </View>
    </Screen>
  );
}

/** Replaces the map once there is nothing left to track. */
function Outcome({ icon, tone, title, body, children }: { icon: string; tone: 'good' | 'bad'; title: string; body: string; children?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: layout.gutter, paddingTop: spacing.xxl, paddingBottom: spacing.lg, gap: spacing.sm }}>
      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: tone === 'good' ? colors.primaryTint : colors.errorTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
        <Icon name={icon} size={44} color={tone === 'good' ? colors.primary : colors.error} weight="fill" />
      </View>
      <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: spacing.sm }}>
        <Text variant="displayXl" align="center" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="bodyMd" color="body" align="center" style={{ maxWidth: 320 }}>
          {body}
        </Text>
      </View>
      <View style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.base }}>{children}</View>
    </View>
  );
}

/** The map with the delivery bike. The bike waits at the store until the order leaves, then rides the route. */
function RideMap({ order }: { order: Order }) {
  const { lat, lng } = order.address;
  const pin = useMemo(() => trackingPin({ lat, lng }), [lat, lng]);
  const seconds = rideMs(order) / 1000;
  const plan = useMemo(() => planTrackingRide(STORE_POINT, pin, seconds), [pin, seconds]);
  const leftAt = order.status === 'out_for_delivery' ? order.timeline.find((entry) => entry.status === 'out_for_delivery')?.at : undefined;
  return <MiniMap height={300} radius={0} store={STORE_POINT} pin={pin} route ride={{ plan, startedAt: leftAt ? new Date(leftAt).getTime() : undefined }} />;
}
