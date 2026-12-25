import { MIN_POINTS_CONVERSION, formatPhone, formatPrice, useAddressStore, useAuthStore, useOrderStore, useWalletStore } from '@freshlyhub/core';
import { Button, Checkbox, ConfirmSheet, Icon, InlineNotice, Input, Radio, Row, Screen, Tap, Text, haptic, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { SignInPrompt } from '@/components/account/common';

const REASONS = [
  'I do not order often enough',
  'You do not deliver to my area',
  'I had a problem with an order',
  'I am worried about my data',
  'I have another account',
  'Something else',
];
const OTHER = REASONS[REASONS.length - 1];

export default function DeleteAccountScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const balance = useWalletStore((s) => s.balance);
  const points = useWalletStore((s) => s.points);
  const orderCount = useOrderStore((s) => s.orders.length);
  const addressCount = useAddressStore((s) => s.addresses.length);
  const [reason, setReason] = useState<string>();
  const [detail, setDetail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<{ reason?: string; agreed?: string }>({});
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  if (!user) {
    // The account has just been deleted and the app is on its way to the sign-in screen.
    if (deleting) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
    return <SignInPrompt title="Delete account" icon="UserCircle" heading="You are not signed in" body="There is no account on this phone to delete. Sign in first if you want to delete yours." />;
  }

  const review = () => {
    const next = {
      reason: reason ? undefined : 'Choose a reason. It tells us what to fix.',
      agreed: agreed ? undefined : 'Tick the box to confirm you understand this is permanent.',
    };
    setErrors(next);
    if (next.reason || next.agreed) return haptic('error');
    setConfirming(true);
  };

  const erase = () => {
    if (deleting) return;
    setDeleting(true);
    // Stands in for the deletion request.
    timer.current = setTimeout(() => {
      deleteAccount();
      router.dismissAll();
      router.replace('/login');
      toast('Your account has been deleted.');
    }, 900);
  };

  const losses: { icon: IconName; title: string; body: string }[] = [
    {
      icon: 'Receipt',
      title: orderCount ? `Your order history (${orderCount} ${orderCount === 1 ? 'order' : 'orders'})` : 'Your order history',
      body: 'Past orders, invoices and the option to reorder them. Records are erased after 30 days, apart from what tax law requires us to keep.',
    },
    {
      icon: 'Wallet',
      title: `Your wallet balance of ${formatPrice(balance)}`,
      body: balance > 0 ? 'It leaves the app at once. We refund it to your bank account, which takes 5 to 7 working days.' : 'There is no money in your wallet to refund.',
    },
    {
      icon: 'Coins',
      title: `Your ${points} points`,
      body: points > 0 ? 'Points cannot be refunded or moved to another account.' : 'You have no points to lose.',
    },
    {
      icon: 'MapPin',
      title: addressCount ? `${addressCount} saved ${addressCount === 1 ? 'address' : 'addresses'}, your wishlist and messages` : 'Your wishlist and messages',
      body: 'Including open support tickets, which are closed without a reply.',
    },
  ];

  return (
    <Screen
      title="Delete account"
      padded
      footer={<Button title="Delete account" variant="danger" onPress={review} loading={deleting} />}
    >
      <View style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
        <Text variant="displayLg" accessibilityRole="header">
          This cannot be undone
        </Text>
        <Text variant="bodyMd" color="muted">
          Deleting the account for {formatPhone(user.phone)} removes it permanently. Here is what goes with it.
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.base }}>
        {losses.map((loss) => (
          <Row key={loss.icon} gap="md" align="flex-start">
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.errorTint, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={loss.icon} size={20} color={colors.error} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="titleMd" style={{ fontVariant: ['tabular-nums'] }}>
                {loss.title}
              </Text>
              <Text variant="bodySm" color="body">
                {loss.body}
              </Text>
            </View>
          </Row>
        ))}
      </View>

      {points >= MIN_POINTS_CONVERSION ? (
        <View style={{ marginTop: spacing.base }}>
          <InlineNotice tone="info" text="You have enough points to convert to wallet money first, so they are refunded with your balance." actionLabel="Convert" onAction={() => router.push('/points')} />
        </View>
      ) : null}

      <Text variant="titleMd" accessibilityRole="header" style={{ marginTop: spacing.xl, marginBottom: spacing.xs }}>
        Why are you leaving?
      </Text>
      <View accessibilityRole="radiogroup">
        {REASONS.map((r, i) => {
          const selected = r === reason;
          return (
            <Tap
              key={r}
              onPress={() => {
                setReason(r);
                if (errors.reason) setErrors((e) => ({ ...e, reason: undefined }));
              }}
              haptics="select"
              hitSlop={0}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.hairlineSoft }}
            >
              <Radio selected={selected} />
              <Text variant="bodyMd" style={{ flex: 1 }}>
                {r}
              </Text>
            </Tap>
          );
        })}
      </View>
      {errors.reason ? <FieldError text={errors.reason} /> : null}
      {reason === OTHER ? (
        <View style={{ marginTop: spacing.md }}>
          <Input label="Tell us more (optional)" value={detail} onChangeText={setDetail} multiline maxLength={300} autoCapitalize="sentences" />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.lg }}>
        <Checkbox
          checked={agreed}
          onChange={(v) => {
            setAgreed(v);
            if (errors.agreed) setErrors((e) => ({ ...e, agreed: undefined }));
          }}
          label="I understand that my account, order history, wallet and points will be permanently deleted."
        />
        {errors.agreed ? <FieldError text={errors.agreed} /> : null}
      </View>

      <ConfirmSheet
        visible={confirming}
        onClose={() => setConfirming(false)}
        title="Delete your account?"
        body={`This permanently deletes the account for ${formatPhone(user.phone)}: ${orderCount} ${orderCount === 1 ? 'order' : 'orders'}, ${formatPrice(balance)} of wallet money and ${points} points. You will be signed out and it cannot be brought back.`}
        confirmLabel="Delete account"
        danger
        onConfirm={erase}
      />
    </Screen>
  );
}

function FieldError({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="xs" style={{ marginTop: spacing.xs + 2 }}>
      <Icon name="WarningCircle" size={14} color={colors.error} weight="fill" />
      <Text variant="captionSm" color="error" accessibilityLiveRegion="polite" style={{ flex: 1 }}>
        {text}
      </Text>
    </Row>
  );
}
