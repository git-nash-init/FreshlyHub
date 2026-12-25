import { CANCEL_REASONS, PAYMENT_LABELS, formatPrice, useOrder, useOrderStore } from '@freshlyhub/core';
import { Button, Card, ConfirmSheet, EmptyState, InlineNotice, Input, Screen, Text, haptic, layout, spacing, useToast } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { FieldError, OptionRow, Section } from '@/components/buy/parts';
import { OrderMissing } from '@/components/orders/OrderParts';
import { canCancel, cancelRefundAmount } from '@/components/orders/orderMeta';

const MAX_NOTE = 200;

export default function CancelOrderScreen() {
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const cancel = useOrderStore((s) => s.cancel);
  const [reason, setReason] = useState<string>();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!order) return <OrderMissing title="Cancel order" />;

  const backToOrder = () => (router.canGoBack() ? router.back() : router.replace(`/order/${order.id}`));

  // While the cancellation is going through, keep the form on screen instead of flashing the "already cancelled" state.
  if (!working && order.status === 'cancelled') {
    return (
      <Screen title="Cancel order" subtitle={order.number}>
        <EmptyState icon="XCircle" title="This order is already cancelled" body="There is nothing more to do here." actionLabel="Back to order" onAction={backToOrder} />
      </Screen>
    );
  }
  if (!working && !canCancel(order)) {
    const onTheWay = order.status === 'out_for_delivery';
    return (
      <Screen title="Cancel order" subtitle={order.number}>
        <EmptyState
          icon={onTheWay ? 'Moped' : 'Receipt'}
          title={onTheWay ? 'This order is already on its way' : 'This order can no longer be cancelled'}
          body={
            onTheWay
              ? 'Orders cannot be cancelled once they leave the store, because fresh items cannot be restocked. If something is wrong when it arrives, you can request a refund from the order page.'
              : 'It has already been delivered or closed. If something was wrong with it, support can help.'
          }
          actionLabel={onTheWay ? 'Track order' : 'Back to order'}
          onAction={onTheWay ? () => router.replace(`/order/${order.id}/track`) : backToOrder}
          secondaryLabel="Get help"
          onSecondary={() => router.push({ pathname: '/support/new', params: { orderId: order.id } })}
        />
      </Screen>
    );
  }

  const refund = cancelRefundAmount(order);
  const cod = order.payment.method === 'cod';
  const outcome = refund > 0
    ? cod
      ? `The ${formatPrice(refund)} of wallet balance used on this order goes back to your wallet straight away. Nothing else was charged, because you chose to pay on delivery.`
      : `${formatPrice(refund)} goes back to your FreshlyHub wallet straight away. In this demo, refunds go to the wallet and not to your ${PAYMENT_LABELS[order.payment.method]} account.`
    : 'You chose to pay on delivery, so nothing has been charged and there is nothing to refund.';

  const askToConfirm = () => {
    if (working) return;
    if (!reason) {
      haptic('error');
      return setError('Choose a reason so the store knows what went wrong.');
    }
    setConfirming(true);
  };

  const confirm = () => {
    if (working || !reason) return;
    setWorking(true);
    timer.current = setTimeout(() => {
      // The store may have sent the order out while this screen was open.
      const latest = useOrderStore.getState().orders.find((o) => o.id === order.id);
      if (!latest || !canCancel(latest)) {
        setWorking(false);
        return;
      }
      const detail = note.trim().replace(/[.\s]+$/, '');
      cancel(order.id, detail ? `${reason} (${detail})` : reason);
      toast(refund > 0 ? `Order cancelled. ${formatPrice(refund)} is back in your wallet.` : 'Order cancelled. Nothing was charged.', { tone: 'success' });
      backToOrder();
    }, 600);
  };

  return (
    <Screen title="Cancel order" subtitle={order.number} footer={<Button title="Cancel order" variant="danger" onPress={askToConfirm} loading={working} />}>
      <View style={{ gap: spacing.xl, paddingTop: spacing.sm }}>
        <Section title="Why are you cancelling?" error={error}>
          <Card padding={spacing.md}>
            <View accessibilityRole="radiogroup">
              {CANCEL_REASONS.map((item, i) => (
                <OptionRow
                  key={item}
                  selected={reason === item}
                  title={item}
                  divider={i > 0}
                  disabled={working}
                  onPress={() => {
                    setReason(item);
                    setError(undefined);
                  }}
                />
              ))}
            </View>
          </Card>
          <Input
            label="Anything else we should know (optional)"
            value={note}
            onChangeText={(v) => setNote(v.slice(0, MAX_NOTE))}
            multiline
            maxLength={MAX_NOTE}
            editable={!working}
            hint={`${note.length} of ${MAX_NOTE} characters`}
          />
        </Section>

        <View style={{ paddingHorizontal: layout.gutter, gap: spacing.sm }}>
          <Text variant="displaySm" accessibilityRole="header">
            What happens to your money
          </Text>
          <InlineNotice tone={refund > 0 ? 'success' : 'info'} icon={refund > 0 ? 'Wallet' : 'Info'} text={outcome} />
          <Text variant="captionSm" color="muted">
            Cancelling is free until the order leaves the store.
          </Text>
        </View>
      </View>

      <ConfirmSheet
        visible={confirming}
        onClose={() => setConfirming(false)}
        title={`Cancel order ${order.number}?`}
        body={`This cannot be undone. ${refund > 0 ? `${formatPrice(refund)} will be returned to your wallet.` : 'Nothing has been charged.'}`}
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        onConfirm={confirm}
        danger
      />
    </Screen>
  );
}
