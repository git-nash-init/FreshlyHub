import { PAYMENT_LABELS, formatPrice, useWalletStore, type PaymentMethod } from '@freshlyhub/core';
import { Button, Chip, Icon, InlineNotice, Input, Radio, Row, Screen, Tap, Text, goBack, haptic, spacing, useTheme, type IconName } from '@freshlyhub/ui-native';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SignInPrompt, useUser } from '@/components/account/common';

const MIN_AMOUNT = 50;
const MAX_AMOUNT = 10000;
const QUICK_AMOUNTS = [100, 200, 500, 1000];

type Method = Extract<PaymentMethod, 'upi' | 'card' | 'netbanking'>;
const METHODS: { key: Method; icon: IconName; hint: string }[] = [
  { key: 'upi', icon: 'QrCode', hint: 'Any UPI app' },
  { key: 'card', icon: 'CreditCard', hint: 'Visa, Mastercard or RuPay' },
  { key: 'netbanking', icon: 'Bank', hint: 'All major banks' },
];

function validateAmount(text: string): string | undefined {
  if (!text) return 'Enter an amount to add.';
  const amount = Number(text);
  if (!Number.isFinite(amount) || amount <= 0) return 'Enter the amount in whole rupees, for example 500.';
  if (amount < MIN_AMOUNT) return `The minimum you can add is ${formatPrice(MIN_AMOUNT)}.`;
  if (amount > MAX_AMOUNT) return `You can add up to ${formatPrice(MAX_AMOUNT)} at a time. Enter a smaller amount.`;
  return undefined;
}

export default function AddMoneyScreen() {
  const { colors } = useTheme();
  const user = useUser();
  const params = useLocalSearchParams<{ amount?: string }>();
  const balance = useWalletStore((s) => s.balance);
  const addMoney = useWalletStore((s) => s.addMoney);
  const [text, setText] = useState(() => (params.amount && /^\d+$/.test(params.amount) ? params.amount : ''));
  const [method, setMethod] = useState<Method>('upi');
  const [error, setError] = useState<string>();
  const [stage, setStage] = useState<'form' | 'processing' | 'success'>('form');
  const [added, setAdded] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  if (!user) return <SignInPrompt title="Add money" icon="Wallet" heading="Sign in to add money" body="Your wallet is kept with your account, so you need to sign in first." />;

  const amount = Number(text) || 0;
  const backToWallet = () => goBack('/wallet');

  const pay = () => {
    if (stage !== 'form') return;
    const problem = validateAmount(text);
    if (problem) {
      haptic('error');
      return setError(problem);
    }
    setStage('processing');
    // Stands in for the payment gateway round trip.
    timer.current = setTimeout(() => {
      addMoney(amount, PAYMENT_LABELS[method]);
      setAdded(amount);
      haptic('success');
      setStage('success');
    }, 1600);
  };

  if (stage === 'success') {
    return (
      <Screen title="Add money" close onBack={backToWallet} padded footer={<Button title="Back to wallet" onPress={backToWallet} />}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingVertical: spacing.xxl }} accessibilityLiveRegion="polite">
          <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Icon name="CheckCircle" size={48} color={colors.primary} weight="fill" />
          </View>
          <Text variant="displayLg" align="center" accessibilityRole="header">
            {formatPrice(added)} added to your wallet
          </Text>
          <Text variant="bodyMd" color="muted" align="center">
            Paid by {PAYMENT_LABELS[method]}. Your balance is now {formatPrice(balance)}.
          </Text>
          <Text variant="captionSm" color="muted" align="center" style={{ marginTop: spacing.sm }}>
            Demo payment. No money moved.
          </Text>
        </View>
      </Screen>
    );
  }

  if (stage === 'processing') {
    return (
      <Screen bare padded>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md }} accessibilityLiveRegion="polite">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text variant="displaySm" align="center" accessibilityRole="header">
            Adding {formatPrice(amount)} to your wallet
          </Text>
          <Text variant="bodySm" color="muted" align="center" style={{ maxWidth: 280 }}>
            Confirming the payment by {PAYMENT_LABELS[method]}. Keep this screen open.
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Add money"
      subtitle={`Balance ${formatPrice(balance)}`}
      padded
      footer={
        <View style={{ gap: spacing.sm }}>
          <Text variant="captionSm" color="muted" align="center">
            Demo payment. No money moves.
          </Text>
          <Button title={amount > 0 ? `Add ${formatPrice(amount)}` : 'Add money'} onPress={pay} />
        </View>
      }
    >
      <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
        <Input
          label="Amount"
          prefix={'\u20b9'}
          value={text}
          onChangeText={(v) => {
            setText(v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6));
            if (error) setError(undefined);
          }}
          keyboardType="number-pad"
          error={error}
          hint={`Between ${formatPrice(MIN_AMOUNT)} and ${formatPrice(MAX_AMOUNT)}.`}
          returnKeyType="done"
          onSubmitEditing={pay}
          maxLength={6}
        />
        <Row gap="sm" wrap accessibilityLabel="Quick amounts">
          {QUICK_AMOUNTS.map((value) => (
            <Chip
              key={value}
              label={formatPrice(value)}
              selected={amount === value}
              onPress={() => {
                setText(String(value));
                setError(undefined);
              }}
            />
          ))}
        </Row>
      </View>

      <Text variant="titleMd" accessibilityRole="header" style={{ marginTop: spacing.xl, marginBottom: spacing.xs }}>
        Pay with
      </Text>
      <View accessibilityRole="radiogroup">
        {METHODS.map((m, i) => {
          const selected = m.key === method;
          return (
            <Tap
              key={m.key}
              onPress={() => setMethod(m.key)}
              haptics="select"
              hitSlop={0}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              label={`${PAYMENT_LABELS[m.key]}, ${m.hint}`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.hairlineSoft }}
            >
              <Icon name={m.icon} size={24} color={colors.ink} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyMd">{PAYMENT_LABELS[m.key]}</Text>
                <Text variant="captionSm" color="muted">
                  {m.hint}
                </Text>
              </View>
              <Radio selected={selected} />
            </Tap>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <InlineNotice tone="info" text="This is a demo build. Nothing is charged and no bank or UPI app opens. The balance changes only on this phone." />
      </View>
    </Screen>
  );
}
