import { formatPrice, useRiderStore } from '@freshlyhub/core';
import { ConfirmSheet, EmptyState, Icon, Input, KeyValue, Row, Screen, Text, haptic, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, ChoiceCard, Figure, Notice, Panel, TextLink } from '@/components/ui';
import { amountFromInput, depositProblem } from '@/features/payouts/shared';
import { CASH_LIMIT, COMPANY_UPI, HUB_NAME } from '@/lib/constants';

type Method = 'hub' | 'upi';
type Phase = 'form' | 'sending' | 'done';

export default function DepositCashScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const cashInHand = useRiderStore((s) => s.cashInHand);
  const depositCash = useRiderStore((s) => s.depositCash);
  const [method, setMethod] = useState<Method>('hub');
  const [text, setText] = useState(String(cashInHand || ''));
  const [error, setError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const [phase, setPhase] = useState<Phase>('form');
  const [deposited, setDeposited] = useState(0);

  const amount = amountFromInput(text);

  if (phase === 'done') {
    return (
      <Screen bare padded footer={<BigButton title="Done" onPress={() => router.back()} />}>
        <View style={{ flex: 1, justifyContent: 'center', gap: spacing.sm }} accessibilityLiveRegion="polite">
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Icon name="Check" size={36} color={colors.onPrimary} weight="bold" />
          </View>
          <Text variant="displayXl" accessibilityRole="header">
            {formatPrice(deposited)} deposited
          </Text>
          <Text variant="bodyMd" color="body">
            {method === 'hub' ? 'Keep the receipt from the hub counter until this shows in your account.' : 'Keep the UPI reference from your payment app in case support asks for it.'}
          </Text>
          <Panel style={{ marginTop: spacing.base }}>
            <KeyValue label="Deposited" value={formatPrice(deposited)} bold />
            <KeyValue label="How" value={method === 'hub' ? 'Cash at the hub counter' : 'UPI to FreshlyHub'} />
            <KeyValue label="Cash still in hand" value={formatPrice(cashInHand)} />
          </Panel>
          <Notice tone="info" text="Demo build: no money moves. Confirming only updates the cash shown in this app." />
        </View>
      </Screen>
    );
  }

  if (cashInHand <= 0) {
    return (
      <Screen title="Deposit cash">
        <EmptyState icon="HandCoins" title="You have no cash to deposit" body="Cash you collect on cash-on-delivery orders shows here. Deposit it at the hub or by UPI." actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const review = () => {
    const problem = depositProblem(amount, cashInHand);
    setError(problem);
    if (problem) return haptic('error');
    setConfirm(true);
  };

  const send = () => {
    setPhase('sending');
    setTimeout(() => {
      const problem = depositCash(amount);
      if (problem) {
        haptic('error');
        setError(problem);
        setPhase('form');
        return;
      }
      haptic('success');
      setDeposited(amount);
      setPhase('done');
    }, 1100);
  };

  const copyUpi = async () => {
    try {
      await Clipboard.setStringAsync(COMPANY_UPI);
      toast('UPI ID copied.', { tone: 'success' });
    } catch {
      toast('Could not copy. Type the UPI ID into your payment app.', { tone: 'error' });
    }
  };

  const sending = phase === 'sending';

  return (
    <Screen title="Deposit cash" padded footer={<BigButton title={sending ? 'Recording your deposit' : 'Confirm deposit'} onPress={review} loading={sending} />}>
      <View style={{ gap: spacing.base, paddingTop: spacing.sm }}>
        <Figure label="Cash in hand" value={formatPrice(cashInHand)} size="xl" sub={cashInHand > CASH_LIMIT ? `Over the ${formatPrice(CASH_LIMIT)} limit. Withdrawals are paused until you deposit.` : `Limit ${formatPrice(CASH_LIMIT)}`} />

        <View style={{ gap: spacing.sm }}>
          <Text variant="displaySm" accessibilityRole="header">
            How are you depositing?
          </Text>
          <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
            <ChoiceCard title="Cash at the hub" detail={`${HUB_NAME}. Open 7 am to 11 pm.`} icon="Storefront" selected={method === 'hub'} onPress={() => setMethod('hub')} />
            <ChoiceCard title="UPI to FreshlyHub" detail="Pay from any UPI app, then confirm here." icon="QrCode" selected={method === 'upi'} onPress={() => setMethod('upi')} />
          </View>
        </View>

        <Panel style={{ gap: spacing.sm }}>
          <Text variant="titleMd" accessibilityRole="header">
            {method === 'hub' ? 'At the hub' : 'By UPI'}
          </Text>
          {(method === 'hub'
            ? ['Hand the cash to the cashier at the counter.', 'Tell them your registered mobile number.', 'Take the printed receipt, then confirm the amount below.']
            : [`Open your UPI app and pay ${COMPANY_UPI}.`, 'Add your registered mobile number in the note.', 'When the payment succeeds, confirm the amount below.']
          ).map((line, i) => (
            <Row key={line} gap="md" align="flex-start">
              <Text variant="titleMd" style={{ width: 20, fontVariant: ['tabular-nums'] }}>
                {i + 1}.
              </Text>
              <Text variant="bodyMd" style={{ flex: 1 }}>
                {line}
              </Text>
            </Row>
          ))}
          {method === 'upi' ? <TextLink title={`Copy ${COMPANY_UPI}`} icon="Copy" align="left" onPress={copyUpi} /> : null}
        </Panel>

        <View>
          <Input
            label="Amount deposited"
            prefix={'\u20b9'}
            value={text}
            onChangeText={(t) => {
              setText(t.replace(/\D/g, '').slice(0, 6));
              if (error) setError(undefined);
            }}
            keyboardType="number-pad"
            editable={!sending}
            error={error}
            returnKeyType="done"
          />
          {amount !== cashInHand ? (
            <TextLink
              title={`Deposit all ${formatPrice(cashInHand)}`}
              align="left"
              onPress={() => {
                setText(String(cashInHand));
                setError(undefined);
              }}
            />
          ) : null}
        </View>
      </View>

      <ConfirmSheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title={`Confirm deposit of ${Number.isFinite(amount) ? formatPrice(amount) : ''}?`}
        body={method === 'hub' ? 'Confirm only after the cashier has counted the cash and given you a receipt. This cannot be changed afterwards.' : 'Confirm only after the UPI payment has succeeded. This cannot be changed afterwards.'}
        confirmLabel="Confirm deposit"
        cancelLabel="Not yet"
        onConfirm={send}
      />
    </Screen>
  );
}
