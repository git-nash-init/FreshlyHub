import { DEFAULT_SETTINGS, DEMO_USER, formatDate, formatPrice, initials, useWalletStore } from '@freshlyhub/core';
import { Badge, EmptyState, Icon, Row, Screen, Tap, Text, layout, radius, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import * as Clipboard from 'expo-clipboard';
import { Share, View } from 'react-native';
import { SignInPrompt, useUser } from '@/components/account/common';

const REWARD = formatPrice(DEFAULT_SETTINGS.referralReward);
/** Reward and deal elements are the one place the brand turmeric appears. */
const TURMERIC = '#FFC83D';
const TURMERIC_INK = '#3D2C00';

const STEPS = [
  { title: 'Share your code', body: 'Send it to a friend in Guwahati who has not used FreshlyHub before.' },
  { title: 'They sign up with it', body: `Your friend enters the code while creating their account and gets ${REWARD} in their wallet.` },
  { title: `You get ${REWARD}`, body: 'It is added to your wallet as soon as they join. There is no limit on how many friends you invite.' },
];

interface Invite {
  id: string;
  name: string;
  detail: string;
  joined: boolean;
}

export default function ReferScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const user = useUser();
  const txns = useWalletStore((s) => s.txns);

  if (!user) return <SignInPrompt title="Refer and earn" icon="Gift" heading="Sign in to get your code" body={`Invite a friend and you both get ${REWARD} of wallet money.`} />;

  const code = user.referralCode;
  const message = `I order groceries on FreshlyHub and they arrive in minutes. Sign up with my code ${code} to get ${REWARD} in your wallet: https://freshlyhub.example/invite/${code}`;

  // People who joined are read from the rewards already paid into the wallet.
  const rewards = txns.filter((t) => t.type === 'credit' && t.title === 'Referral reward');
  const earned = rewards.reduce((sum, t) => sum + t.amount, 0);
  const invites: Invite[] = [
    ...(user.id === DEMO_USER.id ? [{ id: 'pending-1', name: 'Juri Hazarika', detail: 'Invited 3 days ago. Has not joined yet.', joined: false }] : []),
    ...rewards.map((t) => ({ id: t.id, name: t.note.replace(/ joined with your code$/, '') || 'A friend', detail: `Joined on ${formatDate(t.at)}. You earned ${formatPrice(t.amount)}.`, joined: true })),
  ];

  const copy = async (text: string, done: string) => {
    try {
      await Clipboard.setStringAsync(text);
      toast(done, { tone: 'success' });
    } catch {
      toast('We could not copy that. Press and hold the code to copy it yourself.', { tone: 'error' });
    }
  };

  const share = async () => {
    try {
      await Share.share({ message });
    } catch (e) {
      // Closing the share sheet is not a failure.
      if (e instanceof Error && e.name === 'AbortError') return;
      await copy(message, 'Sharing is not available here, so the invite was copied instead.');
    }
  };

  return (
    <Screen title="Refer and earn">
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, gap: spacing.sm }}>
        <Text variant="displayXl" accessibilityRole="header">
          Give {REWARD}, get {REWARD}
        </Text>
        <Text variant="bodyMd" color="muted">
          Your friend gets {REWARD} of wallet money when they sign up with your code. You get {REWARD} when they join.
        </Text>
      </View>

      <View style={{ marginHorizontal: layout.gutter, marginTop: spacing.lg, backgroundColor: TURMERIC, borderRadius: radius.lg }}>
        <View style={{ padding: spacing.lg, alignItems: 'center', gap: spacing.xs }}>
          <Text variant="caption" style={{ color: TURMERIC_INK }}>
            Your referral code
          </Text>
          <Text variant="displayXl" selectable accessibilityLabel={`Your referral code is ${code.split('').join(' ')}`} style={{ color: TURMERIC_INK, letterSpacing: 3, fontVariant: ['tabular-nums'] }}>
            {code}
          </Text>
        </View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 12, height: 24, borderTopRightRadius: 12, borderBottomRightRadius: 12, backgroundColor: colors.canvas }} />
          <View style={{ flex: 1, flexDirection: 'row', gap: 6, overflow: 'hidden', marginHorizontal: spacing.sm }}>
            {Array.from({ length: 40 }, (_, i) => (
              <View key={i} style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: TURMERIC_INK, opacity: 0.35 }} />
            ))}
          </View>
          <View style={{ width: 12, height: 24, borderTopLeftRadius: 12, borderBottomLeftRadius: 12, backgroundColor: colors.canvas }} />
        </View>
        <Row gap="sm" style={{ padding: spacing.base }}>
          <TicketButton icon="Copy" title="Copy code" onPress={() => copy(code, `Code ${code} copied.`)} />
          <TicketButton icon="ShareNetwork" title="Share invite" filled onPress={share} />
        </Row>
      </View>

      <View style={{ paddingHorizontal: layout.gutter, marginTop: spacing.xl, gap: spacing.base }}>
        <Text variant="displayMd" accessibilityRole="header">
          How it works
        </Text>
        {STEPS.map((step, i) => (
          <Row key={step.title} gap="md" align="flex-start" accessible accessibilityLabel={`Step ${i + 1} of ${STEPS.length}. ${step.title}. ${step.body}`}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="titleSm" color="canvas" style={{ fontVariant: ['tabular-nums'] }}>
                {i + 1}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 2, paddingTop: 4 }}>
              <Text variant="titleMd">{step.title}</Text>
              <Text variant="bodySm" color="body">
                {step.body}
              </Text>
            </View>
          </Row>
        ))}
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <Row justify="space-between" align="flex-end" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.xs }}>
          <Text variant="displayMd" accessibilityRole="header">
            Your invites
          </Text>
          {earned > 0 ? (
            <Text variant="titleSm" color="primary" style={{ fontVariant: ['tabular-nums'] }}>
              {formatPrice(earned)} earned
            </Text>
          ) : null}
        </Row>
        {invites.length === 0 ? (
          <EmptyState icon="Users" title="No invites yet" body="Friends who sign up with your code will be listed here with the reward you earned." actionLabel="Share invite" onAction={share} fill={false} />
        ) : (
          invites.map((invite, i) => (
            <View key={invite.id}>
              <Row gap="md" style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, minHeight: 64 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
                  <Text variant="titleSm" color="body">
                    {initials(invite.name) || '?'}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="bodyMd">{invite.name}</Text>
                  <Text variant="captionSm" color="muted">
                    {invite.detail}
                  </Text>
                </View>
                <Badge label={invite.joined ? 'Joined' : 'Pending'} tone={invite.joined ? 'success' : 'neutral'} icon={invite.joined ? 'Check' : 'Hourglass'} />
              </Row>
              {i < invites.length - 1 ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + 52 }} /> : null}
            </View>
          ))
        )}
      </View>

      <Text variant="captionSm" color="muted" style={{ paddingHorizontal: layout.gutter, marginTop: spacing.lg }}>
        Rewards are wallet money for FreshlyHub orders and cannot be withdrawn as cash. One reward per new account.
      </Text>
    </Screen>
  );
}

function TicketButton({ icon, title, onPress, filled }: { icon: IconName; title: string; onPress: () => void; filled?: boolean }) {
  const fg = filled ? TURMERIC : TURMERIC_INK;
  return (
    <Tap
      onPress={onPress}
      feedback="scale"
      haptics="light"
      hitSlop={0}
      style={{ flex: 1, height: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: TURMERIC_INK, backgroundColor: filled ? TURMERIC_INK : 'transparent', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}
    >
      <Icon name={icon} size={20} color={fg} weight="bold" />
      <Text variant="buttonSm" style={{ color: fg }}>
        {title}
      </Text>
    </Tap>
  );
}
