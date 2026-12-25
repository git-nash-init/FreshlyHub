import { useRiderStore } from '@freshlyhub/core';
import { EmptyState, Icon, Row, Screen, Text, spacing, useTheme, type IconName } from '@freshlyhub/ui-native';
import { View } from 'react-native';
import { LoadGate, Panel, useLoad } from '@/components/ui';

/** Seeded locally: the shared data layer has no ratings feed for partners yet. */
const DISTRIBUTION: { stars: number; count: number }[] = [
  { stars: 5, count: 462 },
  { stars: 4, count: 28 },
  { stars: 3, count: 6 },
  { stars: 2, count: 3 },
  { stars: 1, count: 1 },
];
const RATED = DISTRIBUTION.reduce((n, d) => n + d.count, 0);

const COMMENTS: { id: string; name: string; stars: number; text: string; when: string }[] = [
  { id: 'c1', name: 'Ananya, Zoo Road', stars: 5, text: 'Reached before the time shown and called from the gate as I asked.', when: 'Today' },
  { id: 'c2', name: 'Rituraj, Chandmari', stars: 5, text: 'Fish was packed with ice and the bag was kept upright. Very careful.', when: 'Yesterday' },
  { id: 'c3', name: 'Meenakshi, Silpukhuri', stars: 4, text: 'Polite and quick. Could not find the lane at first but phoned to ask.', when: '2 days ago' },
  { id: 'c4', name: 'Debojit, Ganeshguri', stars: 5, text: 'Waited patiently while I arranged change for the cash payment.', when: '4 days ago' },
  { id: 'c5', name: 'Pallavi, Ulubari', stars: 3, text: 'Order was fine but the eggs were at the bottom of the bag.', when: 'Last week' },
];

const TIPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'Package', title: 'Pack heavy items at the bottom', body: 'Eggs, bread and leafy vegetables go on top. Keep fish and meat in a separate bag.' },
  { icon: 'PhoneCall', title: 'Call when you cannot find the address', body: 'A short call saves time for both of you and customers rate it well.' },
  { icon: 'NotePencil', title: 'Read the delivery instructions', body: 'Leave at the door, do not ring the bell, hand to security: follow what the customer asked.' },
  { icon: 'Timer', title: 'Tap "Arrived" only when you are there', body: 'Customers watch the status. Early taps lead to complaints.' },
];

function Stars({ value }: { value: number }) {
  const { colors } = useTheme();
  return (
    <Row gap="xxs" accessible accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="Star" size={16} color={n <= value ? colors.star : colors.borderStrong} weight={n <= value ? 'fill' : 'regular'} />
      ))}
    </Row>
  );
}

export default function RatingsScreen() {
  const { colors } = useTheme();
  const load = useLoad();
  const rider = useRiderStore((s) => s.rider);
  const hasRatings = !!rider && rider.rating > 0;

  return (
    <Screen title="Ratings" padded>
      <LoadGate load={load} rows={6}>
        {!hasRatings ? (
          <EmptyState icon="Star" title="No ratings yet" body="Customers can rate you after each delivery. Your average shows here once you have completed a few orders." />
        ) : (
          <View style={{ gap: spacing.lg, paddingTop: spacing.sm }}>
            <View accessible accessibilityLabel={`Your rating is ${rider.rating.toFixed(1)} out of 5, from your last ${RATED} rated deliveries`}>
              <Text variant="caption" color="body">
                Your rating
              </Text>
              <Row gap="sm" align="flex-end">
                <Text variant="etaDisplay" style={{ fontSize: 64, lineHeight: 68, letterSpacing: -1.5 }}>
                  {rider.rating.toFixed(1)}
                </Text>
                <Text variant="displaySm" style={{ marginBottom: 10 }}>
                  out of 5
                </Text>
              </Row>
              <Text variant="bodySm" color="body">
                From your last {RATED} rated deliveries.
              </Text>
            </View>

            <Panel style={{ gap: spacing.sm }}>
              <Text variant="titleMd" accessibilityRole="header">
                How customers rated you
              </Text>
              {DISTRIBUTION.map((d) => {
                const pct = d.count / RATED;
                return (
                  <Row key={d.stars} gap="md" accessible accessibilityLabel={`${d.stars} ${d.stars === 1 ? 'star' : 'stars'}: ${d.count} ratings, ${Math.round(pct * 100)} percent`}>
                    <Text variant="titleSm" style={{ width: 54, fontVariant: ['tabular-nums'] }}>
                      {d.stars} {d.stars === 1 ? 'star' : 'stars'}
                    </Text>
                    <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.surfaceStrong, overflow: 'hidden' }}>
                      <View style={{ width: `${Math.max(pct * 100, d.count > 0 ? 2 : 0)}%`, height: 10, borderRadius: 5, backgroundColor: colors.ink }} />
                    </View>
                    <Text variant="titleSm" align="right" style={{ width: 36, fontVariant: ['tabular-nums'] }}>
                      {d.count}
                    </Text>
                  </Row>
                );
              })}
            </Panel>

            <View>
              <Text variant="displayMd" accessibilityRole="header" style={{ marginBottom: spacing.sm }}>
                Recent comments
              </Text>
              {COMMENTS.map((c) => (
                <View key={c.id} style={{ paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft, gap: spacing.xs }}>
                  <Row justify="space-between" gap="md">
                    <Stars value={c.stars} />
                    <Text variant="bodySm" color="body">
                      {c.when}
                    </Text>
                  </Row>
                  <Text variant="bodyMd">{c.text}</Text>
                  <Text variant="bodySm" color="body">
                    {c.name}
                  </Text>
                </View>
              ))}
            </View>

            <View style={{ gap: spacing.md }}>
              <Text variant="displayMd" accessibilityRole="header">
                Ways to keep your rating high
              </Text>
              {TIPS.map((t) => (
                <Row key={t.title} gap="md" align="flex-start">
                  <Icon name={t.icon} size={24} />
                  <View style={{ flex: 1 }}>
                    <Text variant="titleMd">{t.title}</Text>
                    <Text variant="bodySm" color="body">
                      {t.body}
                    </Text>
                  </View>
                </Row>
              ))}
            </View>
          </View>
        )}
      </LoadGate>
    </Screen>
  );
}
