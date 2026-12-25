import { DEFAULT_SETTINGS, MIN_POINTS_CONVERSION, formatDate, formatPrice, useWalletStore, type PointsTxn } from '@freshlyhub/core';
import { Button, ConfirmSheet, EmptyState, Icon, InlineNotice, Input, ProgressBar, Row, Screen, Text, haptic, layout, radius, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SignInPrompt, useUser } from '@/components/account/common';

const RUPEES_PER_POINT_EARNED = Math.round(1 / DEFAULT_SETTINGS.pointsPerRupee);
const RUPEES_PER_100 = DEFAULT_SETTINGS.rupeesPerHundredPoints;
const rupeesFor = (points: number) => (points / 100) * RUPEES_PER_100;

export default function PointsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useUser();
  const points = useWalletStore((s) => s.points);
  const history = useWalletStore((s) => s.pointsTxns);
  const convertPoints = useWalletStore((s) => s.convertPoints);
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);

  if (!user) return <SignInPrompt title="Points" icon="Coins" heading="Sign in to earn points" body={`You earn 1 point for every ${formatPrice(RUPEES_PER_POINT_EARNED)} you spend, and points turn into wallet money.`} />;

  const entered = Number(text) || 0;
  const convertible = Math.floor(points / 100) * 100;
  const canConvert = convertible >= MIN_POINTS_CONVERSION;
  // Same rules the store applies. The store stays the source of the messages.
  const valid = entered >= MIN_POINTS_CONVERSION && entered % 100 === 0 && entered <= points;
  const sorted = [...history].sort((a, b) => b.at.localeCompare(a.at));

  const convert = () => {
    const problem = convertPoints(entered);
    if (problem) {
      haptic('error');
      return setError(problem);
    }
    haptic('success');
    setText('');
    setError(undefined);
    toast(`${formatPrice(rupeesFor(entered))} added to your wallet.`, { tone: 'success', action: { label: 'View wallet', onPress: () => router.push('/wallet') } });
  };

  const review = () => {
    // An invalid entry never reaches the confirmation: the store rejects it and says why.
    if (!valid) return convert();
    setError(undefined);
    setConfirming(true);
  };

  return (
    <Screen title="Points">
      <View style={{ marginHorizontal: layout.gutter, marginTop: spacing.sm, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md }}>
        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" color="muted">
            Your points
          </Text>
          <Row gap="sm" align="baseline" accessibilityLabel={`${points} points`}>
            <Text variant="etaDisplay">{points}</Text>
            <Text variant="titleMd" color="muted">
              points
            </Text>
          </Row>
        </View>
        {canConvert ? (
          <Text variant="bodySm" color="body">
            {convertible} of them can become {formatPrice(rupeesFor(convertible))} of wallet money now.
          </Text>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <ProgressBar value={points / MIN_POINTS_CONVERSION} />
            <Text variant="bodySm" color="body">
              {MIN_POINTS_CONVERSION - points} more to reach {MIN_POINTS_CONVERSION}, the smallest amount you can convert.
            </Text>
          </View>
        )}
        <Row gap="lg" style={{ borderTopWidth: 1, borderTopColor: colors.hairline, paddingTop: spacing.md }}>
          <Fact label="You earn" value={`1 point per ${formatPrice(RUPEES_PER_POINT_EARNED)}`} />
          <Fact label="Worth" value={`100 points = ${formatPrice(RUPEES_PER_100)}`} />
        </Row>
      </View>

      <View style={{ paddingHorizontal: layout.gutter, marginTop: spacing.xl, gap: spacing.md }}>
        <Text variant="displayMd" accessibilityRole="header">
          Convert to wallet money
        </Text>
        <Input
          label="Points to convert"
          value={text}
          onChangeText={(v) => {
            setText(v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6));
            if (error) setError(undefined);
          }}
          keyboardType="number-pad"
          error={error}
          hint={`In multiples of 100, at least ${MIN_POINTS_CONVERSION}.`}
          returnKeyType="done"
          onSubmitEditing={review}
          trailing={canConvert ? <Button title="Use max" variant="ghost" size="sm" onPress={() => { setText(String(convertible)); setError(undefined); }} /> : undefined}
        />
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: valid ? colors.primaryTint : colors.surfaceSoft, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.md }}>
          <Text variant="bodySm" color="body">
            You will get
          </Text>
          <Text variant="titleMd" color={valid ? 'primary' : 'muted'} style={{ fontVariant: ['tabular-nums'] }}>
            {formatPrice(rupeesFor(Math.floor(entered / 100) * 100))}
          </Text>
        </View>
        <Button title="Convert points" onPress={review} disabled={!text} />
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <Text variant="displayMd" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.xs }}>
          History
        </Text>
        {sorted.length === 0 ? (
          <EmptyState icon="Coins" title="No points yet" body="Points from your first order will be listed here." actionLabel="Start shopping" onAction={() => router.push('/(tabs)')} fill={false} />
        ) : (
          sorted.map((txn, i) => <PointsRow key={txn.id} txn={txn} divider={i < sorted.length - 1} />)
        )}
      </View>

      <View style={{ paddingHorizontal: layout.gutter, marginTop: spacing.xl, gap: spacing.md }}>
        <Text variant="displayMd" accessibilityRole="header">
          How to earn points
        </Text>
        <Earn icon="ShoppingBag" title="Shop" body={`1 point for every ${formatPrice(RUPEES_PER_POINT_EARNED)} of items in an order. A ${formatPrice(500)} order earns ${Math.round(500 * DEFAULT_SETTINGS.pointsPerRupee)} points.`} />
        <Earn icon="Star" title="Rate a delivered order" body="10 points the first time you rate each order." />
        <InlineNotice tone="info" text="Points are added when you place an order. They have no cash value until you convert them to wallet money." />
      </View>

      <ConfirmSheet
        visible={confirming}
        onClose={() => setConfirming(false)}
        title={`Convert ${entered} points?`}
        body={`${formatPrice(rupeesFor(entered))} will be added to your wallet and ${entered} points will leave your balance, leaving ${Math.max(0, points - entered)}. Wallet money cannot be turned back into points.`}
        confirmLabel={`Convert to ${formatPrice(rupeesFor(entered))}`}
        onConfirm={convert}
      />
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text variant="captionSm" color="muted">
        {label}
      </Text>
      <Text variant="titleSm" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}

function PointsRow({ txn, divider }: { txn: PointsTxn; divider: boolean }) {
  const { colors } = useTheme();
  const earned = txn.type === 'earned';
  return (
    <View>
      <Row
        gap="md"
        accessible
        accessibilityLabel={`${txn.title}, ${formatDate(txn.at)}. ${txn.points} points ${earned ? 'earned' : 'converted'}`}
        style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, minHeight: 64 }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: earned ? colors.primaryTint : colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={earned ? 'Plus' : 'ArrowsLeftRight'} size={20} color={earned ? colors.primary : colors.ink} weight="bold" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyMd" numberOfLines={2}>
            {txn.title}
          </Text>
          <Text variant="captionSm" color="muted">
            {formatDate(txn.at)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text variant="titleMd" color={earned ? 'primary' : 'ink'} style={{ fontVariant: ['tabular-nums'] }}>
            {earned ? '+' : '\u2212'} {txn.points}
          </Text>
          <Text variant="captionSm" color="muted">
            {earned ? 'Earned' : 'Converted'}
          </Text>
        </View>
      </Row>
      {divider ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + 52 }} /> : null}
    </View>
  );
}

function Earn({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="md" align="flex-start">
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={colors.ink} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="titleSm">{title}</Text>
        <Text variant="bodySm" color="body">
          {body}
        </Text>
      </View>
    </Row>
  );
}
