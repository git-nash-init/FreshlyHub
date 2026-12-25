import { formatPrice, summariseEarnings, useRiderStore } from '@freshlyhub/core';
import { Badge, EmptyState, Icon, KeyValue, Row, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EarningsChart } from '@/components/EarningsChart';
import { BigButton, BonusMeter, Figure, LoadGate, Panel, Segmented, TabScreen, useLoad } from '@/components/ui';
import { DAILY_BONUS, DAILY_TARGET, WEEKLY_BONUS, WEEKLY_TARGET } from '@/lib/constants';
import { PERIOD_LABEL, dayKey, formatDuration, periodDays, todayEarnings, weekDays, weekdayLong, type Period } from '@/lib/earnings';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'today', label: PERIOD_LABEL.today },
  { key: 'week', label: PERIOD_LABEL.week },
  { key: 'lastWeek', label: PERIOD_LABEL.lastWeek },
];

const TOTAL_LABEL: Record<Period, string> = { today: 'Earned today', week: 'Earned this week', lastWeek: 'Earned last week' };

/** An incentive still in play: target, reward and progress, on turmeric. */
function ActiveIncentive({ title, reward, done, target, unit }: { title: string; reward: number; done: number; target: number; unit: string }) {
  const { colors } = useTheme();
  const count = Math.min(done, target);
  const left = target - count;
  return (
    <View style={{ backgroundColor: colors.deal, borderRadius: radius.lg, padding: spacing.base, gap: spacing.sm }}>
      <Row justify="space-between" align="flex-start" gap="md">
        <Row gap="sm" style={{ flex: 1 }}>
          <Icon name="Target" size={22} color={colors.dealInk} weight="bold" />
          <Text variant="titleMd" color="dealInk" style={{ flex: 1 }}>
            {title}
          </Text>
        </Row>
        <Text variant="displaySm" color="dealInk" style={{ fontVariant: ['tabular-nums'] }}>
          {formatPrice(reward)}
        </Text>
      </Row>
      <BonusMeter value={count / target} label={`Progress: ${count} of ${target} deliveries`} />
      <Text variant="bodySm" color="dealInk" style={{ fontVariant: ['tabular-nums'] }}>
        {left > 0 ? `${count} of ${target} done. ${left} more ${unit}.` : `${count} of ${target} done. Target reached.`}
      </Text>
    </View>
  );
}

export default function EarningsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const load = useLoad();
  const [period, setPeriod] = useState<Period>('today');
  const earnings = useRiderStore((s) => s.earnings);
  const payoutBalance = useRiderStore((s) => s.payoutBalance);

  const summary = summariseEarnings(periodDays(earnings, period));
  const chartDays = weekDays(earnings, period === 'lastWeek' ? -1 : 0);
  const today = todayEarnings(earnings);
  const thisWeek = summariseEarnings(weekDays(earnings, 0));
  const earned = [...weekDays(earnings, 0), ...weekDays(earnings, -1)]
    .filter((d) => d.incentives > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <TabScreen title="Earnings" footer={<BigButton title="Go to payouts" trailing={formatPrice(payoutBalance)} onPress={() => router.push('/payouts')} />}>
      <LoadGate load={load} rows={6}>
        {earnings.length === 0 ? (
          <EmptyState icon="ChartBar" title="No earnings yet" body="Go online from Home and complete a delivery. What you earn shows here straight away." actionLabel="Go to home" onAction={() => router.navigate('/(tabs)')} />
        ) : (
          <View style={{ paddingHorizontal: layout.gutter, gap: spacing.lg, paddingTop: spacing.sm }}>
            <Segmented items={PERIODS} value={period} onChange={setPeriod} label="Earnings period" />

            <View accessibilityLiveRegion="polite">
              <Figure label={TOTAL_LABEL[period]} value={formatPrice(summary.total)} size="xl" sub={`${summary.deliveries} ${summary.deliveries === 1 ? 'delivery' : 'deliveries'}, ${formatDuration(summary.onlineMinutes)} online`} />
            </View>

            <View>
              <Text variant="displaySm" accessibilityRole="header" style={{ marginBottom: spacing.sm }}>
                {period === 'lastWeek' ? 'Last week, day by day' : 'This week, day by day'}
              </Text>
              <EarningsChart days={chartDays} highlight={period === 'lastWeek' ? undefined : dayKey()} />
            </View>

            <Panel>
              <Text variant="titleMd" accessibilityRole="header" style={{ marginBottom: spacing.xs }}>
                Breakdown, {PERIOD_LABEL[period].toLowerCase()}
              </Text>
              <KeyValue label="Base fare" value={formatPrice(summary.baseFare)} />
              <KeyValue label="Incentives" value={formatPrice(summary.incentives)} />
              <KeyValue label="Tips" value={formatPrice(summary.tips)} hint="Tips go to you in full." />
              <View style={{ height: 1, backgroundColor: colors.hairline, marginVertical: spacing.sm }} />
              <KeyValue label="Total" value={formatPrice(summary.total)} bold />
            </Panel>

            <Row gap="xl" align="flex-start">
              <Figure label="Deliveries" value={String(summary.deliveries)} />
              <Figure label="Online hours" value={formatDuration(summary.onlineMinutes)} />
            </Row>

            <View style={{ gap: spacing.md }}>
              <Text variant="displayMd" accessibilityRole="header">
                Incentives
              </Text>
              <ActiveIncentive title={`${DAILY_TARGET} deliveries today`} reward={DAILY_BONUS} done={today.deliveries} target={DAILY_TARGET} unit="today" />
              <ActiveIncentive title={`${WEEKLY_TARGET} deliveries this week`} reward={WEEKLY_BONUS} done={thisWeek.deliveries} target={WEEKLY_TARGET} unit="by Sunday" />
              {earned.length > 0 ? (
                <View>
                  <Text variant="titleMd" accessibilityRole="header" style={{ marginBottom: spacing.xs }}>
                    Earned recently
                  </Text>
                  {earned.map((d) => (
                    <Row key={d.date} gap="md" style={{ minHeight: 56, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft }}>
                      <Icon name="CheckCircle" size={24} weight="fill" />
                      <View style={{ flex: 1 }}>
                        <Text variant="bodyMd">Daily incentive, {weekdayLong(d.date)}</Text>
                        <Text variant="bodySm" color="body">
                          {d.deliveries} deliveries
                        </Text>
                      </View>
                      <Badge label={`${formatPrice(d.incentives)} earned`} tone="deal" />
                    </Row>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        )}
      </LoadGate>
    </TabScreen>
  );
}
