import {
  API_ERROR_COPY, ApiError, ORDER_STATUS_LABEL, formatPhone, formatPrice, pluralize, useAppStore, useChatStore, useOrderStore, useQuery,
  type Order, type OrderItem, type Rider,
} from '@freshlyhub/core';
import { Avatar, Badge, Button, Card, EmptyState, Icon, Photo, Rating, Row, Screen, Tap, Text, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { STATUS_TONE, vehicleText } from './orderMeta';

/** A clock that ticks while `active`, for countdowns and the moving rider. */
export function useNow(active = true, everyMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [active, everyMs]);
  return now;
}

/**
 * Orders live in the on-device store today. This stands in for the request that
 * will refresh them, so the Orders tab already has its loading, offline and error states.
 */
export function useOrdersSync() {
  return useQuery(
    () =>
      new Promise<true>((resolve, reject) => {
        const mode = useAppStore.getState().networkMode;
        setTimeout(() => {
          if (mode === 'offline') reject(new ApiError('offline', API_ERROR_COPY.offline.body));
          else if (mode === 'error') reject(new ApiError('server', API_ERROR_COPY.server.body));
          else resolve(true);
        }, mode === 'slow' ? 2600 : 380);
      }),
    [],
  );
}

/** "Order again": puts an old order's items in the cart and says exactly what happened. */
export function useReorder() {
  const router = useRouter();
  const toast = useToast();
  const reorder = useOrderStore((s) => s.reorder);
  return (order: Order) => {
    const skipped = reorder(order.id);
    const added = order.items.length - skipped;
    if (added === 0) return toast('None of these items are in stock right now. Nothing was added to your cart.', { tone: 'error' });
    const message = skipped
      ? `${pluralize(added, 'item')} added. ${pluralize(skipped, 'item')} ${skipped === 1 ? 'is' : 'are'} out of stock and ${skipped === 1 ? 'was' : 'were'} left out.`
      : `${pluralize(added, 'item')} added to your cart.`;
    toast(message, { tone: 'success', action: { label: 'View cart', onPress: () => router.push('/cart') } });
  };
}

/** Call or message the delivery partner for an order. */
export function useRiderContact(order: Order, rider: Rider | undefined) {
  const router = useRouter();
  const toast = useToast();
  const open = useChatStore((s) => s.open);
  return {
    call: async () => {
      if (!rider) return;
      try {
        await Linking.openURL(`tel:+91${rider.phone}`);
      } catch {
        toast(`We could not open the phone app. You can call ${rider.name} on ${formatPhone(rider.phone)}.`, { tone: 'error' });
      }
    },
    chat: () => {
      if (!rider) return;
      const existing = useChatStore.getState().threads.find((t) => t.with === 'rider' && t.orderId === order.id);
      const threadId = existing?.id ?? open({ id: `chat-rider-${order.id}`, with: 'rider', title: rider.name, subtitle: `Delivery partner, order ${order.number}`, orderId: order.id });
      router.push(`/chat/${threadId}`);
    },
  };
}

export function OrderStatusBadge({ order }: { order: Order }) {
  return <Badge label={ORDER_STATUS_LABEL[order.status]} tone={STATUS_TONE[order.status]} />;
}

/** Shown by every order screen when the id in the link matches nothing. */
export function OrderMissing({ title = 'Order' }: { title?: string }) {
  const router = useRouter();
  return (
    <Screen title={title}>
      <EmptyState
        icon="Receipt"
        title="We could not find this order"
        body="It may belong to another account, or the link is out of date."
        actionLabel="See your orders"
        onAction={() => router.replace('/(tabs)/orders')}
      />
    </Screen>
  );
}

/** One purchased item: photo, name, pack, quantity and what it cost. */
export function OrderItemRow({ item, divider, onPress }: { item: OrderItem; divider?: boolean; onPress?: () => void }) {
  const { colors } = useTheme();
  const total = item.price * item.qty;
  const body = (
    <Row gap="md" style={{ paddingVertical: spacing.md - 2, borderTopWidth: divider ? 1 : 0, borderTopColor: colors.hairlineSoft }}>
      <Photo imageKey={item.image} width={48} radius={radius.sm + 2} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="titleSm" numberOfLines={2}>
          {item.name}
        </Text>
        <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
          {item.variantLabel}, {item.qty} {'\u00d7'} {formatPrice(item.price)}
        </Text>
      </View>
      <Text variant="price">{formatPrice(total)}</Text>
    </Row>
  );
  if (!onPress) return body;
  return (
    <Tap feedback="none" hitSlop={0} onPress={onPress} label={`${item.name}, ${item.variantLabel}, quantity ${item.qty}, ${formatPrice(total)}`}>
      {body}
    </Tap>
  );
}

/** The delivery partner, with Call and Chat while the order is still on its way. */
export function RiderCard({ order, rider, contact }: { order: Order; rider: Rider; contact?: boolean }) {
  const { call, chat } = useRiderContact(order, rider);
  return (
    <Card>
      <Row gap="md">
        <Avatar name={rider.name} color={rider.avatarColor} size={48} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="titleMd">{rider.name}</Text>
          <Text variant="captionSm" color="muted">
            Delivery partner, {vehicleText(rider)}
          </Text>
          <Rating value={rider.rating} count={rider.deliveries} />
        </View>
      </Row>
      {contact ? (
        <Row gap="md" style={{ marginTop: spacing.md }}>
          <Button title="Call" icon="Phone" variant="secondary" size="sm" block onPress={call} style={{ flex: 1 }} />
          <Button title="Chat" icon="ChatCircleDots" variant="secondary" size="sm" block onPress={chat} style={{ flex: 1 }} />
        </Row>
      ) : null}
    </Card>
  );
}

/** The four-digit code the rider asks for at the door. */
export function DeliveryCodeCard({ code }: { code: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Delivery code ${code.split('').join(' ')}. Share this code with the rider only at your door.`}
      style={{ borderRadius: radius.md, backgroundColor: colors.primaryTint, padding: spacing.base, flexDirection: 'row', alignItems: 'center', gap: spacing.base }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Row gap="xs">
          <Icon name="ShieldCheck" size={16} color={colors.primary} weight="fill" />
          <Text variant="titleSm" color="primary">
            Delivery code
          </Text>
        </Row>
        <Text variant="bodySm" color="body">
          Share this code with the rider only at your door.
        </Text>
      </View>
      <Row gap="xs">
        {code.split('').map((digit, i) => (
          <View key={i} style={{ width: 34, height: 44, borderRadius: radius.sm, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="displayLg" style={{ fontVariant: ['tabular-nums'] }}>
              {digit}
            </Text>
          </View>
        ))}
      </Row>
    </View>
  );
}

/** Tap a star to rate from 1 to 5. Stars are ink, as everywhere in the app. */
export function StarInput({ value, onChange, label }: { value: number; onChange: (stars: number) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="xs" accessibilityRole="radiogroup" accessibilityLabel={label}>
      {[1, 2, 3, 4, 5].map((stars) => (
        <Tap
          key={stars}
          feedback="scale"
          haptics="select"
          hitSlop={0}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === stars }}
          label={`${stars} ${stars === 1 ? 'star' : 'stars'}`}
          onPress={() => onChange(stars)}
          style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="Star" size={34} color={stars <= value ? colors.star : colors.borderStrong} weight={stars <= value ? 'fill' : 'regular'} />
        </Tap>
      ))}
    </Row>
  );
}
