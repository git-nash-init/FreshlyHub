import {
  DEFAULT_SETTINGS, formatPhone, formatPrice, pluralize, useAddressStore, useAuthStore, useChatStore, useNotificationStore, useT, useWalletStore,
  useWishlistStore,
} from '@freshlyhub/core';
import {
  Avatar, Button, Card, ConfirmSheet, Icon, IconButton, ListRow, LogoMark, Row, Screen, Tap, Text, ThemeToggle, layout, radius, spacing, useTheme, useToast,
  type IconName,
} from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { APP_VERSION, GroupLabel, useSupportChat } from '@/components/account/common';

export default function AccountScreen() {
  const router = useRouter();
  const t = useT();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const balance = useWalletStore((s) => s.balance);
  const points = useWalletStore((s) => s.points);
  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const compareCount = useWishlistStore((s) => s.compareIds.length);
  const addressCount = useAddressStore((s) => s.addresses.length);
  const unreadMessages = useChatStore((s) => s.threads.reduce((n, thread) => n + thread.unread, 0));
  const unreadNotifications = useNotificationStore((s) => s.items.filter((n) => !n.read).length);
  const chatWithUs = useSupportChat();
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const signOut = () => {
    logout();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/login');
    toast('You are signed out.');
  };

  const helpRows = (
    <>
      <GroupLabel title="Help" />
      <ListRow icon="Question" title={t('account.support')} subtitle="Answers, tickets and ways to reach us" onPress={() => router.push('/help')} />
      <ListRow icon="ChatCircleDots" title="Chat with us" subtitle="Usually replies in 2 minutes" onPress={chatWithUs} divider={false} />
    </>
  );

  const appRows = (
    <>
      <GroupLabel title="App" />
      <ListRow icon="Gear" title={t('account.settings')} subtitle="Appearance, language, notifications" onPress={() => router.push('/settings')} />
      <ListRow icon="Info" title="About FreshlyHub" onPress={() => router.push('/about')} />
      <ListRow icon="FileText" title="Terms of service" onPress={() => router.push('/legal/terms')} />
      <ListRow icon="ShieldCheck" title="Privacy policy" onPress={() => router.push('/legal/privacy')} />
      <ListRow icon="Receipt" title="Refund policy" onPress={() => router.push('/legal/refunds')} divider={false} />
    </>
  );

  const version = (
    <View style={{ alignItems: 'center', gap: spacing.xs, paddingTop: spacing.xl, paddingBottom: spacing.sm }}>
      <LogoMark size={28} />
      <Text variant="captionSm" color="muted">
        FreshlyHub version {APP_VERSION}
      </Text>
    </View>
  );

  if (!user) {
    return (
      <Screen noBack title={t('account.title')} right={<ThemeToggle variant="plain" size={44} />} inTabs>
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm }}>
          <Card padding={spacing.lg}>
            <View style={{ gap: spacing.md }}>
              <LogoMark size={40} />
              <Text variant="displaySm" accessibilityRole="header">
                Sign in to get more from FreshlyHub
              </Text>
              <View style={{ gap: spacing.sm }}>
                <Benefit text="Track every order and reorder in two taps" />
                <Benefit text="A wallet, so refunds reach you within the hour" />
                <Benefit text="Saved addresses and points on every order" />
              </View>
              <Button title={t('account.signIn')} onPress={() => router.push('/login')} style={{ marginTop: spacing.xs }} />
            </View>
          </Card>
        </View>

        <GroupLabel title="Shopping" />
        <ListRow icon="SealPercent" title={t('account.offers')} onPress={() => router.push('/offers')} />
        <ListRow icon="Heart" title={t('account.wishlist')} value={wishlistCount ? pluralize(wishlistCount, 'item') : undefined} chevron onPress={() => router.push('/wishlist')} />
        <ListRow icon="Scales" title="Compare" value={compareCount ? pluralize(compareCount, 'product') : undefined} chevron onPress={() => router.push('/compare')} />
        <ListRow icon="Bell" title="Notifications" value={unreadNotifications ? `${unreadNotifications} unread` : undefined} chevron onPress={() => router.push('/notifications')} divider={false} />

        {helpRows}
        {appRows}
        {version}
      </Screen>
    );
  }

  const name = user.name || 'Add your name';
  return (
    <Screen noBack title={t('account.title')} inTabs
      right={
        <Row gap="xxs">
          <ThemeToggle variant="plain" size={44} />
          <IconButton icon="Gear" label="Settings" onPress={() => router.push('/settings')} size={44} />
        </Row>
      }
    >
      <Tap onPress={() => router.push('/account/profile')} label={`${name}, ${formatPhone(user.phone)}. Edit profile`} hitSlop={0} style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.sm }}>
        <Row gap="md">
          <Avatar name={user.name || 'You'} color={user.avatarColor} size={56} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="displaySm" numberOfLines={1}>
              {name}
            </Text>
            <Text variant="bodySm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
              {formatPhone(user.phone)}
            </Text>
          </View>
          <Text variant="titleSm" color="primary" style={{ paddingVertical: spacing.md, paddingLeft: spacing.sm }}>
            Edit
          </Text>
        </Row>
      </Tap>

      <Row gap="sm" align="stretch" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm }}>
        <QuickTile icon="Wallet" value={formatPrice(balance)} label={t('account.wallet')} onPress={() => router.push('/wallet')} />
        <QuickTile icon="Coins" value={String(points)} label="Points" onPress={() => router.push('/points')} />
        <QuickTile icon="Heart" value={String(wishlistCount)} label={t('account.wishlist')} onPress={() => router.push('/wishlist')} />
      </Row>

      <GroupLabel title="Orders and account" />
      <ListRow icon="Receipt" title="Orders" onPress={() => router.push('/(tabs)/orders')} />
      <ListRow icon="MapPin" title={t('account.addresses')} value={addressCount ? String(addressCount) : undefined} chevron onPress={() => router.push('/account/addresses')} />
      <ListRow icon="SealPercent" title={t('account.offers')} onPress={() => router.push('/offers')} />
      <ListRow icon="Gift" title={t('account.refer')} value={`Earn ${formatPrice(DEFAULT_SETTINGS.referralReward)}`} chevron onPress={() => router.push('/refer')} />
      <ListRow icon="ChatText" title="Messages" value={unreadMessages ? `${unreadMessages} unread` : undefined} chevron onPress={() => router.push('/inbox')} />
      <ListRow icon="Bell" title="Notifications" value={unreadNotifications ? `${unreadNotifications} unread` : undefined} chevron onPress={() => router.push('/notifications')} />
      <ListRow icon="Scales" title="Compare" value={compareCount ? pluralize(compareCount, 'product') : undefined} chevron onPress={() => router.push('/compare')} divider={false} />

      {helpRows}
      {appRows}

      <View style={{ height: spacing.lg }} />
      <ListRow icon="SignOut" title={t('account.signOut')} danger chevron={false} onPress={() => setConfirmSignOut(true)} divider={false} />
      {version}

      <ConfirmSheet
        visible={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        title="Sign out of FreshlyHub?"
        body="The cart and wishlist on this phone will be cleared. Your orders, wallet, points and addresses stay with your account and return when you sign in again."
        confirmLabel="Sign out"
        onConfirm={signOut}
        danger
      />
    </Screen>
  );
}

function QuickTile({ icon, value, label, onPress }: { icon: IconName; value: string; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Tap
      feedback="scale"
      onPress={onPress}
      label={`${label}, ${value}`}
      hitSlop={0}
      style={{ flex: 1, minHeight: 92, backgroundColor: colors.surfaceSoft, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs, justifyContent: 'space-between' }}
    >
      <Icon name={icon} size={22} color={colors.ink} />
      <View>
        <Text variant="titleMd" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
          {value}
        </Text>
        <Text variant="captionSm" color="muted" numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Tap>
  );
}

function Benefit({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="sm" align="flex-start">
      <Icon name="Check" size={18} color={colors.primary} weight="bold" />
      <Text variant="bodySm" color="body" style={{ flex: 1 }}>
        {text}
      </Text>
    </Row>
  );
}
