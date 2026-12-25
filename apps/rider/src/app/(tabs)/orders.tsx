import { formatPrice, pluralize, useRiderStore, type RiderJob } from '@freshlyhub/core';
import { EmptyState, Icon, Row, Tap, Text, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LoadGate, Segmented, TabScreen, useLoad } from '@/components/ui';
import { OutcomeBadge, jobWhen, outcomeLabel, useJobOutcome, type JobOutcome } from '@/features/orders/status';

type Filter = 'all' | 'delivered' | 'other';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'other', label: 'Declined or missed' },
];

const EMPTY: Record<Filter, { title: string; body: string }> = {
  all: { title: 'No orders yet', body: 'Go online from Home. Every request you get shows here, whether you deliver it or not.' },
  delivered: { title: 'No deliveries yet', body: 'Orders you complete show here with what you earned.' },
  other: { title: 'Nothing declined or missed', body: 'Requests you decline, miss or cannot deliver show here.' },
};

function OrderRow({ job, outcome, onPress }: { job: RiderJob; outcome: JobOutcome; onPress: () => void }) {
  const { colors } = useTheme();
  const earned = outcome === 'delivered' ? formatPrice(job.payout + job.tip) : 'No earnings';
  return (
    <Tap
      onPress={onPress}
      hitSlop={0}
      label={`${jobWhen(job)}. ${job.storeName} to ${job.dropArea}. ${outcomeLabel(outcome)}. ${earned}. Open order ${job.orderNumber}`}
      style={{ minHeight: 88, paddingVertical: spacing.md, paddingHorizontal: layout.gutter, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft, gap: spacing.xs }}
    >
      <Row justify="space-between" gap="md">
        <Text variant="bodySm" color="body" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
          {jobWhen(job)}
        </Text>
        <OutcomeBadge outcome={outcome} />
      </Row>
      <Row gap="md" align="flex-start">
        <View style={{ flex: 1 }}>
          <Text variant="titleMd" numberOfLines={2}>
            {job.storeName} to {job.dropArea}
          </Text>
          <Text variant="bodySm" color="body" style={{ marginTop: 2, fontVariant: ['tabular-nums'] }}>
            {job.orderNumber}, {pluralize(job.itemCount, 'item')}, {job.distanceKm} km
          </Text>
        </View>
        <Text variant={outcome === 'delivered' ? 'priceLg' : 'bodySm'} color={outcome === 'delivered' ? 'ink' : 'body'}>
          {earned}
        </Text>
        <Icon name="CaretRight" size={18} color={colors.muted} />
      </Row>
    </Tap>
  );
}

export default function OrdersScreen() {
  const router = useRouter();
  const load = useLoad();
  const history = useRiderStore((s) => s.history);
  const outcomeOf = useJobOutcome();
  const [filter, setFilter] = useState<Filter>('all');

  const rows = history
    .map((job) => ({ job, outcome: outcomeOf(job) }))
    .filter(({ outcome }) => filter === 'all' || (filter === 'delivered' ? outcome === 'delivered' : outcome !== 'delivered'));

  return (
    <TabScreen title="Orders">
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.sm }}>
        <Segmented items={FILTERS} value={filter} onChange={setFilter} label="Filter orders" />
      </View>
      <LoadGate load={load}>
        {rows.length === 0 ? (
          <EmptyState icon="Receipt" title={EMPTY[filter].title} body={EMPTY[filter].body} actionLabel={history.length === 0 ? 'Go to home' : undefined} onAction={() => router.navigate('/(tabs)')} />
        ) : (
          <View accessibilityLiveRegion="polite">
            <Text variant="bodySm" color="body" style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.xs }}>
              {pluralize(rows.length, 'order')}
            </Text>
            {rows.map(({ job, outcome }) => (
              <OrderRow key={job.id} job={job} outcome={outcome} onPress={() => router.push(`/orders/${job.id}`)} />
            ))}
          </View>
        )}
      </LoadGate>
    </TabScreen>
  );
}
