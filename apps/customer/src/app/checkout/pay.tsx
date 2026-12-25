import { PAYMENT_LABELS, formatPrice, useCartStore } from '@freshlyhub/core';
import { Avatar, Badge, Button, Card, EmptyState, InlineNotice, Input, Radio, Row, Screen, Tap, Text, haptic, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { isPaymentMethod, needsPaymentStep, useCheckoutBill, type CheckoutParams } from '@/components/buy/checkout';
import {
  BANKS, DEMO_CARD_NUMBER, UPI_APPS, cardBrand, formatCardNumber, formatExpiry, validateCardName, validateCardNumber, validateCvv,
  validateExpiry, validateUpiId,
} from '@/components/buy/payment';
import { FieldError, OptionRow, fieldRef, type FieldHandle } from '@/components/buy/parts';

/** Payment details for UPI, card or net banking. This build takes no real payment: it only checks the form. */
export default function PayScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<CheckoutParams>();
  const method = isPaymentMethod(params.method) ? params.method : undefined;
  const hasItems = useCartStore((s) => s.lines.length > 0);
  const bill = useCheckoutBill(method);
  const [busy, setBusy] = useState(false);

  // Back from a failed payment: let the customer submit again.
  useFocusEffect(useCallback(() => setBusy(false), []));

  const backToCheckout = () => (router.canGoBack() ? router.back() : router.replace('/checkout'));

  if (!hasItems && !busy) {
    return (
      <Screen title="Payment">
        <EmptyState icon="Basket" title="Your cart is empty" body="There is nothing to pay for yet." actionLabel="Start shopping" onAction={() => (router.canDismiss() ? router.dismissAll() : router.replace('/(tabs)'))} />
      </Screen>
    );
  }
  if (!method || !needsPaymentStep(method)) {
    return (
      <Screen title="Payment">
        <EmptyState icon="CreditCard" title="Choose how to pay" body="Go back to checkout and pick a payment method." actionLabel="Back to checkout" onAction={backToCheckout} />
      </Screen>
    );
  }

  const pay = () => {
    if (busy) return;
    setBusy(true);
    router.push({ pathname: '/checkout/processing', params: { method, slotType: params.slotType, slotLabel: params.slotLabel, slotStartsAt: params.slotStartsAt } });
  };
  const shell = { amount: bill.total, busy };
  if (method === 'upi') return <UpiForm {...shell} onPay={pay} />;
  if (method === 'card') return <CardForm {...shell} onPay={pay} />;
  return <NetBankingForm {...shell} onPay={pay} />;
}

interface FormProps {
  amount: number;
  busy: boolean;
  onPay: () => void;
}

/** Shared frame: what is being paid, the demo disclaimer, the form, and the pay button. */
function PayShell({ title, amount, busy, onSubmit, children }: { title: string; amount: number; busy: boolean; onSubmit: () => void; children: ReactNode }) {
  return (
    <Screen title={title} padded footer={<Button title={`Pay ${formatPrice(amount)}`} icon="LockKey" onPress={onSubmit} loading={busy} />}>
      <View style={{ gap: spacing.lg, paddingTop: spacing.sm }}>
        <Card>
          <Row justify="space-between" accessible accessibilityLabel={`Amount to pay, ${formatPrice(amount)}`}>
            <Text variant="bodyMd" color="body">
              Amount to pay
            </Text>
            <Text variant="priceLg">{formatPrice(amount)}</Text>
          </Row>
        </Card>
        <InlineNotice tone="info" text="Demo payment. No money moves and nothing you type is stored or sent." />
        {children}
      </View>
    </Screen>
  );
}

function UpiForm({ amount, busy, onPay }: FormProps) {
  const { colors } = useTheme();
  const [app, setApp] = useState<string>();
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState<string>();

  const submit = () => {
    if (app) return onPay();
    const problem = validateUpiId(upiId);
    if (problem) {
      haptic('error');
      return setError(problem);
    }
    onPay();
  };

  return (
    <PayShell title={`Pay by ${PAYMENT_LABELS.upi}`} amount={amount} busy={busy} onSubmit={submit}>
      <View style={{ gap: spacing.md }}>
        <Text variant="titleMd" accessibilityRole="header">
          Pay with a UPI app
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }} accessibilityRole="radiogroup">
          {UPI_APPS.map((name) => {
            const selected = app === name;
            return (
              <Tap
                key={name}
                feedback="scale"
                haptics="select"
                hitSlop={0}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                label={name}
                onPress={() => {
                  setApp(selected ? undefined : name);
                  setError(undefined);
                }}
                style={{
                  flexBasis: '47%', flexGrow: 1, minHeight: 64, borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.ink : colors.hairline,
                  paddingHorizontal: selected ? spacing.md - 1 : spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
                }}
              >
                <Avatar name={name} size={32} />
                <Text variant="titleSm" style={{ flex: 1 }} numberOfLines={1}>
                  {name}
                </Text>
                <Radio selected={selected} />
              </Tap>
            );
          })}
        </View>
        {app ? (
          <Text variant="captionSm" color="muted">
            On a live build this would open {app} to approve the payment.
          </Text>
        ) : null}
      </View>

      <Row gap="md">
        <View style={{ flex: 1, height: 1, backgroundColor: colors.hairline }} />
        <Text variant="captionSm" color="muted">
          or
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.hairline }} />
      </Row>

      <View style={{ gap: spacing.md }}>
        <Text variant="titleMd" accessibilityRole="header">
          Pay with a UPI ID
        </Text>
        <Input
          label="UPI ID"
          value={upiId}
          onChangeText={(v) => {
            setUpiId(v.replace(/\s/g, ''));
            setApp(undefined);
            if (error) setError(undefined);
          }}
          onBlur={() => {
            if (upiId && !app) setError(validateUpiId(upiId));
          }}
          error={error}
          hint="It looks like name@bank."
          placeholder="name@bank"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
      </View>
    </PayShell>
  );
}

type CardField = 'number' | 'expiry' | 'cvv' | 'name';

function CardForm({ amount, busy, onPay }: FormProps) {
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Partial<Record<CardField, string>>>({});
  const expiryRef = useRef<FieldHandle | null>(null);
  const cvvRef = useRef<FieldHandle | null>(null);
  const nameRef = useRef<FieldHandle | null>(null);

  const check = (): Partial<Record<CardField, string>> => ({
    number: validateCardNumber(number),
    expiry: validateExpiry(expiry),
    cvv: validateCvv(cvv, number),
    name: validateCardName(name),
  });
  const blur = (field: CardField) => setErrors((e) => ({ ...e, [field]: check()[field] }));
  const clear = (field: CardField) => {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const submit = () => {
    const found = check();
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      haptic('error');
      return;
    }
    onPay();
  };

  const brand = cardBrand(number);
  const cvvLength = brand === 'Amex' ? 4 : 3;

  return (
    <PayShell title="Pay by card" amount={amount} busy={busy} onSubmit={submit}>
      <View style={{ gap: spacing.base }}>
        <Input
          label="Card number"
          icon="CreditCard"
          value={number}
          onChangeText={(v) => {
            setNumber(formatCardNumber(v));
            clear('number');
          }}
          onBlur={() => blur('number')}
          error={errors.number}
          hint={`Demo: ${DEMO_CARD_NUMBER} passes the check.`}
          trailing={brand ? <Badge label={brand} /> : undefined}
          keyboardType="number-pad"
          autoComplete="cc-number"
          textContentType="creditCardNumber"
          maxLength={23}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => expiryRef.current?.focus()}
        />
        <Row gap="md" align="flex-start">
          <View style={{ flex: 1 }}>
            <Input
              {...fieldRef(expiryRef)}
              label="Expiry (MM/YY)"
              value={expiry}
              onChangeText={(v) => {
                setExpiry(formatExpiry(v));
                clear('expiry');
              }}
              onBlur={() => blur('expiry')}
              error={errors.expiry}
              keyboardType="number-pad"
              autoComplete="cc-exp"
              maxLength={5}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => cvvRef.current?.focus()}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              {...fieldRef(cvvRef)}
              label="CVV"
              value={cvv}
              onChangeText={(v) => {
                setCvv(v.replace(/\D/g, '').slice(0, cvvLength));
                clear('cvv');
              }}
              onBlur={() => blur('cvv')}
              error={errors.cvv}
              keyboardType="number-pad"
              autoComplete="cc-csc"
              secureTextEntry
              maxLength={cvvLength}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => nameRef.current?.focus()}
            />
          </View>
        </Row>
        <Input
          {...fieldRef(nameRef)}
          label="Name on card"
          value={name}
          onChangeText={(v) => {
            setName(v);
            clear('name');
          }}
          onBlur={() => blur('name')}
          error={errors.name}
          autoCapitalize="characters"
          autoComplete="cc-name"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={submit}
        />
      </View>
    </PayShell>
  );
}

function NetBankingForm({ amount, busy, onPay }: FormProps) {
  const [bank, setBank] = useState<string>();
  const [error, setError] = useState<string>();

  const submit = () => {
    if (!bank) {
      haptic('error');
      return setError('Choose your bank to continue.');
    }
    onPay();
  };

  return (
    <PayShell title={PAYMENT_LABELS.netbanking} amount={amount} busy={busy} onSubmit={submit}>
      <View style={{ gap: spacing.md }}>
        <Text variant="titleMd" accessibilityRole="header">
          Choose your bank
        </Text>
        <Card padding={spacing.md}>
          <View accessibilityRole="radiogroup">
            {BANKS.map((name, i) => (
              <OptionRow
                key={name}
                selected={bank === name}
                title={name}
                divider={i > 0}
                onPress={() => {
                  setBank(name);
                  setError(undefined);
                }}
              />
            ))}
          </View>
        </Card>
        {error ? <FieldError text={error} /> : null}
        {bank ? (
          <Text variant="captionSm" color="muted">
            On a live build this would take you to {bank} to sign in and approve the payment.
          </Text>
        ) : null}
      </View>
    </PayShell>
  );
}
