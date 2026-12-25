import { useOrder, useOrderStore } from '@freshlyhub/core';
import { Button, Chip, EmptyState, Icon, InlineNotice, Input, Row, Screen, Text, haptic, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { FieldError } from '@/components/buy/parts';
import { OrderMissing, StarInput } from '@/components/orders/OrderParts';
import { refundEligibility, riderFor } from '@/components/orders/orderMeta';

const GOOD_TAGS = ['Fresh items', 'Well packed', 'On time', 'Polite delivery partner', 'Good value'];
const BAD_TAGS = ['Items not fresh', 'Poor packing', 'Late delivery', 'Something was missing', 'Delivery partner was rude'];
const STAR_WORD = ['', 'Very poor', 'Poor', 'Average', 'Good', 'Excellent'];
const MAX_COMMENT = 300;
/** Points the order store awards the first time an order is rated. */
const RATING_POINTS = 10;

export default function RateOrderScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const rate = useOrderStore((s) => s.rate);
  const existing = order?.rating;

  const [items, setItems] = useState(existing?.items ?? 0);
  const [delivery, setDelivery] = useState(existing?.delivery ?? 0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [errors, setErrors] = useState<{ items?: string; delivery?: string }>({});
  const [working, setWorking] = useState(false);
  const [done, setDone] = useState<'first' | 'updated'>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!order) return <OrderMissing title="Rate order" />;

  const backToOrder = () => (router.canGoBack() ? router.back() : router.replace(`/order/${order.id}`));

  if (done) {
    return (
      <Screen
        title="Rate order"
        subtitle={order.number}
        footer={
          <View style={{ gap: spacing.sm }}>
            <Button title="Back to order" onPress={backToOrder} />
            <Button title="Keep shopping" variant="ghost" onPress={() => (router.canDismiss() ? router.dismissAll() : router.replace('/(tabs)'))} />
          </View>
        }
      >
        <View style={{ alignItems: 'center', paddingHorizontal: layout.gutter, paddingTop: spacing.xxl, gap: spacing.sm }} accessibilityLiveRegion="polite">
          <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Icon name="Star" size={44} color={colors.primary} weight="fill" />
          </View>
          <Text variant="displayXl" align="center" accessibilityRole="header">
            {done === 'first' ? 'Thanks for rating' : 'Rating updated'}
          </Text>
          <Text variant="bodyMd" color="body" align="center" style={{ maxWidth: 320 }}>
            {done === 'first'
              ? `You earned ${RATING_POINTS} points. Your rating goes to the store and the delivery partner, and it helps us fix what did not go well.`
              : 'Your new rating replaces the earlier one. Points are given once per order, so none were added this time.'}
          </Text>
        </View>
      </Screen>
    );
  }

  if (order.status !== 'delivered' && order.status !== 'refunded') {
    return (
      <Screen title="Rate order" subtitle={order.number}>
        <EmptyState
          icon="Star"
          title={order.status === 'cancelled' ? 'Cancelled orders cannot be rated' : 'You can rate this order once it arrives'}
          body={order.status === 'cancelled' ? 'This order was cancelled before it was delivered.' : 'Come back here after the delivery to tell us how it went.'}
          actionLabel="Back to order"
          onAction={backToOrder}
        />
      </Screen>
    );
  }

  const rider = riderFor(order);
  const lowest = Math.min(items || 5, delivery || 5);
  const unhappy = lowest <= 3;
  const tagOptions = unhappy ? BAD_TAGS : GOOD_TAGS;
  const canRefund = refundEligibility(order).ok;

  const submit = () => {
    if (working) return;
    const found = {
      items: items ? undefined : 'Tap a star to rate the items.',
      delivery: delivery ? undefined : 'Tap a star to rate the delivery.',
    };
    setErrors(found);
    if (found.items || found.delivery) {
      haptic('error');
      return;
    }
    setWorking(true);
    timer.current = setTimeout(() => {
      // The rating type has no field for tags, so the chosen ones are kept at the start of the comment.
      const picked = tags.filter((tag) => tagOptions.includes(tag));
      const text = [picked.join(', '), comment.trim()].filter(Boolean).join('. ');
      rate(order.id, { items, delivery, comment: text || undefined });
      haptic('success');
      setDone(existing ? 'updated' : 'first');
      setWorking(false);
    }, 500);
  };

  return (
    <Screen title="Rate order" subtitle={order.number} padded footer={<Button title={existing ? 'Update rating' : 'Submit rating'} onPress={submit} loading={working} />}>
      <View style={{ gap: spacing.xl, paddingTop: spacing.base }}>
        {existing ? <InlineNotice tone="info" text="You have already rated this order. You can change your rating here." /> : null}

        <View style={{ gap: spacing.sm }}>
          <Text variant="displaySm" accessibilityRole="header">
            How were the items?
          </Text>
          <Text variant="bodySm" color="muted">
            Freshness, quality and packing.
          </Text>
          <Row gap="md" wrap>
            <StarInput
              value={items}
              label="Rate the items"
              onChange={(stars) => {
                setItems(stars);
                setErrors((e) => ({ ...e, items: undefined }));
              }}
            />
            {items ? (
              <Text variant="titleSm" color="body" accessibilityLiveRegion="polite">
                {STAR_WORD[items]}
              </Text>
            ) : null}
          </Row>
          {errors.items ? <FieldError text={errors.items} /> : null}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="displaySm" accessibilityRole="header">
            How was the delivery?
          </Text>
          <Text variant="bodySm" color="muted">
            {rider ? `Delivered by ${rider.name}.` : 'Timing and the handover at your door.'}
          </Text>
          <Row gap="md" wrap>
            <StarInput
              value={delivery}
              label="Rate the delivery"
              onChange={(stars) => {
                setDelivery(stars);
                setErrors((e) => ({ ...e, delivery: undefined }));
              }}
            />
            {delivery ? (
              <Text variant="titleSm" color="body" accessibilityLiveRegion="polite">
                {STAR_WORD[delivery]}
              </Text>
            ) : null}
          </Row>
          {errors.delivery ? <FieldError text={errors.delivery} /> : null}
        </View>

        {items || delivery ? (
          <View style={{ gap: spacing.md }}>
            <Text variant="displaySm" accessibilityRole="header">
              {unhappy ? 'What went wrong?' : 'What went well?'}
            </Text>
            <Row gap="sm" wrap>
              {tagOptions.map((tag) => (
                <Chip key={tag} label={tag} selected={tags.includes(tag)} onPress={() => setTags((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]))} />
              ))}
            </Row>
          </View>
        ) : null}

        <Input
          label="Add a comment (optional)"
          value={comment}
          onChangeText={(v) => setComment(v.slice(0, MAX_COMMENT))}
          multiline
          maxLength={MAX_COMMENT}
          editable={!working}
          hint={`${comment.length} of ${MAX_COMMENT} characters`}
        />

        {unhappy && items > 0 && items <= 2 && canRefund ? (
          <InlineNotice tone="warning" text="Sorry the items were not right. If something was missing, damaged or stale, you can ask for a refund." actionLabel="Request a refund" onAction={() => router.push(`/order/${order.id}/refund`)} />
        ) : null}
      </View>
    </Screen>
  );
}
