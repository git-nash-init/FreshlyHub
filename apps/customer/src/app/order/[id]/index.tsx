import {
  ORDER_STATUS_LABEL, PAYMENT_LABELS, formatDateTime, formatPhone, formatPrice, getProduct, getStore, isActiveOrder, pluralize, useAppStore,
  useOrder, useT, type Order,
} from '@freshlyhub/core';
import { Badge, Button, Card, Icon, InlineNotice, KeyValue, ListRow, Screen, Text, Timeline, Row, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { addressText, addressTitle } from '@/components/buy/address';
import { BillCard } from '@/components/buy/BillCard';
import { Section } from '@/components/buy/parts';
import { OrderItemRow, OrderMissing, RiderCard, useReorder } from '@/components/orders/OrderParts';
import {
  REFUND_STATUS, STATUS_ICON, SUBSTITUTION_LABEL, billTotalLabel, buildTimeline, canCancel, cancelRefundAmount, paymentStatusText,
  refundEligibility, riderFor, statusLine,
} from '@/components/orders/orderMeta';

export default function OrderDetailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const reorder = useReorder();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const offline = useAppStore((s) => s.networkMode === 'offline');

  if (!order) return <OrderMissing />;

  const live = isActiveOrder(order.status);
  const rider = riderFor(order);
  const store = getStore(order.storeId);
  const refund = refundEligibility(order);
  const delivered = order.status === 'delivered';
  const hasInvoice = delivered || order.status === 'refunded';
  const good = order.status === 'out_for_delivery' || delivered;
  const base = `/order/${order.id}`;

  return (
    <Screen
      title={`Order ${order.number}`}
      subtitle={`Placed ${formatDateTime(order.placedAt)}`}
      footer={
        live ? (
          <Button title={t('orders.track')} icon="MapTrifold" onPress={() => router.push({ pathname: `${base}/track`, params: { from: 'detail' } })} />
        ) : (
          <Button title={t('orders.reorder')} icon="ArrowClockwise" onPress={() => reorder(order)} />
        )
      }
    >
      <View style={{ gap: spacing.xl, paddingTop: spacing.sm }}>
        {offline ? (
          <View style={{ paddingHorizontal: layout.gutter }}>
            <InlineNotice tone="warning" icon="WifiSlash" text={t('state.offline')} />
          </View>
        ) : null}

        {/* Status */}
        <View style={{ paddingHorizontal: layout.gutter, gap: spacing.base }}>
          <Row gap="md" align="flex-start">
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: order.status === 'cancelled' ? colors.errorTint : good ? colors.primaryTint : colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={STATUS_ICON[order.status]} size={24} color={order.status === 'cancelled' ? colors.error : good ? colors.primary : colors.ink} weight="fill" />
            </View>
            <View style={{ flex: 1, gap: 2 }} accessibilityLiveRegion="polite">
              <Text variant="displayLg" accessibilityRole="header">
                {ORDER_STATUS_LABEL[order.status]}
              </Text>
              <Text variant="bodySm" color="body">
                {statusLine(order)}
              </Text>
              {order.status === 'cancelled' && cancelRefundAmount(order) > 0 ? (
                <Text variant="bodySm" color="primary" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatPrice(cancelRefundAmount(order))} was returned to your wallet.
                </Text>
              ) : null}
            </View>
          </Row>
          <Card>
            <Timeline steps={buildTimeline(order)} />
          </Card>
        </View>

        {order.refund ? <RefundCard order={order} /> : null}

        {rider ? (
          <Section title="Delivery partner">
            <RiderCard order={order} rider={rider} contact={live} />
          </Section>
        ) : null}

        <Section title={`${pluralize(order.items.length, 'item')} from ${store?.name ?? 'FreshlyHub'}`}>
          <Card padding={spacing.md}>
            {order.items.map((item, i) => (
              <OrderItemRow
                key={`${item.productId}-${item.variantId}`}
                item={item}
                divider={i > 0}
                onPress={getProduct(item.productId) ? () => router.push(`/product/${item.productId}`) : undefined}
              />
            ))}
          </Card>
        </Section>

        <Section title="Bill and payment">
          <BillCard bill={order.bill} couponCode={order.couponCode} totalLabel={billTotalLabel(order)} />
          <Card>
            <KeyValue label="Payment method" value={PAYMENT_LABELS[order.payment.method]} />
            <KeyValue label="Payment status" value={paymentStatusText(order)} tone={order.payment.status === 'paid' ? 'success' : 'default'} />
            {order.payment.reference ? <KeyValue label="Reference" value={order.payment.reference} /> : null}
          </Card>
        </Section>

        <Section title="Delivery">
          <Card>
            <View style={{ gap: spacing.md }}>
              <Fact icon="MapPin" label="Delivery address">
                {`${addressTitle(order.address)}\n`}
                {addressText(order.address)}
                {order.address.landmark ? `\nLandmark: ${order.address.landmark}` : ''}
                {`\n${order.address.name}, ${formatPhone(order.address.phone)}`}
              </Fact>
              <Fact icon="Clock" label="Delivery time">
                {order.slot.type === 'scheduled' ? order.slot.label : `Instant, about ${order.etaMin} min`}
              </Fact>
              <Fact icon="NotePencil" label="Instructions">
                {order.instructions.length > 0 ? order.instructions.join(', ') : 'None given'}
                {order.note ? `\nNote: ${order.note}` : ''}
              </Fact>
              <Fact icon="Swap" label="If an item runs out">
                {SUBSTITUTION_LABEL[order.substitution]}
              </Fact>
            </View>
          </Card>
        </Section>

        {/* Actions */}
        <View>
          <Text variant="displaySm" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.xs }}>
            More
          </Text>
          {delivered && !order.rating ? <ListRow icon="Star" title="Rate order" subtitle="Takes a few seconds and earns 10 points" onPress={() => router.push(`${base}/rate`)} /> : null}
          {order.rating ? <ListRow icon="Star" title="Your rating" subtitle={`Items ${order.rating.items} of 5, delivery ${order.rating.delivery} of 5`} onPress={() => router.push(`${base}/rate`)} /> : null}
          {delivered && refund.ok ? <ListRow icon="ArrowsClockwise" title="Request a refund" subtitle="For missing, damaged or wrong items" onPress={() => router.push(`${base}/refund`)} /> : null}
          {delivered && !refund.ok && !order.refund ? <ListRow icon="ArrowsClockwise" title="Refund window closed" subtitle={refund.reason} chevron={false} /> : null}
          {live ? <ListRow icon="ArrowClockwise" title={t('orders.reorder')} subtitle="Add these items to your cart" onPress={() => reorder(order)} /> : null}
          {hasInvoice ? <ListRow icon="DownloadSimple" title="Download invoice" onPress={() => router.push(`${base}/invoice`)} /> : null}
          <ListRow icon="Headset" title="Get help" subtitle="Message support about this order" onPress={() => router.push({ pathname: '/support/new', params: { orderId: order.id } })} divider={canCancel(order)} />
          {canCancel(order) ? <ListRow icon="XCircle" title="Cancel order" subtitle="Free until the order leaves the store" danger onPress={() => router.push(`${base}/cancel`)} divider={false} /> : null}
          {order.status === 'out_for_delivery' ? (
            <Text variant="captionSm" color="muted" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm }}>
              This order has left the store, so it can no longer be cancelled.
            </Text>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

function Fact({ icon, label, children }: { icon: string; label: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Row gap="md" align="flex-start">
      <Icon name={icon} size={20} color={colors.muted} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="captionSm" color="muted">
          {label}
        </Text>
        <Text variant="bodySm">{children}</Text>
      </View>
    </Row>
  );
}

function RefundCard({ order }: { order: Order }) {
  const refund = order.refund;
  if (!refund) return null;
  const status = REFUND_STATUS[refund.status];
  return (
    <Section title="Refund request">
      <Card>
        <View style={{ gap: spacing.sm }} accessibilityLiveRegion="polite">
          <Row justify="space-between" gap="sm">
            <Badge label={status.label} tone={status.tone} />
            <Text variant="priceLg">{formatPrice(refund.amount)}</Text>
          </Row>
          <Text variant="bodySm" color="body">
            {refund.resolutionNote ?? status.detail}
          </Text>
          {refund.note ? (
            <Text variant="bodySm" color="muted">
              You wrote: {refund.note}
            </Text>
          ) : null}
        </View>
        <View style={{ marginTop: spacing.sm }}>
          <KeyValue label="Reason" value={refund.reason} />
          {refund.photos.length > 0 ? <KeyValue label="Photos attached" value={String(refund.photos.length)} /> : null}
          <KeyValue label="Requested" value={formatDateTime(refund.requestedAt)} />
        </View>
      </Card>
    </Section>
  );
}
