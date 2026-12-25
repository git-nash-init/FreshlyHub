import { MIN_PAYOUT, formatDate, formatPrice, useRiderStore, type Payout } from '@freshlyhub/core';
import { Button, EmptyState, Row, Screen, Text, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { BigButton, Figure, LoadGate, Notice, Panel, TextLink, useLoad } from '@/components/ui';
import { BankSummary, PayoutStatusBadge, payoutStatusLabel } from '@/features/payouts/shared';
import { CASH_LIMIT } from '@/lib/constants';

function PayoutRow({ payout }: { payout: Payout }) {
  const { colors } = useTheme();
  const detail = payout.status === 'paid' && payout.paidAt ? `Paid on ${formatDate(payout.paidAt)}` : payout.status === 'failed' ? 'Not sent. The amount is back in your balance.' : 'Usually reaches your bank within 1 working day';
  return (
    <View
      accessible
      accessibilityLabel={`${formatPrice(payout.amount)}, ${payoutStatusLabel(payout.status)}. Requested on ${formatDate(payout.requestedAt)}. ${detail}`}
      style={{ minHeight: 72, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft, gap: spacing.xs }}
    >
      <Row justify="space-between" gap="md">
        <Text variant="priceLg">{formatPrice(payout.amount)}</Text>
        <PayoutStatusBadge status={payout.status} />
      </Row>
      <Text variant="bodySm" color="body" style={{ fontVariant: ['tabular-nums'] }}>
        Requested on {formatDate(payout.requestedAt)}. {detail}
        {payout.reference ? `. Reference ${payout.reference}` : ''}
      </Text>
    </View>
  );
}

export default function PayoutsScreen() {
  const router = useRouter();
  const load = useLoad();
  const payoutBalance = useRiderStore((s) => s.payoutBalance);
  const cashInHand = useRiderStore((s) => s.cashInHand);
  const payouts = useRiderStore((s) => s.payouts);
  const bank = useRiderStore((s) => s.bank);
  const overLimit = cashInHand > CASH_LIMIT;

  return (
    <Screen title="Payouts" padded footer={<BigButton title="Withdraw" icon="ArrowUpRight" onPress={() => router.push('/payouts/withdraw')} />}>
      <LoadGate load={load} rows={5}>
        <View style={{ gap: spacing.base, paddingTop: spacing.sm }}>
          <Figure label="Available to withdraw" value={formatPrice(payoutBalance)} size="xl" sub={`Earnings are also paid out every week. Withdraw any time from ${formatPrice(MIN_PAYOUT)}.`} />

          {overLimit ? <Notice tone="warning" text={`You are holding more than ${formatPrice(CASH_LIMIT)} in cash. Deposit it before you withdraw.`} actionLabel="Deposit" onAction={() => router.push('/payouts/deposit')} /> : null}

          {bank ? (
            <View>
              <BankSummary bank={bank} />
              <TextLink title="Change bank account" align="left" onPress={() => router.push('/account/bank')} />
            </View>
          ) : (
            <Notice tone="warning" text="Add your bank details to receive payouts." actionLabel="Add" onAction={() => router.push('/account/bank')} />
          )}

          <Panel>
            <Row gap="md" align="flex-end">
              <View style={{ flex: 1 }}>
                <Figure label="Cash in hand" value={formatPrice(cashInHand)} sub={`Limit ${formatPrice(CASH_LIMIT)}`} />
              </View>
              {cashInHand > 0 ? <Button title="Deposit" icon="HandCoins" variant="dark" block={false} onPress={() => router.push('/payouts/deposit')} /> : null}
            </Row>
          </Panel>

          <View>
            <Text variant="displayMd" accessibilityRole="header" style={{ marginTop: spacing.sm }}>
              Payout history
            </Text>
            {payouts.length === 0 ? (
              <EmptyState icon="Bank" title="No payouts yet" body="Your weekly payouts and withdrawals show here with their status." fill={false} />
            ) : (
              payouts.map((p) => <PayoutRow key={p.id} payout={p} />)
            )}
          </View>
        </View>
      </LoadGate>
    </Screen>
  );
}
