import { DEFAULT_SETTINGS, formatPrice, formatTime, useWalletStore, type WalletTxn } from '@freshlyhub/core';
import { Button, EmptyState, Icon, Row, Screen, Tabs, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SignInPrompt, groupByDay, useUser } from '@/components/account/common';

type Filter = 'all' | 'in' | 'out';

const EMPTY_COPY: Record<Filter, { title: string; body: string }> = {
  all: { title: 'No wallet activity yet', body: 'Money you add, refunds and rewards will be listed here.' },
  in: { title: 'No money in yet', body: 'Money you add, refunds and referral rewards will be listed here.' },
  out: { title: 'No money out yet', body: 'Orders you pay for with your wallet will be listed here.' },
};

export default function WalletScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useUser();
  const balance = useWalletStore((s) => s.balance);
  const txns = useWalletStore((s) => s.txns);
  const points = useWalletStore((s) => s.points);
  const [filter, setFilter] = useState<Filter>('all');

  if (!user) return <SignInPrompt title="Wallet" icon="Wallet" heading="Sign in to use your wallet" body="Add money once and pay in one tap. Refunds reach your wallet within the hour." />;

  const sorted = [...txns].sort((a, b) => b.at.localeCompare(a.at));
  const visible = sorted.filter((t) => filter === 'all' || (filter === 'in' ? t.type === 'credit' : t.type === 'debit'));
  const groups = groupByDay(visible);
  const addMoney = () => router.push('/wallet/add');

  return (
    <Screen title="Wallet">
      <View style={{ marginHorizontal: layout.gutter, marginTop: spacing.sm, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.base }}>
        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" color="muted">
            Wallet balance
          </Text>
          <Text variant="etaDisplay" accessibilityLabel={`Wallet balance ${formatPrice(balance)}`}>
            {formatPrice(balance)}
          </Text>
        </View>
        <Button title="Add money" icon="Plus" onPress={addMoney} />
        {points > 0 ? (
          <Button title={`Convert points (${points} available)`} variant="ghost" size="sm" icon="Coins" onPress={() => router.push('/points')} style={{ alignSelf: 'center' }} />
        ) : null}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Text variant="displayMd" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.xs }}>
          Transactions
        </Text>
        <Tabs<Filter>
          items={[
            { key: 'all', label: 'All' },
            { key: 'in', label: 'Money in' },
            { key: 'out', label: 'Money out' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </View>

      {groups.length === 0 ? (
        <EmptyState
          icon="Receipt"
          title={EMPTY_COPY[filter].title}
          body={EMPTY_COPY[filter].body}
          actionLabel={filter === 'out' ? 'Start shopping' : 'Add money'}
          onAction={filter === 'out' ? () => router.push('/(tabs)') : addMoney}
          fill={false}
        />
      ) : (
        groups.map((group) => (
          <View key={group.label}>
            <Text variant="titleSm" color="muted" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, paddingBottom: spacing.xs }}>
              {group.label}
            </Text>
            {group.items.map((txn, i) => (
              <TxnRow key={txn.id} txn={txn} divider={i < group.items.length - 1} />
            ))}
          </View>
        ))
      )}

      <View style={{ marginHorizontal: layout.gutter, marginTop: spacing.xl, borderTopWidth: 1, borderTopColor: colors.hairlineSoft, paddingTop: spacing.lg, gap: spacing.md }}>
        <Text variant="titleMd" accessibilityRole="header">
          How the wallet works
        </Text>
        <Note icon="Lightning" text="Pay for an order in one tap, with no OTP or bank page." />
        <Note icon="ArrowDownLeft" text="Refunds for cancelled orders and reported items come here, usually within the hour." />
        <Note icon="Gift" text={`Referral rewards of ${formatPrice(DEFAULT_SETTINGS.referralReward)} and converted points are added as wallet money.`} />
        <Note icon="Clock" text="Wallet money does not expire. It can be spent on FreshlyHub orders only." />
      </View>
    </Screen>
  );
}

function TxnRow({ txn, divider }: { txn: WalletTxn; divider: boolean }) {
  const { colors } = useTheme();
  const credit = txn.type === 'credit';
  const amount = `${credit ? '+' : '\u2212'} ${formatPrice(txn.amount)}`;
  return (
    <View>
      <Row
        gap="md"
        accessible
        accessibilityLabel={`${txn.title}${txn.note ? `, ${txn.note}` : ''}, ${formatTime(txn.at)}. ${credit ? 'Money in' : 'Money out'}, ${formatPrice(txn.amount)}`}
        style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, minHeight: 64 }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: credit ? colors.primaryTint : colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={credit ? 'ArrowDownLeft' : 'ArrowUpRight'} size={20} color={credit ? colors.primary : colors.ink} weight="bold" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyMd" numberOfLines={2}>
            {txn.title}
          </Text>
          <Text variant="captionSm" color="muted">
            {txn.note ? `${txn.note}, ${formatTime(txn.at)}` : formatTime(txn.at)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text variant="titleMd" color={credit ? 'primary' : 'ink'} style={{ fontVariant: ['tabular-nums'] }}>
            {amount}
          </Text>
          <Text variant="captionSm" color="muted">
            {credit ? 'Money in' : 'Money out'}
          </Text>
        </View>
      </Row>
      {divider ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + 52 }} /> : null}
    </View>
  );
}

function Note({ icon, text }: { icon: 'Lightning' | 'ArrowDownLeft' | 'Gift' | 'Clock'; text: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="md" align="flex-start">
      <Icon name={icon} size={20} color={colors.body} />
      <Text variant="bodySm" color="body" style={{ flex: 1 }}>
        {text}
      </Text>
    </Row>
  );
}
