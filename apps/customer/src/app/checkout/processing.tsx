import { PAYMENT_LABELS, formatPrice, useAppStore, useOrderStore, useT, useWalletStore } from '@freshlyhub/core';
import { Button, Icon, Screen, Text, haptic, spacing, useTheme } from '@freshlyhub/ui-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { checkoutBillNow, isPaymentMethod, selectedAddressNow, slotFromParams, useCheckoutBill, type CheckoutParams } from '@/components/buy/checkout';

type Phase =
  | { kind: 'working' }
  /** The payment did not go through. Nothing was charged and the cart is as it was. */
  | { kind: 'failed'; cause: 'offline' | 'error' }
  /** Something the order needs is missing, so there is nothing to retry here. */
  | { kind: 'invalid'; reason: string };

const CONFIRM_MS = 2000;
const SLOW_CONFIRM_MS = 4500;

/**
 * Confirms the payment, then places the order. Stands in for the payment gateway:
 * Settings > Developer network mode "offline" or "error" makes it fail on purpose.
 */
export default function ProcessingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const { method: rawMethod, slotType, slotLabel, slotStartsAt } = useLocalSearchParams<CheckoutParams>();
  const method = isPaymentMethod(rawMethod) ? rawMethod : undefined;
  const slow = useAppStore((s) => s.networkMode === 'slow');
  const liveBill = useCheckoutBill(method);
  // The cart empties the moment the order is placed, so remember the amount this screen opened with.
  const [amount] = useState(liveBill.total);
  const [phase, setPhase] = useState<Phase>({ kind: 'working' });
  const [attempt, setAttempt] = useState(0);
  const placed = useRef(false);
  const prepaid = method !== 'cod';

  const working = phase.kind === 'working';

  useEffect(() => {
    if (placed.current || !working) return;
    const mode = useAppStore.getState().networkMode;
    const timer = setTimeout(() => {
      const now = useAppStore.getState().networkMode;
      if (now === 'offline' || now === 'error') {
        haptic('error');
        return setPhase({ kind: 'failed', cause: now });
      }
      const address = selectedAddressNow();
      if (!method) return setPhase({ kind: 'invalid', reason: 'No payment method was chosen.' });
      if (!address) return setPhase({ kind: 'invalid', reason: 'There is no delivery address on this order.' });
      const bill = checkoutBillNow(method);
      if (bill.itemCount === 0) return setPhase({ kind: 'invalid', reason: 'Your cart is empty.' });
      if (method === 'wallet' && useWalletStore.getState().balance < bill.total) return setPhase({ kind: 'invalid', reason: 'Your wallet balance no longer covers this order.' });
      const order = useOrderStore.getState().placeOrder({ address, paymentMethod: method, slot: slotFromParams({ slotType, slotLabel, slotStartsAt }) });
      if (!order) return setPhase({ kind: 'invalid', reason: 'Your cart is empty.' });
      placed.current = true;
      haptic('success');
      if (router.canDismiss()) router.dismissAll();
      router.replace(`/order-placed/${order.id}`);
    }, mode === 'slow' ? SLOW_CONFIRM_MS : CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [attempt, working, method, slotType, slotLabel, slotStartsAt, router]);

  // Leaving half-way through a payment is how double charges happen, so back is held until there is an answer.
  useEffect(() => {
    if (!working) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [working]);

  const backToCheckout = () => router.dismissTo('/checkout');
  const retry = () => {
    setPhase({ kind: 'working' });
    setAttempt((n) => n + 1);
  };

  return (
    <Screen bare scroll={false}>
      <Stack.Screen options={{ gestureEnabled: !working }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md }}>
        {phase.kind === 'working' ? (
          <>
            <ActivityIndicator size="large" color={colors.primary} />
            <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: spacing.sm, marginTop: spacing.md }}>
              <Text variant="displayLg" align="center" accessibilityRole="header">
                {prepaid ? 'Confirming your payment' : 'Placing your order'}
              </Text>
              <Text variant="bodyMd" color="muted" align="center" style={{ maxWidth: 320, fontVariant: ['tabular-nums'] }}>
                {prepaid && method ? `${formatPrice(amount)} by ${PAYMENT_LABELS[method]}. ` : ''}
                This takes a few seconds. Please keep the app open.
              </Text>
              {slow ? (
                <Text variant="captionSm" color="muted" align="center">
                  {t('state.slow')}
                </Text>
              ) : null}
            </View>
          </>
        ) : (
          <>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: colors.errorTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
              <Icon name={phase.kind === 'failed' && phase.cause === 'offline' ? 'WifiSlash' : 'WarningCircle'} size={36} color={colors.error} weight="fill" />
            </View>
            <View accessibilityLiveRegion="assertive" style={{ alignItems: 'center', gap: spacing.sm }}>
              <Text variant="displayLg" align="center" accessibilityRole="header">
                {phase.kind === 'invalid' ? 'We could not place this order' : prepaid ? 'Payment failed' : 'We could not place your order'}
              </Text>
              <Text variant="bodyMd" color="body" align="center" style={{ maxWidth: 320 }}>
                {phase.kind === 'invalid'
                  ? `${phase.reason} Go back to checkout to fix it. Nothing has been charged.`
                  : phase.cause === 'offline'
                    ? `You appear to be offline, so ${prepaid ? 'the payment did not go through' : 'the order did not reach the store'}. No money was taken and your cart is unchanged.`
                    : `${prepaid ? 'The payment service' : 'The store'} did not respond. No money was taken and your cart is unchanged.`}
              </Text>
            </View>
            <View style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.lg }}>
              {phase.kind === 'failed' ? (
                <>
                  <Button title="Try again" icon="ArrowClockwise" onPress={retry} />
                  <Button title="Change payment method" variant="secondary" onPress={backToCheckout} />
                </>
              ) : (
                <Button title="Back to checkout" onPress={backToCheckout} />
              )}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}
