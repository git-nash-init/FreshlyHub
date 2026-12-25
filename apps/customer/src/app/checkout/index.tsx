import {
  PAYMENT_LABELS, findServiceArea, formatPhone, formatPrice, getProduct, getVariant, pluralize, useAddressStore, useAuthStore, useCartBill,
  useCartStore, useDeliveryContext, useSelectedAddress, useT, useWalletStore, type Address, type PaymentMethod,
} from '@freshlyhub/core';
import {
  Badge, Button, Card, Chip, EmptyState, Icon, IconButton, InlineNotice, Photo, Row, Screen, Sheet, Tap, Text, haptic, layout, radius, spacing,
  useTheme,
} from '@freshlyhub/ui-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { addressIcon, addressText, addressTitle } from '@/components/buy/address';
import { BillCard, SavingsStrip } from '@/components/buy/BillCard';
import {
  INSTANT_SLOT, PAYMENT_META, PAYMENT_METHODS, buildSlots, cartEtaMin, cartStores, needsPaymentStep, slotToParams, unavailableLines,
  useCheckoutBill,
} from '@/components/buy/checkout';
import { FieldError, OptionRow, Section } from '@/components/buy/parts';

type SectionKey = 'address' | 'slot' | 'payment';

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const address = useSelectedAddress();
  const addresses = useAddressStore((s) => s.addresses);
  const selectAddress = useAddressStore((s) => s.select);
  const balance = useWalletStore((s) => s.balance);
  const { etaMin } = useDeliveryContext();
  const cartBill = useCartBill();

  const stores = cartStores(lines);
  const closedStore = stores.find((s) => !s.isOpen);
  const [slots] = useState(() => buildSlots());
  const [slotMode, setSlotMode] = useState<'instant' | 'scheduled'>(closedStore ? 'scheduled' : 'instant');
  const [slotIndex, setSlotIndex] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0] ?? 'cod');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [addressSheet, setAddressSheet] = useState(false);
  const [itemsOpen, setItemsOpen] = useState(false);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<Record<SectionKey, number>>({ address: 0, slot: 0, payment: 0 });

  // Coming back from the payment step (or a failed payment) makes the button usable again.
  useFocusEffect(useCallback(() => setBusy(false), []));

  // The whole amount, before any wallet balance the customer switched on in the cart.
  const fullTotal = cartBill.total + cartBill.walletUsed;
  const walletCoversAll = cartBill.walletUsed > 0 && cartBill.total === 0;
  const walletEnough = balance >= fullTotal;
  const chosenMethod: PaymentMethod = walletCoversAll ? 'wallet' : method;
  const bill = useCheckoutBill(chosenMethod);
  const slot = slotMode === 'scheduled' ? slots[slotIndex] : INSTANT_SLOT;
  const eta = cartEtaMin(lines, etaMin);

  if (!user) {
    return (
      <Screen title={t('checkout.title')}>
        <EmptyState icon="UserCircle" title="Sign in to check out" body="We need your mobile number to confirm the order and send delivery updates. Your cart stays as it is." actionLabel="Sign in" onAction={() => router.push('/login')} />
      </Screen>
    );
  }
  if (lines.length === 0) {
    return (
      <Screen title={t('checkout.title')}>
        <EmptyState
          icon="Basket"
          title={t('cart.empty.title')}
          body="There is nothing to check out yet."
          actionLabel={t('cart.empty.cta')}
          onAction={() => (router.canDismiss() ? router.dismissAll() : router.replace('/(tabs)'))}
        />
      </Screen>
    );
  }

  const serviceable = address ? !!findServiceArea(address.pincode) : false;
  const addressError = !address
    ? 'Add a delivery address to place this order.'
    : !serviceable
      ? `We do not deliver to ${address.area} (${address.pincode}) yet. Choose or add another address.`
      : undefined;
  const slotError = slotMode === 'instant' && closedStore
    ? `${closedStore.name} is closed and opens at ${closedStore.opensAt}. Choose a scheduled slot.`
    : !slot
      ? 'No slots are open right now. Choose instant delivery.'
      : undefined;
  const paymentError = chosenMethod === 'wallet' && !walletEnough
    ? `Your wallet has ${formatPrice(balance)}, which is ${formatPrice(fullTotal - balance)} short. Choose another way to pay.`
    : undefined;
  const stockError = unavailableLines(lines).length > 0 ? 'Some items went out of stock. Go back to the cart and remove them to continue.' : undefined;

  const submit = () => {
    if (busy) return;
    setSubmitted(true);
    const firstProblem: SectionKey | undefined = addressError ? 'address' : slotError ? 'slot' : paymentError ? 'payment' : undefined;
    if (firstProblem || stockError || !slot) {
      haptic('error');
      scrollRef.current?.scrollTo({ y: Math.max(0, offsets.current[firstProblem ?? 'address'] - spacing.md), animated: true });
      return;
    }
    setBusy(true);
    router.push({ pathname: needsPaymentStep(chosenMethod) ? '/checkout/pay' : '/checkout/processing', params: { method: chosenMethod, ...slotToParams(slot) } });
  };

  const payTitle = chosenMethod === 'cod'
    ? t('checkout.placeOrder')
    : chosenMethod === 'wallet'
      ? `Pay ${formatPrice(bill.total)} from wallet`
      : t('checkout.pay', { amount: formatPrice(bill.total) });

  return (
    <Screen
      title={t('checkout.title')}
      scroll={false}
      footer={
        <View style={{ gap: spacing.sm }}>
          {stockError ? <FieldError text={stockError} /> : null}
          {chosenMethod === 'cod' ? (
            <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
              {bill.total > 0 ? `You pay ${formatPrice(bill.total)} in cash when the order arrives.` : 'Nothing is due at the door.'}
            </Text>
          ) : null}
          <Button title={payTitle} onPress={submit} loading={busy} disabled={!!stockError} />
        </View>
      }
    >
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: spacing.xl, gap: spacing.xl }}>
        {/* Delivery address */}
        <View onLayout={(e) => (offsets.current.address = e.nativeEvent.layout.y)}>
          <Section
            title="Delivery address"
            actionLabel={address ? t('common.change') : undefined}
            onAction={() => setAddressSheet(true)}
            error={addressError && (submitted || !!address) ? addressError : undefined}
          >
            {address ? (
              <AddressCard address={address} warn={!serviceable} />
            ) : (
              <Tap
                feedback="scale"
                onPress={() => router.push('/address/new')}
                label="Add a delivery address"
                style={{ borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: submitted ? colors.error : colors.borderStrong, padding: spacing.base, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
              >
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="MapPin" size={22} color={colors.primary} weight="fill" />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleMd">Add a delivery address</Text>
                  <Text variant="bodySm" color="muted">
                    Tell us where to bring this order.
                  </Text>
                </View>
                <Icon name="Plus" size={20} color={colors.ink} weight="bold" />
              </Tap>
            )}
          </Section>
        </View>

        {/* Delivery slot */}
        <View onLayout={(e) => (offsets.current.slot = e.nativeEvent.layout.y)}>
          <Section title="Delivery time" error={slotError && (submitted || !!closedStore) ? slotError : undefined}>
            <Card padding={spacing.md}>
              <View accessibilityRole="radiogroup">
                <OptionRow
                  selected={slotMode === 'instant'}
                  icon="Lightning"
                  title="Instant"
                  subtitle={closedStore ? `Not available. ${closedStore.name} opens at ${closedStore.opensAt}.` : `In about ${eta} min`}
                  disabled={!!closedStore}
                  onPress={() => setSlotMode('instant')}
                />
                <OptionRow
                  selected={slotMode === 'scheduled'}
                  icon="CalendarBlank"
                  title="Schedule for later"
                  subtitle={slots.length === 0 ? 'No slots are open right now' : slotMode === 'scheduled' && slot ? slot.label : 'Pick a two-hour slot today or tomorrow'}
                  disabled={slots.length === 0}
                  divider
                  onPress={() => setSlotMode('scheduled')}
                />
              </View>
              {slotMode === 'scheduled' && slots.length > 0 ? (
                <Row gap="sm" wrap style={{ paddingTop: spacing.sm, paddingBottom: spacing.xs }} accessibilityRole="radiogroup" accessibilityLabel="Delivery slots">
                  {slots.map((s, i) => (
                    <Chip key={s.startsAt} label={s.label} selected={slotIndex === i} onPress={() => setSlotIndex(i)} />
                  ))}
                </Row>
              ) : null}
            </Card>
          </Section>
        </View>

        {/* Payment method */}
        <View onLayout={(e) => (offsets.current.payment = e.nativeEvent.layout.y)}>
          <Section title="Payment method" error={paymentError && submitted ? paymentError : undefined}>
            {walletCoversAll ? (
              <InlineNotice tone="success" icon="Wallet" text={`Your wallet balance covers this order. ${formatPrice(bill.total)} will be paid from your wallet and nothing else is due.`} />
            ) : (
              <>
                <Card padding={spacing.md}>
                  <View accessibilityRole="radiogroup">
                    {PAYMENT_METHODS.map((m, i) => {
                      const isWallet = m === 'wallet';
                      const walletHint = cartBill.walletUsed > 0
                        ? `Your ${formatPrice(balance)} balance is already applied to this order`
                        : walletEnough
                          ? `Balance ${formatPrice(balance)}`
                          : `Balance ${formatPrice(balance)} is ${formatPrice(fullTotal - balance)} short for this order`;
                      return (
                        <OptionRow
                          key={m}
                          selected={method === m}
                          icon={PAYMENT_META[m].icon}
                          title={PAYMENT_LABELS[m]}
                          subtitle={isWallet ? walletHint : PAYMENT_META[m].hint}
                          disabled={isWallet && !walletEnough}
                          divider={i > 0}
                          onPress={() => setMethod(m)}
                        />
                      );
                    })}
                  </View>
                </Card>
                {!walletEnough && cartBill.walletUsed === 0 && PAYMENT_METHODS.includes('wallet') ? (
                  <Tap onPress={() => router.push('/wallet/add')} label="Add money to your wallet" hitSlop={12} style={{ alignSelf: 'flex-start', paddingVertical: spacing.xs }}>
                    <Text variant="titleSm" color="primary">
                      Add money to wallet
                    </Text>
                  </Tap>
                ) : null}
              </>
            )}
          </Section>
        </View>

        {/* Order summary */}
        <Section title="Order summary">
          <Card padding={spacing.md}>
            <Tap
              onPress={() => setItemsOpen((open) => !open)}
              hitSlop={4}
              label={`${pluralize(bill.itemCount, 'item')}. ${itemsOpen ? 'Hide' : 'Show'} the list`}
              accessibilityState={{ expanded: itemsOpen }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.minTouch }}
            >
              <Row>
                {lines.slice(0, 4).map((line, i) => {
                  const product = getProduct(line.productId);
                  return (
                    <View key={`${line.productId}-${line.variantId}`} style={{ marginLeft: i === 0 ? 0 : -12, borderRadius: 12, borderWidth: 2, borderColor: colors.surfaceCard }}>
                      <Photo imageKey={product?.image ?? ''} categoryId={product?.categoryId} width={40} radius={10} />
                    </View>
                  );
                })}
              </Row>
              <Text variant="titleMd" style={{ flex: 1 }}>
                {pluralize(bill.itemCount, 'item')}
              </Text>
              <Icon name={itemsOpen ? 'CaretUp' : 'CaretDown'} size={18} color={colors.muted} />
            </Tap>
            {itemsOpen ? (
              <View style={{ marginTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.hairlineSoft, paddingTop: spacing.sm, gap: spacing.sm }}>
                {lines.map((line) => {
                  const product = getProduct(line.productId);
                  const variant = getVariant(line.productId, line.variantId);
                  if (!product || !variant) return null;
                  return (
                    <Row key={`${line.productId}-${line.variantId}`} gap="md" align="flex-start">
                      <Text variant="bodySm" color="muted" style={{ width: 28, fontVariant: ['tabular-nums'] }}>
                        {line.qty} {'\u00d7'}
                      </Text>
                      <View style={{ flex: 1 }}>
                        <Text variant="bodySm">{product.name}</Text>
                        <Text variant="captionSm" color="muted">
                          {variant.label}
                        </Text>
                      </View>
                      <Text variant="bodySm" style={{ fontVariant: ['tabular-nums'] }}>
                        {formatPrice(variant.price * line.qty)}
                      </Text>
                    </Row>
                  );
                })}
              </View>
            ) : null}
          </Card>
          <BillCard bill={bill} couponCode={couponCode} totalLabel={chosenMethod === 'cod' ? 'To pay on delivery' : t('cart.toPay')} />
          <SavingsStrip amount={bill.totalSavings} />
        </Section>
      </ScrollView>

      <Sheet visible={addressSheet} onClose={() => setAddressSheet(false)} title="Deliver to">
        <View accessibilityRole="radiogroup">
          {addresses.map((a, i) => (
            <Row key={a.id} gap="xs">
              <View style={{ flex: 1 }}>
                <OptionRow
                  selected={a.id === address?.id}
                  icon={addressIcon(a)}
                  title={addressTitle(a)}
                  subtitle={findServiceArea(a.pincode) ? addressText(a) : `${addressText(a)}. We do not deliver here yet.`}
                  divider={i > 0}
                  onPress={() => {
                    selectAddress(a.id);
                    setAddressSheet(false);
                  }}
                />
              </View>
              <IconButton
                icon="PencilSimple"
                label={`Edit ${addressTitle(a)} address`}
                size={44}
                onPress={() => {
                  setAddressSheet(false);
                  router.push(`/address/${a.id}`);
                }}
              />
            </Row>
          ))}
        </View>
        <Button
          title="Add a new address"
          variant="secondary"
          icon="Plus"
          style={{ marginTop: spacing.md }}
          onPress={() => {
            setAddressSheet(false);
            router.push('/address/new');
          }}
        />
      </Sheet>
    </Screen>
  );
}

function AddressCard({ address, warn }: { address: Address; warn: boolean }) {
  const { colors } = useTheme();
  return (
    <Card>
      <Row gap="md" align="flex-start">
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={addressIcon(address)} size={20} color={colors.ink} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Row gap="sm">
            <Text variant="titleMd">{addressTitle(address)}</Text>
            {warn ? <Badge label="Outside delivery area" tone="error" /> : address.isDefault ? <Badge label="Default" /> : null}
          </Row>
          <Text variant="bodySm" color="body">
            {addressText(address)}
          </Text>
          {address.landmark ? (
            <Text variant="captionSm" color="muted">
              Landmark: {address.landmark}
            </Text>
          ) : null}
          <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
            {address.name}, {formatPhone(address.phone)}
          </Text>
        </View>
      </Row>
    </Card>
  );
}
