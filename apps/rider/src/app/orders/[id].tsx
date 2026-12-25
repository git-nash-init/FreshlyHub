import { formatPrice, formatTime, pluralize, useRiderStore } from '@freshlyhub/core';
import { Button, EmptyState, Icon, KeyValue, Row, Screen, Text, Timeline, spacing, useTheme, type TimelineStep } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { LoadGate, Notice, Panel, useLoad } from '@/components/ui';
import { OutcomeBadge, jobWhen, useJobOutcome } from '@/features/orders/status';
import { useLocalStore } from '@/store/local';

export default function OrderDetailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const load = useLoad();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useRiderStore((s) => s.history.find((j) => j.id === id));
  const note = useLocalStore((s) => (id ? s.undelivered[id] : undefined));
  const usedPhoto = useLocalStore((s) => (id ? !!s.proof[id] : false));
  const outcomeOf = useJobOutcome();

  if (!job) {
    return (
      <Screen title="Order">
        <EmptyState icon="Receipt" title="This order is not in your history" body="It may belong to a different account or have been removed." actionLabel="Back to orders" onAction={() => router.back()} />
      </Screen>
    );
  }

  const outcome = outcomeOf(job);
  const delivered = outcome === 'delivered';
  const total = job.payout + job.tip;
  const endedAt = job.completedAt ? formatTime(job.completedAt) : undefined;

  const steps: TimelineStep[] = delivered
    ? [
        { title: 'Request received', detail: formatTime(job.offeredAt), state: 'done' },
        { title: 'Accepted', state: 'done' },
        { title: `Picked up from ${job.storeName}`, state: 'done' },
        { title: `Delivered in ${job.dropArea}`, detail: [endedAt, usedPhoto ? 'Confirmed with a photo' : 'Confirmed with the delivery code'].filter(Boolean).join(', '), state: 'done' },
      ]
    : outcome === 'undelivered'
      ? [
          { title: 'Request received', detail: formatTime(job.offeredAt), state: 'done' },
          { title: 'Accepted', state: 'done' },
          { title: 'Marked as not delivered', detail: [endedAt, note?.reason].filter(Boolean).join(', '), state: 'current' },
          { title: 'Delivered', state: 'upcoming' },
        ]
      : [
          { title: 'Request received', detail: formatTime(job.offeredAt), state: 'done' },
          { title: outcome === 'missed' ? 'Not answered within 30 seconds' : 'Declined by you', detail: endedAt, state: 'current' },
          { title: 'Offered to another partner', state: 'upcoming' },
        ];

  return (
    <Screen title={`Order ${job.orderNumber}`} padded footer={<Button title="Get help with this order" icon="Headset" variant="dark" onPress={() => router.push('/support/chat')} />}>
      <LoadGate load={load} rows={4}>
        <View style={{ gap: spacing.base, paddingTop: spacing.sm }}>
          <Row justify="space-between" gap="md">
            <Text variant="bodyMd" color="body" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
              {jobWhen(job)}
            </Text>
            <OutcomeBadge outcome={outcome} />
          </Row>

          <View>
            <Text variant="caption" color="body">
              {delivered ? 'You earned' : 'Earnings'}
            </Text>
            <Text variant="etaDisplay" accessibilityLabel={delivered ? `You earned ${formatPrice(total)}` : 'No earnings for this order'}>
              {delivered ? formatPrice(total) : formatPrice(0)}
            </Text>
          </View>

          {delivered ? null : (
            <Notice
              tone="info"
              text={
                outcome === 'undelivered'
                  ? 'This order was not delivered, so no fare was paid. If that is wrong, contact support.'
                  : outcome === 'missed'
                    ? 'You did not answer in time, so the order went to another partner.'
                    : 'You declined this request, so the order went to another partner.'
              }
            />
          )}

          <Panel style={{ gap: spacing.md }}>
            <Row gap="md" align="flex-start">
              <Icon name="Storefront" size={24} />
              <View style={{ flex: 1 }}>
                <Text variant="caption" color="body">
                  Picked up from
                </Text>
                <Text variant="titleMd">{job.storeName}</Text>
                <Text variant="bodySm" color="body">
                  {job.storeAddress}
                </Text>
              </View>
            </Row>
            <Row gap="md" align="flex-start">
              <Icon name="MapPin" size={24} />
              <View style={{ flex: 1 }}>
                <Text variant="caption" color="body">
                  Delivered to
                </Text>
                <Text variant="titleMd">{job.dropArea}</Text>
                <Text variant="bodySm" color="body">
                  {pluralize(job.itemCount, 'item')}, {job.distanceKm} km
                </Text>
              </View>
            </Row>
          </Panel>

          <View>
            <Text variant="displaySm" accessibilityRole="header" style={{ marginBottom: spacing.md }}>
              What happened
            </Text>
            <Timeline steps={steps} />
          </View>

          {delivered ? (
            <Panel>
              <Text variant="titleMd" accessibilityRole="header" style={{ marginBottom: spacing.xs }}>
                Earnings for this order
              </Text>
              <KeyValue label="Base fare" value={formatPrice(job.payout)} />
              <KeyValue label="Tip from the customer" value={job.tip > 0 ? formatPrice(job.tip) : 'No tip'} />
              <View style={{ height: 1, backgroundColor: colors.hairline, marginVertical: spacing.sm }} />
              <KeyValue label="Total" value={formatPrice(total)} bold />
              {job.cashToCollect > 0 ? <KeyValue label="Cash collected for FreshlyHub" value={formatPrice(job.cashToCollect)} hint="Added to your cash in hand, not to your earnings." /> : null}
            </Panel>
          ) : null}
        </View>
      </LoadGate>
    </Screen>
  );
}
