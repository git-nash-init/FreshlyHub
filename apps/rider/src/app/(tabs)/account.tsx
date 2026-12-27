import { LANGUAGES, MIN_PAYOUT, formatPhone, formatPrice, useAppStore, useRiderStore } from '@freshlyhub/core';
import { Avatar, Button, ConfirmSheet, Icon, Row, Sheet, Switch, Text, ThemeToggle, layout, spacing, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { BigButton, MenuRow, Panel, TabScreen } from '@/components/ui';
import { APP_VERSION, isDocRequired, vehicleInfo } from '@/lib/constants';
import { resetTo } from '@/lib/nav';
import { maskAccount } from '@/lib/validate';
import { signOut, useLocalStore } from '@/store/local';

const THEME_LABEL = { system: 'Same as phone', light: 'Light', dark: 'Dark' } as const;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: spacing.lg }}>
      <Text variant="titleSm" color="body" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.xs }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function AccountScreen() {
  const router = useRouter();
  const toast = useToast();
  const rider = useRiderStore((s) => s.rider);
  const documents = useRiderStore((s) => s.documents);
  const bank = useRiderStore((s) => s.bank);
  const payoutBalance = useRiderStore((s) => s.payoutBalance);
  const hasActiveJob = useRiderStore((s) => !!s.activeJob);
  const isOnline = useRiderStore((s) => s.isOnline);
  const unread = useRiderStore((s) => s.notifications.filter((n) => !n.read).length);
  const language = useAppStore((s) => s.language);
  const theme = useAppStore((s) => s.theme);
  const contacts = useLocalStore((s) => s.emergencyContacts.length);
  const autoDirections = useLocalStore((s) => s.autoDirections);
  const setAutoDirections = useLocalStore((s) => s.setAutoDirections);
  const [confirm, setConfirm] = useState(false);
  const [blocked, setBlocked] = useState(false);

  if (!rider) return null;

  const vehicle = vehicleInfo(rider.vehicle);
  const required = documents.filter((d) => isDocRequired(d.id, rider.vehicle));
  const toAdd = required.filter((d) => d.status === 'missing' || d.status === 'rejected').length;
  const inReview = required.filter((d) => d.status === 'uploaded').length;
  const docsValue = toAdd > 0 ? `${toAdd} to add` : inReview > 0 ? `${inReview} being checked` : 'All verified';

  return (
    <TabScreen title="Account" right={<ThemeToggle />}>
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm }}>
        <Panel>
          <Row gap="md">
            <Avatar name={rider.name || 'Partner'} color={rider.avatarColor} size={64} />
            <View style={{ flex: 1 }}>
              <Text variant="displaySm" accessibilityRole="header">
                {rider.name || 'FreshlyHub partner'}
              </Text>
              <Text variant="bodySm" color="body" style={{ fontVariant: ['tabular-nums'] }}>
                {formatPhone(rider.phone)}
              </Text>
            </View>
          </Row>
          <Row gap="lg" align="flex-start" style={{ marginTop: spacing.base }}>
            <View accessible accessibilityLabel={rider.rating > 0 ? `Rating ${rider.rating.toFixed(1)} out of 5` : 'No rating yet'}>
              <Text variant="caption" color="body">
                Rating
              </Text>
              <Row gap="xs">
                <Icon name="Star" size={18} weight="fill" />
                <Text variant="displaySm" style={{ fontVariant: ['tabular-nums'] }}>
                  {rider.rating > 0 ? rider.rating.toFixed(1) : 'New'}
                </Text>
              </Row>
            </View>
            <View>
              <Text variant="caption" color="body">
                Deliveries
              </Text>
              <Text variant="displaySm" style={{ fontVariant: ['tabular-nums'] }}>
                {rider.deliveries.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="caption" color="body">
                Vehicle
              </Text>
              <Text variant="displaySm" numberOfLines={1}>
                {vehicle.label}
              </Text>
            </View>
          </Row>
        </Panel>
      </View>

      <Group title="Your details">
        <MenuRow icon="PencilSimple" title="Edit profile" subtitle={rider.zone ? `Zone: ${rider.zone}` : undefined} onPress={() => router.push('/account/profile')} />
        <MenuRow icon={vehicle.icon} title="Vehicle" value={vehicle.needsNumber ? rider.vehicleNumber : vehicle.label} onPress={() => router.push('/account/vehicle')} />
        <MenuRow icon="IdentificationCard" title="Documents" value={docsValue} onPress={() => router.push('/account/documents')} />
        <MenuRow icon="Bank" title="Bank details" value={bank ? maskAccount(bank.accountNumber) : 'Not added'} onPress={() => router.push('/account/bank')} />
        <MenuRow icon="AddressBook" title="Emergency contacts" value={contacts > 0 ? `${contacts} saved` : 'None saved'} onPress={() => router.push('/account/emergency-contacts')} />
      </Group>

      <Group title="Your work">
        <MenuRow icon="Star" title="Ratings" value={rider.rating > 0 ? `${rider.rating.toFixed(1)} of 5` : 'No ratings yet'} onPress={() => router.push('/ratings')} />
        <MenuRow icon="Wallet" title="Payouts" value={`${formatPrice(payoutBalance)} available`} subtitle={`Withdraw from ${formatPrice(MIN_PAYOUT)}`} onPress={() => router.push('/payouts')} />
        <MenuRow icon="Bell" title="Notifications" value={unread > 0 ? `${unread} new` : undefined} onPress={() => router.push('/notifications')} />
      </Group>

      <Group title="App settings">
        <MenuRow icon="Translate" title="Language" value={LANGUAGES.find((l) => l.code === language)?.name} onPress={() => router.push('/language')} />
        <MenuRow icon="CircleHalf" title="Appearance" value={THEME_LABEL[theme]} onPress={() => router.push('/account/appearance')} />
        <MenuRow icon="BellRinging" title="Notification settings" onPress={() => router.push('/account/notification-settings')} />
        <MenuRow
          icon="NavigationArrow"
          title="Start directions automatically"
          subtitle="Google Maps opens with directions when you head to the store or the customer"
          trailing={<Switch value={autoDirections} onChange={setAutoDirections} label="Start directions automatically" />}
        />
      </Group>

      <Group title="Help and information">
        <MenuRow icon="Question" title="Help centre" onPress={() => router.push('/support')} />
        <MenuRow icon="ChatCircleDots" title="Chat with support" onPress={() => router.push('/support/chat')} />
        <MenuRow icon="FileText" title="Legal" subtitle="Terms and privacy policy" onPress={() => router.push('/legal')} />
        <MenuRow icon="Info" title="About" value={`Version ${APP_VERSION}`} onPress={() => router.push('/account/about')} />
      </Group>

      <View style={{ marginTop: spacing.lg }}>
        <MenuRow icon="SignOut" title="Sign out" danger chevron={false} divider={false} onPress={() => (hasActiveJob ? setBlocked(true) : setConfirm(true))} />
      </View>

      <ConfirmSheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title="Sign out of FreshlyHub Partner?"
        body={`${isOnline ? 'You will go offline and stop getting requests. ' : ''}Your earnings, payouts and cash balance stay with your account. You will need your mobile number and a code to sign in again.`}
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        danger
        onConfirm={() => {
          signOut();
          toast('You are signed out.');
          resetTo(router, '/');
        }}
      />

      <Sheet visible={blocked} onClose={() => setBlocked(false)} title="Finish your delivery first" scroll={false}>
        <Text variant="bodyMd" color="body" style={{ marginBottom: spacing.lg }}>
          You have a delivery in progress. Complete it, or mark it as not delivered, before you sign out. The customer is waiting for this order.
        </Text>
        <BigButton
          title="Go to delivery"
          onPress={() => {
            setBlocked(false);
            router.push('/delivery');
          }}
        />
        <Button title="Close" variant="ghost" onPress={() => setBlocked(false)} style={{ marginTop: spacing.xs }} />
      </Sheet>
    </TabScreen>
  );
}
