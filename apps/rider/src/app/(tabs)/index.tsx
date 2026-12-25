import { RIDER_STAGE_LABEL, formatPrice, useAppStore, useRiderStore, type RiderJob } from '@freshlyhub/core';
import { Avatar, Button, Icon, IconButton, Row, Screen, Sheet, Skeleton, Switch, Tap, Text, haptic, layout, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { MiniMap } from '@/components/MiniMap';
import { SosSheet } from '@/components/Sos';
import { BigButton, BonusMeter, Figure, Notice, Panel, TOUCH, useLoad } from '@/components/ui';
import { useChrome } from '@/lib/chrome';
import { CASH_LIMIT, DAILY_BONUS, DAILY_TARGET } from '@/lib/constants';
import { dayTotal, formatDuration, onlineMinutesToday, todayEarnings } from '@/lib/earnings';
import { useNow } from '@/lib/hooks';
import { openAppSettings } from '@/lib/links';

/** The large online/offline switch, pinned in the thumb zone. */
function OnlineControl({ online, onToggle }: { online: boolean; onToggle: () => void }) {
  const { colors } = useTheme();
  const bg = online ? colors.primary : colors.ink;
  const fg = online ? colors.onPrimary : colors.canvas;
  return (
    <Tap
      onPress={onToggle}
      hitSlop={0}
      feedback="scale"
      accessibilityRole="switch"
      accessibilityState={{ checked: online }}
      label={online ? 'You are online. Go offline' : 'You are offline. Go online'}
      style={{ minHeight: 76, borderRadius: radius.lg, backgroundColor: bg, paddingHorizontal: spacing.base, paddingVertical: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <Icon name="Power" size={32} color={fg} weight="bold" />
      <View style={{ flex: 1 }}>
        <Text variant="displayMd" style={{ color: fg }}>
          {online ? 'You are online' : 'You are offline'}
        </Text>
        <Text variant="bodySm" style={{ color: fg }}>
          {online ? 'Tap to go offline' : 'Tap to go online'}
        </Text>
      </View>
      <View style={{ width: 64, height: 36, borderRadius: 18, borderWidth: 2, borderColor: fg, padding: 3, alignItems: online ? 'flex-end' : 'flex-start', justifyContent: 'center' }}>
        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: fg, alignItems: 'center', justifyContent: 'center' }}>
          {online ? <Icon name="Check" size={16} color={bg} weight="bold" /> : null}
        </View>
      </View>
    </Tap>
  );
}

/** Ink card for the delivery in progress. Always the first thing on the screen; the whole card opens the delivery. */
function ActiveJobCard({ job, onOpen }: { job: RiderJob; onOpen: () => void }) {
  const chrome = useChrome();
  const toCustomer = job.stage === 'picked_up' || job.stage === 'at_customer';
  const place = toCustomer ? `${job.customerName}, ${job.dropArea}` : job.storeName;
  return (
    <Tap
      onPress={onOpen}
      hitSlop={0}
      feedback="scale"
      label={`Delivery in progress, order ${job.orderNumber}. ${RIDER_STAGE_LABEL[job.stage]}, ${place}. Open delivery`}
      style={{ backgroundColor: chrome.bg, borderRadius: radius.lg, padding: spacing.base, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <View style={{ flex: 1 }}>
        <Text variant="caption" style={{ color: chrome.sub }}>
          Delivery in progress, order {job.orderNumber}
        </Text>
        <Text variant="displayMd" style={{ color: chrome.fg, marginTop: 2 }}>
          {RIDER_STAGE_LABEL[job.stage]}
        </Text>
        <Row gap="sm" style={{ marginTop: spacing.xs }}>
          <Icon name={toCustomer ? 'MapPin' : 'Storefront'} size={20} color={chrome.fg} />
          <Text variant="bodyMd" style={{ color: chrome.fg, flex: 1 }} numberOfLines={2}>
            {place}
          </Text>
        </Row>
      </View>
      <Icon name="CaretRight" size={24} color={chrome.fg} weight="bold" />
    </Tap>
  );
}

/** A slow pulse beside "Looking for orders". Still when reduced motion is on. */
function SearchingDot() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    pulse.set(withRepeat(withTiming(0.35, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [pulse, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: pulse.get() }));
  return <Animated.View style={[{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary }, style]} />;
}

function IncentiveCard({ deliveries }: { deliveries: number }) {
  const { colors } = useTheme();
  const count = Math.min(deliveries, DAILY_TARGET);
  const left = DAILY_TARGET - count;
  return (
    <View style={{ backgroundColor: colors.deal, borderRadius: radius.lg, padding: spacing.base, gap: spacing.sm }}>
      <Row justify="space-between">
        <Row gap="sm">
          <Icon name="Target" size={22} color={colors.dealInk} weight="bold" />
          <Text variant="titleMd" color="dealInk" accessibilityRole="header">
            Daily incentive
          </Text>
        </Row>
        <Text variant="displaySm" color="dealInk" style={{ fontVariant: ['tabular-nums'] }}>
          {formatPrice(DAILY_BONUS)}
        </Text>
      </Row>
      <Text variant="displayXl" color="dealInk" style={{ fontVariant: ['tabular-nums'] }}>
        {count} of {DAILY_TARGET} deliveries
      </Text>
      <BonusMeter value={count / DAILY_TARGET} label="Progress to the daily incentive" />
      <Text variant="bodySm" color="dealInk">
        {left > 0 ? `${left} more today to earn ${formatPrice(DAILY_BONUS)} extra.` : `Target reached. ${formatPrice(DAILY_BONUS)} extra goes into this week's payout.`}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const focused = useIsFocused();
  const load = useLoad();
  const rider = useRiderStore((s) => s.rider);
  const isOnline = useRiderStore((s) => s.isOnline);
  const onlineSince = useRiderStore((s) => s.onlineSince);
  const offer = useRiderStore((s) => s.offer);
  const activeJob = useRiderStore((s) => s.activeJob);
  const earnings = useRiderStore((s) => s.earnings);
  const cashInHand = useRiderStore((s) => s.cashInHand);
  const unread = useRiderStore((s) => s.notifications.filter((n) => !n.read).length);
  const setOnline = useRiderStore((s) => s.setOnline);
  const offerNext = useRiderStore((s) => s.offerNext);
  const networkMode = useAppStore((s) => s.networkMode);
  const locationPermission = useAppStore((s) => s.locationPermission);
  const [cashWarning, setCashWarning] = useState(false);
  const [sos, setSos] = useState(false);
  const now = useNow(30000, isOnline);

  const hasOffer = !!offer;
  const hasJob = !!activeJob;
  const searching = isOnline && !hasJob && networkMode !== 'offline';

  // Stands in for dispatch: while the partner is online, idle and looking at Home, a request arrives after 4 to 8 seconds.
  useEffect(() => {
    if (!focused || !searching || hasOffer) return;
    const timer = setTimeout(() => offerNext(), 4000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [focused, searching, hasOffer, offerNext]);

  // A waiting request always takes over the screen.
  useEffect(() => {
    if (focused && hasOffer) router.push('/offer');
  }, [focused, hasOffer, router]);

  if (!rider) return null;

  const today = todayEarnings(earnings);
  const overLimit = cashInHand > CASH_LIMIT;
  const firstName = rider.name.split(' ')[0] || 'partner';

  const goOnline = () => {
    setOnline(true);
    haptic('success');
    toast('You are online. Requests will appear here.', { tone: 'success' });
  };

  const toggle = () => {
    if (isOnline) {
      setOnline(false);
      haptic('medium');
      toast('You are offline. You will not get new requests.');
      return;
    }
    if (networkMode === 'offline') {
      toast('No internet connection. Check your mobile data, then go online.', { tone: 'error' });
      return;
    }
    if (overLimit) return setCashWarning(true);
    goOnline();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Screen bare inTabs>
        <Row gap="md" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
          <Avatar name={rider.name} color={rider.avatarColor} size={48} />
          <View style={{ flex: 1 }}>
            <Text variant="displaySm" accessibilityRole="header" numberOfLines={1}>
              Hello, {firstName}
            </Text>
            <Text variant="bodySm" color="body" numberOfLines={1}>
              {rider.zone ? `${rider.zone}, Guwahati` : 'Guwahati'}
            </Text>
          </View>
          <IconButton icon="Bell" label={unread ? `Notifications, ${unread} unread` : 'Notifications'} size={TOUCH} variant="soft" badge={unread} onPress={() => router.push('/notifications')} />
          <IconButton icon="Siren" label="Emergency help" size={TOUCH} variant="soft" color={colors.error} weight="fill" onPress={() => setSos(true)} />
        </Row>

        <View style={{ paddingHorizontal: layout.gutter, gap: spacing.base }}>
          {networkMode === 'offline' ? (
            <Row gap="sm" style={{ backgroundColor: colors.ink, borderRadius: radius.sm, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md }} accessibilityLiveRegion="polite">
              <Icon name="WifiSlash" size={18} color={colors.canvas} />
              <Text variant="bodySm" color="canvas" style={{ flex: 1 }}>
                No internet. You will not get new requests until you are connected again.
              </Text>
            </Row>
          ) : null}

          {activeJob ? (
            <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
              <ActiveJobCard job={activeJob} onOpen={() => router.push('/delivery')} />
              <Panel style={{ paddingVertical: spacing.md }}>
                <Row gap="md">
                  <View style={{ flex: 1 }}>
                    <Text variant="titleMd">{isOnline ? 'Online after this delivery' : 'Offline after this delivery'}</Text>
                    <Text variant="bodySm" color="body">
                      {isOnline ? 'New requests come once this order is delivered.' : 'You will not get new requests.'}
                    </Text>
                  </View>
                  <Switch value={isOnline} onChange={toggle} label="Receive requests after this delivery" />
                </Row>
              </Panel>
            </View>
          ) : null}

          {activeJob ? null : searching ? (
            <Panel style={{ padding: spacing.sm }}>
              <MiniMap height={150} rider={{ x: 0.55, y: 0.56 }} searchRing radius={radius.md} label="Map of your area. You are online and waiting for orders" />
              <View style={{ padding: spacing.sm, paddingTop: spacing.md, gap: spacing.xs }} accessibilityLiveRegion="polite">
                <Row gap="sm">
                  <SearchingDot />
                  <Text variant="titleMd" accessibilityRole="header" style={{ flex: 1 }}>
                    Looking for orders near {rider.zone || 'you'}
                  </Text>
                </Row>
                <Text variant="bodySm" color="body">
                  Keep this screen open. A request shows the payout and distance, and waits 30 seconds for your answer.
                </Text>
              </View>
            </Panel>
          ) : (
            <Panel>
              <Row gap="md" align="flex-start" accessibilityLiveRegion="polite">
                <Icon name="PauseCircle" size={28} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleMd" accessibilityRole="header">
                    You are not receiving requests
                  </Text>
                  <Text variant="bodySm" color="body">
                    {isOnline ? 'Requests start again when your internet connection is back.' : 'Go online when you are ready to deliver. Your earnings and cash stay as they are while you are offline.'}
                  </Text>
                </View>
              </Row>
            </Panel>
          )}

          {locationPermission === 'denied' ? (
            <Notice tone="warning" icon="MapPin" text="Location is off, so we cannot match you with nearby orders." actionLabel="Open settings" onAction={() => void openAppSettings()} />
          ) : null}

          <View style={{ gap: spacing.md, paddingTop: spacing.xs }}>
            <Text variant="displayMd" accessibilityRole="header">
              Today
            </Text>
            {load.loading ? (
              <View style={{ gap: spacing.md }} accessibilityLabel="Loading today's summary">
                <Skeleton width="55%" height={60} />
                <Row gap="lg">
                  <Skeleton width="30%" height={48} />
                  <Skeleton width="40%" height={48} />
                </Row>
              </View>
            ) : (
              <>
                <Figure label="Earnings" value={formatPrice(dayTotal(today))} size="xl" />
                <Row gap="xl" align="flex-start">
                  <Figure label="Deliveries" value={String(today.deliveries)} />
                  <Figure label="Online time" value={formatDuration(onlineMinutesToday(today, isOnline ? onlineSince : undefined, now))} />
                </Row>
              </>
            )}
          </View>

          <IncentiveCard deliveries={today.deliveries} />

          <Panel>
            <Row gap="md" align="flex-end">
              <View style={{ flex: 1 }}>
                <Figure label="Cash in hand" value={formatPrice(cashInHand)} sub={`Limit ${formatPrice(CASH_LIMIT)}`} />
              </View>
              {cashInHand > 0 ? <Button title="Deposit" icon="HandCoins" variant="dark" block={false} onPress={() => router.push('/payouts/deposit')} /> : null}
            </Row>
            {overLimit ? (
              <View style={{ marginTop: spacing.md }}>
                <Notice tone="warning" text="You are over the cash limit. Deposit it to keep withdrawals open." />
              </View>
            ) : cashInHand === 0 ? (
              <Text variant="bodySm" color="body" style={{ marginTop: spacing.sm }}>
                Cash you collect on cash-on-delivery orders shows here.
              </Text>
            ) : null}
          </Panel>
        </View>
      </Screen>

      <View style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairlineSoft, backgroundColor: colors.canvas }}>
        {activeJob ? <BigButton title="Continue delivery" iconRight="CaretRight" onPress={() => router.push('/delivery')} /> : <OnlineControl online={isOnline} onToggle={toggle} />}
      </View>

      <Sheet visible={cashWarning} onClose={() => setCashWarning(false)} title="You are over the cash limit" scroll={false}>
        <Text variant="bodyMd" color="body" style={{ marginBottom: spacing.lg }}>
          You are holding {formatPrice(cashInHand)}. The limit is {formatPrice(CASH_LIMIT)}. You can still go online, but withdrawals stay paused until you deposit the cash.
        </Text>
        <BigButton
          title="Deposit cash first"
          icon="HandCoins"
          onPress={() => {
            setCashWarning(false);
            router.push('/payouts/deposit');
          }}
        />
        <Button
          title="Go online anyway"
          variant="ghost"
          onPress={() => {
            setCashWarning(false);
            goOnline();
          }}
          style={{ marginTop: spacing.xs }}
        />
      </Sheet>
      <SosSheet visible={sos} onClose={() => setSos(false)} />
    </View>
  );
}
