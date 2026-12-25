import { MIN_PAYOUT, formatPrice, useRiderStore } from '@freshlyhub/core';
import { ConfirmSheet, EmptyState, Icon, Input, KeyValue, Screen, Text, haptic, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, Figure, Notice, Panel, TextLink } from '@/components/ui';
import { BankSummary, amountFromInput, payoutProblem } from '@/features/payouts/shared';
import { maskAccount } from '@/lib/validate';

type Phase = 'form' | 'sending' | 'done';

export default function WithdrawScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const payoutBalance = useRiderStore((s) => s.payoutBalance);
  const cashInHand = useRiderStore((s) => s.cashInHand);
  const bank = useRiderStore((s) => s.bank);
  const requestPayout = useRiderStore((s) => s.requestPayout);
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const [phase, setPhase] = useState<Phase>('form');
  const [sent, setSent] = useState(0);

  const amount = amountFromInput(text);

  if (!bank) {
    return (
      <Screen title="Withdraw">
        <EmptyState icon="Bank" title="Add your bank details first" body="We need an account in your name before we can send a payout." actionLabel="Add bank details" onAction={() => router.replace('/account/bank')} />
      </Screen>
    );
  }

  if (phase === 'done') {
    return (
      <Screen bare padded footer={<BigButton title="Done" onPress={() => router.back()} />}>
        <View style={{ flex: 1, justifyContent: 'center', gap: spacing.sm }} accessibilityLiveRegion="polite">
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Icon name="Check" size={36} color={colors.onPrimary} weight="bold" />
          </View>
          <Text variant="displayXl" accessibilityRole="header">
            {formatPrice(sent)} is on its way
          </Text>
          <Text variant="bodyMd" color="body">
            It usually reaches your bank within 1 working day. You can follow it under Payout history.
          </Text>
          <Panel style={{ marginTop: spacing.base }}>
            <KeyValue label="Amount" value={formatPrice(sent)} bold />
            <KeyValue label="To" value={`${bank.holderName}, ${maskAccount(bank.accountNumber).toLowerCase()}`} />
            <KeyValue label="Status" value="Processing" />
            <KeyValue label="Left in your balance" value={formatPrice(payoutBalance)} />
          </Panel>
          <Notice tone="info" text="Demo build: no money moves. The request is recorded in this app only." />
        </View>
      </Screen>
    );
  }

  const review = () => {
    const problem = payoutProblem(amount, { hasBank: true, payoutBalance, cashInHand });
    setError(problem);
    if (problem) return haptic('error');
    setConfirm(true);
  };

  const send = () => {
    setPhase('sending');
    // Stands in for the request to the bank.
    setTimeout(() => {
      const problem = requestPayout(amount);
      if (problem) {
        haptic('error');
        setError(problem);
        setPhase('form');
        return;
      }
      haptic('success');
      setSent(amount);
      setPhase('done');
    }, 1300);
  };

  const sending = phase === 'sending';

  return (
    <Screen title="Withdraw" padded footer={<BigButton title={sending ? 'Sending your request' : 'Continue'} onPress={review} loading={sending} />}>
      <View style={{ gap: spacing.base, paddingTop: spacing.sm }}>
        <Figure label="Available to withdraw" value={formatPrice(payoutBalance)} size="lg" />
        <View>
          <Input
            label="Amount to withdraw"
            prefix={'\u20b9'}
            value={text}
            onChangeText={(t) => {
              setText(t.replace(/\D/g, '').slice(0, 6));
              if (error) setError(undefined);
            }}
            keyboardType="number-pad"
            editable={!sending}
            error={error}
            hint={`Minimum ${formatPrice(MIN_PAYOUT)}. Whole rupees only.`}
            returnKeyType="done"
            onSubmitEditing={review}
          />
          {payoutBalance >= MIN_PAYOUT ? (
            <TextLink
              title={`Withdraw all ${formatPrice(payoutBalance)}`}
              align="left"
              onPress={() => {
                setText(String(Math.floor(payoutBalance)));
                setError(undefined);
              }}
            />
          ) : (
            <View style={{ marginTop: spacing.md }}>
              <Notice tone="info" text={`You need at least ${formatPrice(MIN_PAYOUT)} to withdraw. You have ${formatPrice(payoutBalance)}. The rest is paid with your weekly payout.`} />
            </View>
          )}
        </View>
        <BankSummary bank={bank} />
        {sending ? (
          <Text variant="bodyMd" color="body" accessibilityLiveRegion="polite">
            Sending your request. Keep this screen open.
          </Text>
        ) : null}
      </View>

      <ConfirmSheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title={`Withdraw ${Number.isFinite(amount) ? formatPrice(amount) : ''}?`}
        body={`It goes to ${bank.holderName}, ${maskAccount(bank.accountNumber).toLowerCase()}, and usually arrives within 1 working day. A request cannot be cancelled once it is sent.`}
        confirmLabel={`Withdraw ${Number.isFinite(amount) ? formatPrice(amount) : ''}`}
        cancelLabel="Change amount"
        onConfirm={send}
      />
    </Screen>
  );
}
