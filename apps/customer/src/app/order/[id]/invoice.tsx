import { DEFAULT_SETTINGS, PAYMENT_LABELS, formatDate, formatDateTime, formatPhone, formatPrice, getStore, isActiveOrder, useOrder, type Order } from '@freshlyhub/core';
import { Button, Card, EmptyState, InlineNotice, Row, Screen, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Share, View } from 'react-native';
import { addressText } from '@/components/buy/address';
import { OrderMissing } from '@/components/orders/OrderParts';
import { invoiceNumber, paymentStatusText } from '@/components/orders/orderMeta';

/** Every amount on the invoice, in the order it is printed. Shared by the screen and the text version. */
function totalsOf(order: Order): { label: string; value: string; bold?: boolean }[] {
  const { bill } = order;
  const rows: { label: string; value: string; bold?: boolean }[] = [{ label: 'Item total', value: formatPrice(bill.itemTotal) }];
  rows.push({ label: 'Delivery fee', value: bill.deliveryFeeWaived ? 'Free' : formatPrice(bill.deliveryFee) });
  rows.push({ label: 'Handling fee', value: formatPrice(bill.handlingFee) });
  if (bill.smallCartFee > 0) rows.push({ label: 'Small cart fee', value: formatPrice(bill.smallCartFee) });
  if (bill.couponDiscount > 0) rows.push({ label: `Coupon discount${order.couponCode ? ` (${order.couponCode})` : ''}`, value: `\u2212 ${formatPrice(bill.couponDiscount)}` });
  if (bill.tip > 0) rows.push({ label: 'Tip for delivery partner', value: formatPrice(bill.tip) });
  rows.push({ label: 'Invoice total', value: formatPrice(bill.total + bill.walletUsed), bold: true });
  if (bill.walletUsed > 0) {
    rows.push({ label: 'Paid from wallet balance', value: `\u2212 ${formatPrice(bill.walletUsed)}` });
    rows.push({ label: order.payment.status === 'pending' ? 'Balance to pay on delivery' : `Paid by ${PAYMENT_LABELS[order.payment.method]}`, value: formatPrice(bill.total), bold: true });
  }
  return rows;
}

function invoiceText(order: Order): string {
  const store = getStore(order.storeId);
  const lines = [
    `FreshlyHub invoice ${invoiceNumber(order)}`,
    `Order ${order.number}, placed ${formatDateTime(order.placedAt)}`,
    '',
    `Sold by: ${store ? `${store.name}, ${store.address}` : 'FreshlyHub'}`,
    `Bill to: ${order.address.name}, ${formatPhone(order.address.phone)}`,
    addressText(order.address),
    '',
    'Items',
    ...order.items.map((item) => `${item.qty} \u00d7 ${item.name} (${item.variantLabel}) at ${formatPrice(item.price)}: ${formatPrice(item.price * item.qty)}`),
    '',
    ...totalsOf(order).map((row) => `${row.label}: ${row.value}`),
    '',
    `Payment: ${PAYMENT_LABELS[order.payment.method]}, ${paymentStatusText(order)}${order.payment.reference ? `, reference ${order.payment.reference}` : ''}`,
    'Prices include all applicable taxes.',
  ];
  return lines.join('\n');
}

export default function InvoiceScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const [sharing, setSharing] = useState(false);

  if (!order) return <OrderMissing title="Invoice" />;

  const backToOrder = () => (router.canGoBack() ? router.back() : router.replace(`/order/${order.id}`));

  if (order.status === 'cancelled') {
    return (
      <Screen title="Invoice" subtitle={order.number}>
        <EmptyState icon="FileText" title="There is no invoice for this order" body="It was cancelled before delivery, so nothing was billed." actionLabel="Back to order" onAction={backToOrder} />
      </Screen>
    );
  }

  const store = getStore(order.storeId);
  const provisional = isActiveOrder(order.status);

  const share = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      await Share.share({ title: `Invoice ${invoiceNumber(order)}`, message: invoiceText(order) });
    } catch {
      toast('We could not open the share options on this device. Try again in a moment.', { tone: 'error' });
    } finally {
      setSharing(false);
    }
  };

  return (
    <Screen title="Invoice" subtitle={order.number} padded footer={<Button title="Share invoice" icon="ShareNetwork" onPress={share} loading={sharing} />}>
      <View style={{ gap: spacing.base, paddingTop: spacing.sm }}>
        {provisional ? <InlineNotice tone="info" text="This order has not been delivered yet, so this is a provisional bill. The final invoice is issued on delivery." /> : null}

        <Card padding={0}>
          <View style={{ padding: spacing.base, gap: spacing.xs }}>
            <Row justify="space-between" align="flex-start" gap="md">
              <View style={{ flex: 1 }}>
                <Text variant="displayLg" accessibilityRole="header">
                  {provisional ? 'Provisional invoice' : 'Invoice'}
                </Text>
                <Text variant="bodySm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
                  {invoiceNumber(order)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text variant="captionSm" color="muted">
                  Date
                </Text>
                <Text variant="titleSm" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatDate(order.deliveredAt ?? order.placedAt)}
                </Text>
              </View>
            </Row>
          </View>

          <Block>
            <Party label="Sold by" name={store?.name ?? 'FreshlyHub'} lines={[store?.address ?? 'Guwahati, Assam', `Support: ${DEFAULT_SETTINGS.supportPhone}`]} />
            <Party label="Bill to" name={order.address.name} lines={[addressText(order.address), formatPhone(order.address.phone)]} />
          </Block>

          <Block>
            <Row gap="sm" style={{ paddingBottom: spacing.xs }}>
              <Text variant="captionSm" color="muted" style={{ flex: 1 }}>
                Item
              </Text>
              <Text variant="captionSm" color="muted" align="right" style={{ width: 36 }}>
                Qty
              </Text>
              <Text variant="captionSm" color="muted" align="right" style={{ width: 64 }}>
                Rate
              </Text>
              <Text variant="captionSm" color="muted" align="right" style={{ width: 72 }}>
                Amount
              </Text>
            </Row>
            {order.items.map((item) => (
              <Row
                key={`${item.productId}-${item.variantId}`}
                gap="sm"
                align="flex-start"
                accessible
                accessibilityLabel={`${item.name}, ${item.variantLabel}, quantity ${item.qty}, rate ${formatPrice(item.price)}, amount ${formatPrice(item.price * item.qty)}`}
                style={{ paddingVertical: spacing.xs + 2, borderTopWidth: 1, borderTopColor: colors.hairlineSoft }}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="bodySm">{item.name}</Text>
                  <Text variant="captionSm" color="muted">
                    {item.variantLabel}
                  </Text>
                </View>
                <Text variant="bodySm" align="right" style={{ width: 36, fontVariant: ['tabular-nums'] }}>
                  {item.qty}
                </Text>
                <Text variant="bodySm" align="right" style={{ width: 64, fontVariant: ['tabular-nums'] }}>
                  {formatPrice(item.price)}
                </Text>
                <Text variant="bodySm" align="right" style={{ width: 72, fontVariant: ['tabular-nums'] }}>
                  {formatPrice(item.price * item.qty)}
                </Text>
              </Row>
            ))}
          </Block>

          <Block>
            {totalsOf(order).map((row) => (
              <Row key={row.label} justify="space-between" gap="md" accessible accessibilityLabel={`${row.label}, ${row.value}`} style={{ paddingVertical: 4 }}>
                <Text variant={row.bold ? 'titleMd' : 'bodySm'} color={row.bold ? 'ink' : 'body'} style={{ flex: 1 }}>
                  {row.label}
                </Text>
                <Text variant={row.bold ? 'titleMd' : 'bodySm'} style={{ fontVariant: ['tabular-nums'] }}>
                  {row.value}
                </Text>
              </Row>
            ))}
            <Text variant="captionSm" color="muted" style={{ marginTop: spacing.xs }}>
              Prices include all applicable taxes.
            </Text>
          </Block>

          <Block>
            <Text variant="captionSm" color="muted">
              Payment
            </Text>
            <Text variant="titleSm">
              {PAYMENT_LABELS[order.payment.method]}, {paymentStatusText(order)}
            </Text>
            {order.payment.reference ? (
              <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
                Reference {order.payment.reference}
              </Text>
            ) : null}
            {order.refund?.status === 'refunded' ? (
              <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
                {formatPrice(order.refund.amount)} of this was later refunded to your wallet.
              </Text>
            ) : null}
          </Block>
        </Card>

        <Text variant="captionSm" color="muted" style={{ paddingHorizontal: layout.gutter - spacing.base }}>
          This is a demo build, so this invoice is a sample and not a legal tax document. A file download is not available yet; sharing sends the invoice as text.
        </Text>
      </View>
    </Screen>
  );
}

/** A band of the invoice, separated from the one above by a rule. */
function Block({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={{ padding: spacing.base, borderTopWidth: 1, borderTopColor: colors.hairline, gap: spacing.sm }}>{children}</View>;
}

function Party({ label, name, lines }: { label: string; name: string; lines: string[] }) {
  return (
    <View style={{ gap: 1 }}>
      <Text variant="captionSm" color="muted">
        {label}
      </Text>
      <Text variant="titleSm">{name}</Text>
      {lines.map((line) => (
        <Text key={line} variant="bodySm" color="body">
          {line}
        </Text>
      ))}
    </View>
  );
}
