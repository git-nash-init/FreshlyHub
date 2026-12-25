import {
  COUPONS, DEFAULT_SETTINGS, DELIVERY_INSTRUCTIONS, TIP_OPTIONS, checkCoupon, formatPrice, getProduct, getVariant, productsByTag, useAuthStore,
  useCartBill, useCartStore, useDeliveryContext, useOrderStore, useT, useWalletStore, type CartLine, type SubstitutionPreference,
} from '@freshlyhub/core';
import {
  AddButton, Badge, Button, Card, Chip, EmptyState, Icon, InlineNotice, Input, Photo, ProgressBar, Row, Screen, SectionHeader, Switch, Tap,
  Text, layout, radius, spacing, useTheme,
} from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { addressTitle } from '@/components/buy/address';
import { BillCard, SavingsStrip } from '@/components/buy/BillCard';
import { cartEtaMin, cartStores, unavailableLines } from '@/components/buy/checkout';
import { CouponSheet } from '@/components/buy/CouponSheet';
import { FieldError, OptionRow, Section } from '@/components/buy/parts';
import { ProductRail, useProductActions } from '@/components/ProductActions';

const SUBSTITUTION_OPTIONS: { value: SubstitutionPreference; title: string; detail: string }[] = [
  { value: 'best_match', title: 'Send the closest match', detail: 'Same kind of item at the same price or lower.' },
  { value: 'call_me', title: 'Call me first', detail: 'The store rings you before changing anything.' },
  { value: 'refund', title: 'Leave it out and refund it', detail: 'The item is removed and its price returned.' },
];

const MAX_TIP = 500;
const MAX_NOTE = 200;

export default function CartScreen() {
  const router = useRouter();
  const t = useT();
  const lines = useCartStore((s) => s.lines);
  const remove = useCartStore((s) => s.remove);
  const couponCode = useCartStore((s) => s.couponCode);
  const bill = useCartBill();
  const user = useAuthStore((s) => s.user);
  const hasWalletMoney = useWalletStore((s) => s.balance > 0);
  const [couponSheet, setCouponSheet] = useState(false);

  const startShopping = () => {
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/(tabs)');
  };

  if (lines.length === 0) {
    const bestsellers = productsByTag('bestseller').sort((a, b) => b.popularity - a.popularity).slice(0, 10);
    return (
      <Screen title={t('cart.title')} close>
        <EmptyState icon="Basket" title={t('cart.empty.title')} body={t('cart.empty.body')} actionLabel={t('cart.empty.cta')} onAction={startShopping} fill={false} />
        <View style={{ marginTop: spacing.base }}>
          <SectionHeader title={t('home.bestsellers')} subtitle="What Guwahati is ordering this week" />
          <ProductRail products={bestsellers} />
        </View>
      </Screen>
    );
  }

  const unavailable = unavailableLines(lines);
  const belowMinimum = bill.itemTotal < DEFAULT_SETTINGS.minOrderValue;
  const blocked = unavailable.length > 0
    ? 'Remove the items that are out of stock to continue.'
    : belowMinimum
      ? `Add ${formatPrice(DEFAULT_SETTINGS.minOrderValue - bill.itemTotal)} more to reach the ${formatPrice(DEFAULT_SETTINGS.minOrderValue)} minimum order.`
      : undefined;

  const inCart = new Set(lines.map((l) => l.productId));
  const suggestions = productsByTag('bestseller')
    .filter((p) => !inCart.has(p.id) && p.variants.some((v) => v.inStock))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 10);

  return (
    <Screen
      title={t('cart.title')}
      subtitle={bill.itemCount === 1 ? t('cart.item') : t('cart.items', { count: bill.itemCount })}
      close
      footer={
        <View style={{ gap: spacing.sm }}>
          {blocked ? (
            <FieldError text={blocked} />
          ) : user ? null : (
            <Text variant="captionSm" color="muted">
              Sign in to place this order. We use your number for delivery updates, and your cart stays as it is.
            </Text>
          )}
          <Row gap="base">
            <View accessible accessibilityLabel={`${t('cart.toPay')} ${formatPrice(bill.total)}`}>
              <Text variant="captionSm" color="muted">
                {t('cart.toPay')}
              </Text>
              <Text variant="priceLg">{formatPrice(bill.total)}</Text>
            </View>
            <Button
              title={user ? t('cart.checkout') : 'Sign in to check out'}
              disabled={!!blocked}
              onPress={() => router.push(user ? '/checkout' : '/login')}
              style={{ flex: 1 }}
            />
          </Row>
        </View>
      }
    >
      <View style={{ gap: spacing.lg, paddingTop: spacing.xs }}>
        <DeliveryLine />
        <FreeDeliveryProgress />

        <View style={{ paddingHorizontal: layout.gutter }}>
          {unavailable.length > 0 ? (
            <View style={{ marginBottom: spacing.sm }}>
              <InlineNotice
                tone="warning"
                text={unavailable.length === 1 ? '1 item went out of stock after you added it.' : `${unavailable.length} items went out of stock after you added them.`}
                actionLabel={unavailable.length === 1 ? 'Remove it' : 'Remove them'}
                onAction={() => unavailable.forEach((l) => remove(l.productId, l.variantId))}
              />
            </View>
          ) : null}
          {lines.map((line, i) => (
            <CartLineRow key={`${line.productId}-${line.variantId}`} line={line} divider={i > 0} />
          ))}
        </View>

        {suggestions.length > 0 ? (
          <View>
            <SectionHeader title="You might have missed" />
            <ProductRail products={suggestions} cardWidth={132} />
          </View>
        ) : null}

        <SubstitutionSection />
        <InstructionsSection />
        <TipSection />

        <Section title={hasWalletMoney ? 'Offers and wallet' : 'Offers'}>
          <CouponRow onOpen={() => setCouponSheet(true)} />
          <WalletRow />
        </Section>

        <View style={{ paddingHorizontal: layout.gutter, gap: spacing.md }}>
          <BillCard bill={bill} couponCode={couponCode} title={t('cart.bill')} totalLabel={t('cart.toPay')} />
          <SavingsStrip amount={bill.totalSavings} />
        </View>

        <View style={{ paddingHorizontal: layout.gutter, gap: spacing.xs }}>
          <Text variant="titleSm">Cancellation policy</Text>
          <Text variant="bodySm" color="muted">
            You can cancel free of charge until the order leaves the store. Once it is on the way it cannot be cancelled, because fresh items cannot be restocked.
          </Text>
          <Tap onPress={() => router.push('/legal/cancellation')} label="Read the cancellation policy" hitSlop={12} style={{ alignSelf: 'flex-start', paddingVertical: spacing.xs }}>
            <Text variant="titleSm" color="primary">
              Read the full policy
            </Text>
          </Tap>
        </View>
      </View>

      <CouponSheet visible={couponSheet} onClose={() => setCouponSheet(false)} />
    </Screen>
  );
}

/** When it arrives and where it is going. Tapping it changes the delivery location. */
function DeliveryLine() {
  const { colors } = useTheme();
  const router = useRouter();
  const { address, areaName, serviceable, hasLocation, etaMin } = useDeliveryContext();
  const lines = useCartStore((s) => s.lines);
  const closedStore = cartStores(lines).find((s) => !s.isOpen);
  const headline = !hasLocation
    ? 'Set your delivery location'
    : !serviceable
      ? 'We do not deliver here yet'
      : closedStore
        ? `${closedStore.name} opens at ${closedStore.opensAt}`
        : `Delivery in ${cartEtaMin(lines, etaMin)} min`;
  const place = address ? `${addressTitle(address)}, ${address.line1}` : areaName ? `${areaName}, Guwahati` : 'Choose where to deliver';
  const ready = serviceable && !closedStore;
  return (
    <Tap
      feedback="scale"
      onPress={() => router.push('/location')}
      label={`${headline}. ${place}. Change delivery location`}
      style={{ marginHorizontal: layout.gutter, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceSoft }}
    >
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: ready ? colors.primaryTint : colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={ready ? 'Lightning' : 'MapPin'} size={20} color={ready ? colors.primary : colors.muted} weight="fill" />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text variant="titleMd" style={{ fontVariant: ['tabular-nums'] }}>
          {headline}
        </Text>
        <Text variant="bodySm" color="muted" numberOfLines={1}>
          {place}
        </Text>
      </View>
      <Text variant="titleSm" color="primary">
        Change
      </Text>
    </Tap>
  );
}

function FreeDeliveryProgress() {
  const { colors } = useTheme();
  const t = useT();
  const bill = useCartBill();
  const unlocked = bill.deliveryFeeWaived;
  return (
    <View style={{ paddingHorizontal: layout.gutter, gap: spacing.sm }} accessible accessibilityLiveRegion="polite">
      <Row gap="sm">
        <Icon name={unlocked ? 'CheckCircle' : 'Moped'} size={18} color={unlocked ? colors.primary : colors.body} weight={unlocked ? 'fill' : 'regular'} />
        <Text variant="caption" color={unlocked ? 'primary' : 'body'} style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
          {unlocked ? t('cart.freeDeliveryUnlocked') : t('cart.freeDeliveryGap', { amount: formatPrice(bill.freeDeliveryGap) })}
        </Text>
      </Row>
      <ProgressBar value={unlocked ? 1 : bill.itemTotal / DEFAULT_SETTINGS.freeDeliveryAbove} />
    </View>
  );
}

function CartLineRow({ line, divider }: { line: CartLine; divider: boolean }) {
  const { colors } = useTheme();
  const actions = useProductActions();
  const remove = useCartStore((s) => s.remove);
  const product = getProduct(line.productId);
  const variant = getVariant(line.productId, line.variantId);
  const rowStyle = { paddingVertical: spacing.md, borderTopWidth: divider ? 1 : 0, borderTopColor: colors.hairlineSoft };

  if (!product || !variant) {
    return (
      <Row gap="md" style={rowStyle}>
        <View style={{ width: 64, height: 64, borderRadius: radius.sm + 2, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="Package" size={26} color={colors.mutedSoft} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="titleSm">This item is no longer sold</Text>
          <Text variant="captionSm" color="muted">
            It is not counted in your bill.
          </Text>
        </View>
        <Button title="Remove" size="sm" variant="secondary" onPress={() => remove(line.productId, line.variantId)} />
      </Row>
    );
  }

  const soldOut = !variant.inStock;
  const total = variant.price * line.qty;
  const mrpTotal = variant.mrp * line.qty;
  return (
    <Row gap="md" align="flex-start" style={rowStyle}>
      <Tap
        feedback="none"
        onPress={() => actions.open(product)}
        label={`${product.name}, ${variant.label}, ${line.qty} in cart, ${formatPrice(total)}${soldOut ? ', out of stock' : ''}`}
        style={{ flexDirection: 'row', gap: spacing.md, flex: 1 }}
      >
        <Photo imageKey={product.image} categoryId={product.categoryId} width={64} radius={radius.sm + 2} dimmed={soldOut} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text variant="titleSm" numberOfLines={2} color={soldOut ? 'muted' : 'ink'}>
            {product.name}
          </Text>
          <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
            {variant.label}, {formatPrice(variant.price)} each
          </Text>
          {soldOut ? <Badge label="Out of stock" tone="error" /> : line.qty >= product.maxQty ? <Text variant="captionSm" color="muted">Limit of {product.maxQty} per order</Text> : null}
        </View>
      </Tap>
      <View style={{ alignItems: 'flex-end', gap: spacing.sm }}>
        {soldOut ? (
          <Button title="Remove" size="sm" variant="secondary" onPress={() => remove(line.productId, line.variantId)} />
        ) : (
          <AddButton product={product} variant={variant} onNotify={actions.notify} />
        )}
        <Row gap="xs" align="baseline">
          {mrpTotal > total && !soldOut ? (
            <Text variant="captionSm" color="muted" strike style={{ fontVariant: ['tabular-nums'] }}>
              {formatPrice(mrpTotal)}
            </Text>
          ) : null}
          <Text variant="price" color={soldOut ? 'muted' : 'ink'} strike={soldOut}>
            {formatPrice(total)}
          </Text>
        </Row>
      </View>
    </Row>
  );
}

function SubstitutionSection() {
  const substitution = useCartStore((s) => s.substitution);
  const setSubstitution = useCartStore((s) => s.setSubstitution);
  return (
    <Section title="If an item runs out" subtitle="Stock can change between your order and packing.">
      <Card padding={spacing.md}>
        <View accessibilityRole="radiogroup">
          {SUBSTITUTION_OPTIONS.map((option, i) => (
            <OptionRow key={option.value} selected={substitution === option.value} title={option.title} subtitle={option.detail} divider={i > 0} onPress={() => setSubstitution(option.value)} />
          ))}
        </View>
      </Card>
    </Section>
  );
}

function InstructionsSection() {
  const instructions = useCartStore((s) => s.instructions);
  const toggle = useCartStore((s) => s.toggleInstruction);
  const note = useCartStore((s) => s.note);
  const setNote = useCartStore((s) => s.setNote);
  return (
    <Section title="Delivery instructions" subtitle="Choose any that apply.">
      <Row gap="sm" wrap>
        {DELIVERY_INSTRUCTIONS.map((instruction) => (
          <Chip key={instruction} label={instruction} selected={instructions.includes(instruction)} onPress={() => toggle(instruction)} />
        ))}
      </Row>
      <Input
        label="Note for the store or rider (optional)"
        value={note}
        onChangeText={(v) => setNote(v.slice(0, MAX_NOTE))}
        multiline
        maxLength={MAX_NOTE}
        hint={`${note.length} of ${MAX_NOTE} characters. For example, a gate code or how you want the fish cut.`}
      />
    </Section>
  );
}

function TipSection() {
  const tip = useCartStore((s) => s.tip);
  const setTip = useCartStore((s) => s.setTip);
  const startsCustom = tip > 0 && !TIP_OPTIONS.includes(tip);
  const [customOpen, setCustomOpen] = useState(startsCustom);
  const [custom, setCustom] = useState(startsCustom ? String(tip) : '');
  const [error, setError] = useState<string>();

  const changeCustom = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    setCustom(digits);
    const amount = Number(digits);
    if (!digits) {
      setTip(0);
      setError(undefined);
    } else if (amount < 1 || amount > MAX_TIP) {
      setTip(0);
      setError(`Enter a tip between ${formatPrice(1)} and ${formatPrice(MAX_TIP)}.`);
    } else {
      setTip(amount);
      setError(undefined);
    }
  };

  return (
    <Section title="Tip your delivery partner" subtitle="Optional. Tap an amount again to remove it.">
      <Row gap="sm" wrap>
        {TIP_OPTIONS.map((amount) => {
          const selected = !customOpen && tip === amount;
          return (
            <Chip
              key={amount}
              label={formatPrice(amount)}
              selected={selected}
              onPress={() => {
                setCustomOpen(false);
                setCustom('');
                setError(undefined);
                setTip(selected ? 0 : amount);
              }}
            />
          );
        })}
        <Chip
          label="Other amount"
          selected={customOpen}
          onPress={() => {
            setTip(0);
            setCustom('');
            setError(undefined);
            setCustomOpen(!customOpen);
          }}
        />
      </Row>
      {customOpen ? (
        <Input label="Tip amount" prefix={'\u20b9'} value={custom} onChangeText={changeCustom} keyboardType="number-pad" maxLength={4} error={error} autoFocus returnKeyType="done" />
      ) : null}
      <Text variant="captionSm" color="muted">
        The whole tip goes to your delivery partner. FreshlyHub keeps none of it.
      </Text>
    </Section>
  );
}

function CouponRow({ onOpen }: { onOpen: () => void }) {
  const { colors } = useTheme();
  const t = useT();
  const code = useCartStore((s) => s.couponCode);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const isFirstOrder = useOrderStore((s) => s.orders.length === 0);
  const bill = useCartBill();
  const coupon = COUPONS.find((c) => c.code === code);
  const check = coupon ? checkCoupon(coupon, bill.itemTotal, { isFirstOrder }) : undefined;
  const usable = COUPONS.filter((c) => checkCoupon(c, bill.itemTotal, { isFirstOrder }).ok).length;

  const title = coupon ? (check?.ok ? `${coupon.code} applied` : `${coupon.code} is not applying`) : t('cart.applyCoupon');
  const detail = coupon
    ? check?.ok
      ? check.freeDelivery
        ? 'Delivery fee waived'
        : `You save ${formatPrice(check.discount)}`
      : check?.reason
    : usable > 0
      ? `${usable} ${usable === 1 ? 'offer works' : 'offers work'} on this cart`
      : 'See offers and what unlocks them';

  return (
    <Card padding={spacing.md}>
      <Row gap="md">
        <Tap onPress={onOpen} label={`${title}. ${detail ?? ''}. Open coupons`} hitSlop={4} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.minTouch }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFC83D', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="SealPercent" size={22} color="#3D2C00" weight="fill" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="titleMd">{title}</Text>
            {detail ? (
              <Text variant="captionSm" accessibilityLiveRegion="polite" style={{ color: coupon ? (check?.ok ? colors.primary : colors.warning) : colors.muted, fontVariant: ['tabular-nums'] }}>
                {detail}
              </Text>
            ) : null}
          </View>
          {coupon ? null : <Icon name="CaretRight" size={18} color={colors.mutedSoft} />}
        </Tap>
        {coupon ? (
          <Tap onPress={removeCoupon} label={`Remove coupon ${coupon.code}`} hitSlop={12} style={{ paddingVertical: spacing.sm }}>
            <Text variant="titleSm" color="error">
              Remove
            </Text>
          </Tap>
        ) : null}
      </Row>
    </Card>
  );
}

function WalletRow() {
  const { colors } = useTheme();
  const balance = useWalletStore((s) => s.balance);
  const useWallet = useCartStore((s) => s.useWallet);
  const setUseWallet = useCartStore((s) => s.setUseWallet);
  const bill = useCartBill();
  if (balance <= 0) return null;
  return (
    <Card padding={spacing.md}>
      <Row gap="md" style={{ minHeight: layout.minTouch }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="Wallet" size={22} color={colors.ink} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="titleMd">Use wallet balance</Text>
          <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
            {useWallet ? `${formatPrice(bill.walletUsed)} of your ${formatPrice(balance)} will be used` : `You have ${formatPrice(balance)}`}
          </Text>
        </View>
        <Switch value={useWallet} onChange={setUseWallet} label="Use wallet balance" />
      </Row>
    </Card>
  );
}
