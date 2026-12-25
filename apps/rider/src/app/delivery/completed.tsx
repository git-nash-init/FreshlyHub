import { formatPrice, useRiderStore } from '@freshlyhub/core';
import { Icon, KeyValue, Row, Screen, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { BigButton, BonusMeter, Notice, Panel } from '@/components/ui';
import { DAILY_BONUS, DAILY_TARGET } from '@/lib/constants';
import { dayTotal, todayEarnings } from '@/lib/earnings';
import { goHome } from '@/lib/nav';

/** Shown once a delivery is completed: what this order paid and where the day stands. */
export default function DeliveryCompletedScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const job = useRiderStore((s) => s.history.find((j) => j.id === id));
  const earnings = useRiderStore((s) => s.earnings);
  const today = todayEarnings(earnings);
  const footer = <BigButton title="Back to home" onPress={() => goHome(router)} />;

  if (!job) {
    return (
      <Screen bare padded footer={footer}>
        <View style={{ flex: 1, justifyContent: 'center', gap: spacing.sm }}>
          <Text variant="displayLg" accessibilityRole="header">
            We could not find that delivery
          </Text>
          <Text variant="bodyMd" color="body">
            It may already be in your order history. Check the Orders tab.
          </Text>
        </View>
      </Screen>
    );
  }

  const total = job.payout + job.tip;
  const count = Math.min(today.deliveries, DAILY_TARGET);
  const left = DAILY_TARGET - count;

  return (
    <Screen bare padded footer={footer}>
      <View style={{ paddingTop: spacing.xxl, gap: spacing.sm }} accessibilityLiveRegion="polite">
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
          <Icon name="Check" size={36} color={colors.onPrimary} weight="bold" />
        </View>
        <Text variant="displayXl" accessibilityRole="header">
          Delivered
        </Text>
        <Text variant="bodyMd" color="body">
          Order {job.orderNumber} to {job.customerName.split(' ')[0]} in {job.dropArea}.
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Text variant="caption" color="body">
          You earned
        </Text>
        <Text variant="etaDisplay" style={{ fontSize: 56, lineHeight: 60, letterSpacing: -1.2 }} accessibilityLabel={`You earned ${formatPrice(total)}`}>
          {formatPrice(total)}
        </Text>
      </View>

      <Panel style={{ marginTop: spacing.base }}>
        <KeyValue label="Base fare" value={formatPrice(job.payout)} hint={`${job.distanceKm} km`} />
        <KeyValue label="Tip from the customer" value={job.tip > 0 ? formatPrice(job.tip) : 'No tip'} />
        <View style={{ height: 1, backgroundColor: colors.hairline, marginVertical: spacing.sm }} />
        <KeyValue label="Total for this delivery" value={formatPrice(total)} bold />
      </Panel>

      {job.cashToCollect > 0 ? (
        <View style={{ marginTop: spacing.base }}>
          <Notice tone="info" icon="Money" text={`${formatPrice(job.cashToCollect)} in cash was added to your cash in hand. Deposit it at the hub or by UPI.`} />
        </View>
      ) : null}

      <Panel style={{ marginTop: spacing.base, gap: spacing.md }}>
        <Row gap="xl" align="flex-start">
          <View>
            <Text variant="caption" color="body">
              Earned today
            </Text>
            <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
              {formatPrice(dayTotal(today))}
            </Text>
          </View>
          <View>
            <Text variant="caption" color="body">
              Deliveries today
            </Text>
            <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
              {today.deliveries}
            </Text>
          </View>
        </Row>
      </Panel>

      <View style={{ marginTop: spacing.base, backgroundColor: colors.deal, borderRadius: radius.lg, padding: spacing.base, gap: spacing.sm }}>
        <Text variant="titleMd" color="dealInk">
          Daily incentive: {count} of {DAILY_TARGET} deliveries
        </Text>
        <BonusMeter value={count / DAILY_TARGET} label="Progress to the daily incentive" />
        <Text variant="bodySm" color="dealInk">
          {left > 0 ? `${left} more today to earn ${formatPrice(DAILY_BONUS)} extra.` : `Target reached. ${formatPrice(DAILY_BONUS)} extra goes into this week's payout.`}
        </Text>
      </View>
    </Screen>
  );
}
