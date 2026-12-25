import { REFUND_REASONS, formatPrice, pluralize, useAppStore, useOrder, useOrderStore, type Order, type OrderItem } from '@freshlyhub/core';
import {
  Button, Card, EmptyState, Icon, IconButton, InlineNotice, Input, KeyValue, Photo, Row, Screen, Tap, Text, haptic, layout, radius, spacing, useTheme,
} from '@freshlyhub/ui-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { FieldError, OptionRow, Section } from '@/components/buy/parts';
import { OrderMissing } from '@/components/orders/OrderParts';
import { refundEligibility } from '@/components/orders/orderMeta';

const MAX_PHOTOS = 3;
const MAX_NOTE = 300;
const MIN_NOTE = 10;

const lineKey = (item: OrderItem) => `${item.productId}-${item.variantId}`;

/**
 * What the chosen items are worth. If a coupon took money off the order, each item's
 * share of that discount comes off the refund too, so nobody is refunded more than they paid.
 */
function refundBreakdown(order: Order, affected: Record<string, number>) {
  const itemsValue = order.items.reduce((sum, item) => sum + item.price * (affected[lineKey(item)] ?? 0), 0);
  const { itemTotal, couponDiscount } = order.bill;
  const couponShare = itemTotal > 0 ? Math.round((itemsValue / itemTotal) * couponDiscount) : 0;
  return { itemsValue, couponShare, amount: Math.max(0, itemsValue - couponShare) };
}

type Errors = Partial<Record<'items' | 'reason' | 'note' | 'submit', string>>;

export default function RefundRequestScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const requestRefund = useOrderStore((s) => s.requestRefund);

  const [affected, setAffected] = useState<Record<string, number>>({});
  const [reason, setReason] = useState<string>();
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoProblem, setPhotoProblem] = useState<{ text: string; settings?: boolean }>();
  const [picking, setPicking] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [working, setWorking] = useState(false);
  const [sentAmount, setSentAmount] = useState<number>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!order) return <OrderMissing title="Request a refund" />;

  const backToOrder = () => (router.canGoBack() ? router.back() : router.replace(`/order/${order.id}`));
  const getHelp = () => router.push({ pathname: '/support/new', params: { orderId: order.id } });

  if (sentAmount !== undefined) {
    return (
      <Screen title="Request a refund" subtitle={order.number} footer={<Button title="Back to order" onPress={backToOrder} />}>
        <View style={{ alignItems: 'center', paddingHorizontal: layout.gutter, paddingTop: spacing.xxl, gap: spacing.sm }} accessibilityLiveRegion="polite">
          <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Icon name="CheckCircle" size={44} color={colors.primary} weight="fill" />
          </View>
          <Text variant="displayXl" align="center" accessibilityRole="header">
            Refund request sent
          </Text>
          <Text variant="bodyMd" color="body" align="center" style={{ maxWidth: 320, fontVariant: ['tabular-nums'] }}>
            We are reviewing your request for {formatPrice(sentAmount)}. Most requests are answered within an hour, and approved refunds go to your FreshlyHub wallet.
          </Text>
          <Text variant="bodySm" color="muted" align="center" style={{ maxWidth: 320 }}>
            You can follow its status on the order page.
          </Text>
        </View>
      </Screen>
    );
  }

  if (order.refund && !working) {
    return (
      <Screen title="Request a refund" subtitle={order.number}>
        <EmptyState
          icon="ArrowsClockwise"
          title="You have already asked for a refund"
          body={`Your request for ${formatPrice(order.refund.amount)} is on the order page, along with its status.`}
          actionLabel="Back to order"
          onAction={backToOrder}
          secondaryLabel="Get help"
          onSecondary={getHelp}
        />
      </Screen>
    );
  }

  const eligibility = refundEligibility(order);
  if (!eligibility.ok && !working) {
    return (
      <Screen title="Request a refund" subtitle={order.number}>
        <EmptyState icon="ArrowsClockwise" title="A refund cannot be requested here" body={`${eligibility.reason} If something was wrong with this order, support can still look into it.`} actionLabel="Get help" onAction={getHelp} secondaryLabel="Back to order" onSecondary={backToOrder} />
      </Screen>
    );
  }

  const { itemsValue, couponShare, amount } = refundBreakdown(order, affected);
  const chosen = order.items.filter((item) => (affected[lineKey(item)] ?? 0) > 0);

  const check = (): Errors => ({
    items: chosen.length === 0 ? 'Choose at least one item that had a problem.' : undefined,
    reason: reason ? undefined : 'Choose what went wrong.',
    note: note.trim().length < MIN_NOTE ? `Describe the problem in at least ${MIN_NOTE} characters so we can check it quickly.` : undefined,
  });

  const setQty = (item: OrderItem, qty: number) => {
    setAffected((current) => ({ ...current, [lineKey(item)]: Math.max(0, Math.min(item.qty, qty)) }));
    setErrors((e) => ({ ...e, items: undefined, submit: undefined }));
  };

  const addPhotos = async () => {
    if (picking || photos.length >= MAX_PHOTOS) return;
    setPicking(true);
    setPhotoProblem(undefined);
    try {
      // The browser shows its own file chooser and needs no permission.
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setPhotoProblem({
            text: permission.canAskAgain
              ? 'FreshlyHub needs access to your photos to attach them. You can still send the request without photos.'
              : 'Photo access is turned off for FreshlyHub. Turn it on in your phone settings, or send the request without photos.',
            settings: !permission.canAskAgain,
          });
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: MAX_PHOTOS - photos.length, quality: 0.6 });
      if (result.canceled) return;
      const picked = result.assets.map((asset) => asset.uri);
      setPhotos((current) => [...current, ...picked.filter((uri) => !current.includes(uri))].slice(0, MAX_PHOTOS));
    } catch {
      setPhotoProblem({ text: 'We could not open your photos. Try again, or send the request without photos.' });
    } finally {
      setPicking(false);
    }
  };

  const submit = () => {
    if (working) return;
    const found = check();
    setErrors(found);
    if (found.items || found.reason || found.note || !reason) {
      haptic('error');
      return;
    }
    setWorking(true);
    timer.current = setTimeout(() => {
      const mode = useAppStore.getState().networkMode;
      if (mode === 'offline' || mode === 'error') {
        setWorking(false);
        haptic('error');
        return setErrors({
          submit: mode === 'offline'
            ? 'You appear to be offline, so the request was not sent. Everything you entered is still here. Check your connection and try again.'
            : 'Our servers did not respond, so the request was not sent. Everything you entered is still here. Try again in a moment.',
        });
      }
      const items = chosen.map((item) => `${affected[lineKey(item)]} \u00d7 ${item.name} (${item.variantLabel})`).join(', ');
      requestRefund(order.id, { reason, note: `${note.trim()}\nItems: ${items}`, photos, amount });
      haptic('success');
      setSentAmount(amount);
      setWorking(false);
    }, 800);
  };

  return (
    <Screen
      title="Request a refund"
      subtitle={order.number}
      footer={
        <View style={{ gap: spacing.sm }}>
          {errors.submit ? <FieldError text={errors.submit} /> : null}
          <Button title={amount > 0 ? `Request refund of ${formatPrice(amount)}` : 'Request refund'} onPress={submit} loading={working} />
        </View>
      }
    >
      <View style={{ gap: spacing.xl, paddingTop: spacing.sm }}>
        <Section title="Which items had a problem?" subtitle="Choose every item that was affected." error={errors.items}>
          <Card padding={spacing.md}>
            {order.items.map((item, i) => {
              const qty = affected[lineKey(item)] ?? 0;
              const selected = qty > 0;
              return (
                <View key={lineKey(item)} style={{ borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.hairlineSoft }}>
                  <Tap
                    feedback="opacity"
                    haptics="select"
                    hitSlop={0}
                    disabled={working}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    label={`${item.name}, ${item.variantLabel}, ${formatPrice(item.price)} each, ${item.qty} ordered`}
                    onPress={() => setQty(item, selected ? 0 : item.qty)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md - 2, minHeight: 56 }}
                  >
                    <View style={{ width: 22, height: 22, borderRadius: radius.xs + 2, borderWidth: selected ? 0 : 1.5, borderColor: colors.borderStrong, backgroundColor: selected ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                      {selected ? <Icon name="Check" size={14} color={colors.onPrimary} weight="bold" /> : null}
                    </View>
                    <Photo imageKey={item.image} width={44} radius={radius.sm + 2} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="titleSm" numberOfLines={2}>
                        {item.name}
                      </Text>
                      <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
                        {item.variantLabel}, {item.qty} {'\u00d7'} {formatPrice(item.price)}
                      </Text>
                    </View>
                    <Text variant="price">{formatPrice(item.price * item.qty)}</Text>
                  </Tap>
                  {selected && item.qty > 1 ? (
                    <Row justify="space-between" gap="md" style={{ paddingLeft: 22 + spacing.md, paddingBottom: spacing.sm }}>
                      <Text variant="bodySm" color="body" style={{ flex: 1 }}>
                        How many were affected?
                      </Text>
                      <Row gap="xs">
                        <IconButton icon="Minus" label={`One fewer ${item.name}`} variant="soft" size={36} disabled={working || qty <= 1} onPress={() => setQty(item, qty - 1)} />
                        <Text variant="titleMd" align="center" accessibilityLiveRegion="polite" accessibilityLabel={`${qty} of ${item.qty} affected`} style={{ minWidth: 48, fontVariant: ['tabular-nums'] }}>
                          {qty} of {item.qty}
                        </Text>
                        <IconButton icon="Plus" label={`One more ${item.name}`} variant="soft" size={36} disabled={working || qty >= item.qty} onPress={() => setQty(item, qty + 1)} />
                      </Row>
                    </Row>
                  ) : null}
                </View>
              );
            })}
          </Card>
        </Section>

        <Section title="What went wrong?" error={errors.reason}>
          <Card padding={spacing.md}>
            <View accessibilityRole="radiogroup">
              {REFUND_REASONS.map((item, i) => (
                <OptionRow
                  key={item}
                  selected={reason === item}
                  title={item}
                  divider={i > 0}
                  disabled={working}
                  onPress={() => {
                    setReason(item);
                    setErrors((e) => ({ ...e, reason: undefined, submit: undefined }));
                  }}
                />
              ))}
            </View>
          </Card>
          <Input
            label="Describe the problem"
            value={note}
            onChangeText={(v) => {
              setNote(v.slice(0, MAX_NOTE));
              if (errors.note) setErrors((e) => ({ ...e, note: undefined }));
            }}
            onBlur={() => {
              if (note.trim()) setErrors((e) => ({ ...e, note: check().note }));
            }}
            error={errors.note}
            hint={`${note.length} of ${MAX_NOTE} characters. For example, what was missing or how the item looked.`}
            multiline
            maxLength={MAX_NOTE}
            editable={!working}
          />
        </Section>

        <Section title="Photos (optional)" subtitle={`Up to ${MAX_PHOTOS}. A clear photo of the item or the bill helps us decide faster.`}>
          <Row gap="md" wrap>
            {photos.map((uri, i) => (
              <View key={uri} style={{ width: 96, height: 96 }}>
                <Image source={{ uri }} contentFit="cover" accessibilityLabel={`Photo ${i + 1} of ${photos.length}`} style={{ width: 96, height: 96, borderRadius: radius.md, backgroundColor: colors.surfaceStrong }} />
                <View style={{ position: 'absolute', top: 4, right: 4 }}>
                  <IconButton icon="X" label={`Remove photo ${i + 1}`} variant="floating" size={32} weight="bold" disabled={working} onPress={() => setPhotos((current) => current.filter((p) => p !== uri))} />
                </View>
              </View>
            ))}
            {photos.length < MAX_PHOTOS ? (
              <Tap
                feedback="scale"
                hitSlop={0}
                disabled={working || picking}
                onPress={addPhotos}
                label={photos.length === 0 ? 'Add photos' : `Add another photo, ${photos.length} of ${MAX_PHOTOS} added`}
                style={{ width: 96, height: 96, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, opacity: picking ? 0.5 : 1 }}
              >
                <Icon name="Camera" size={24} color={colors.ink} />
                <Text variant="captionSm" color="body">
                  {picking ? 'Opening' : 'Add photo'}
                </Text>
              </Tap>
            ) : null}
          </Row>
          {photoProblem ? (
            <InlineNotice tone="warning" text={photoProblem.text} actionLabel={photoProblem.settings ? 'Open settings' : undefined} onAction={photoProblem.settings ? () => void Linking.openSettings().catch(() => {}) : undefined} />
          ) : null}
        </Section>

        <Section title="Refund amount">
          <Card>
            {chosen.length === 0 ? (
              <Text variant="bodySm" color="muted">
                Choose the affected items to see how much you can ask for.
              </Text>
            ) : (
              <View accessibilityLiveRegion="polite">
                <KeyValue label={`${pluralize(chosen.reduce((n, item) => n + (affected[lineKey(item)] ?? 0), 0), 'item')} affected`} value={formatPrice(itemsValue)} />
                {couponShare > 0 ? <KeyValue label="Coupon discount already given on these items" value={`\u2212 ${formatPrice(couponShare)}`} /> : null}
                <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginVertical: spacing.xs }} />
                <KeyValue label="You are asking for" value={formatPrice(amount)} bold />
              </View>
            )}
          </Card>
          <Text variant="captionSm" color="muted">
            Delivery, handling fees and tips are not part of an item refund. Approved refunds are added to your FreshlyHub wallet.
          </Text>
        </Section>
      </View>
    </Screen>
  );
}
