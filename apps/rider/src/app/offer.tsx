import { OFFER_SECONDS, formatPrice, pluralize, useRiderStore } from '@freshlyhub/core';
import { Button, Icon, Row, Text, haptic, radius, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { BigButton } from '@/components/ui';
import { useChrome } from '@/lib/chrome';
import { useNow } from '@/lib/hooks';

const RING = 104;
const STROKE = 8;
const R = (RING - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Seconds left, with a ring that empties as time runs out. With reduced motion the ring stays still and only the number changes. */
function Countdown({ endsAt, seconds, fg, track }: { endsAt: number; seconds: number; fg: string; track: string }) {
  const reduced = useReducedMotion();
  const total = OFFER_SECONDS * 1000;
  const progress = useSharedValue(Math.max(0, Math.min(1, (endsAt - Date.now()) / total)));
  useEffect(() => {
    if (reduced) return;
    const left = Math.max(0, endsAt - Date.now());
    progress.set(left / total);
    progress.set(withTiming(0, { duration: left, easing: Easing.linear }));
  }, [endsAt, progress, reduced, total]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: CIRCUMFERENCE * (1 - progress.get()) }));
  return (
    <View style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={RING} height={RING} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={RING / 2} cy={RING / 2} r={R} stroke={track} strokeWidth={STROKE} fill="none" />
        {reduced ? (
          <Circle cx={RING / 2} cy={RING / 2} r={R} stroke={fg} strokeWidth={STROKE} fill="none" />
        ) : (
          <AnimatedCircle cx={RING / 2} cy={RING / 2} r={R} stroke={fg} strokeWidth={STROKE} strokeLinecap="round" fill="none" strokeDasharray={CIRCUMFERENCE} animatedProps={animatedProps} />
        )}
      </Svg>
      <Text variant="etaDisplay" style={{ color: fg }}>
        {seconds}
      </Text>
    </View>
  );
}

function Detail({ icon, label, value, sub }: { icon: IconName; label: string; value: string; sub?: string }) {
  return (
    <Row gap="md" align="flex-start" accessible accessibilityLabel={`${label}: ${value}${sub ? `, ${sub}` : ''}`}>
      <Icon name={icon} size={26} />
      <View style={{ flex: 1 }}>
        <Text variant="caption" color="body">
          {label}
        </Text>
        <Text variant="displaySm">{value}</Text>
        {sub ? (
          <Text variant="bodySm" color="body">
            {sub}
          </Text>
        ) : null}
      </View>
    </Row>
  );
}

/** New order request: a full-screen takeover that must be answered before the timer ends. */
export default function OfferScreen() {
  const { colors } = useTheme();
  const chrome = useChrome();
  const router = useRouter();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const offer = useRiderStore((s) => s.offer);
  const acceptOffer = useRiderStore((s) => s.acceptOffer);
  const declineOffer = useRiderStore((s) => s.declineOffer);
  const [leaving, setLeaving] = useState(false);
  const now = useNow(250, !!offer && !leaving);

  const endsAt = offer ? new Date(offer.offeredAt).getTime() + OFFER_SECONDS * 1000 : 0;
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const expired = !!offer && endsAt - now <= 0;

  useEffect(() => {
    haptic('medium');
    const buzz = setTimeout(() => haptic('success'), 350);
    // The request must be answered; the Android back button does not dismiss it.
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => {
      clearTimeout(buzz);
      sub.remove();
    };
  }, []);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  useEffect(() => {
    if (!expired || leaving) return;
    setLeaving(true);
    declineOffer(true);
    haptic('error');
    toast('Request missed. It has been offered to another partner.');
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [expired, leaving, declineOffer, toast, router]);

  if (!offer) return leaving ? <View style={{ flex: 1, backgroundColor: chrome.bg }} /> : <Redirect href="/(tabs)" />;

  const accept = () => {
    if (leaving) return;
    setLeaving(true);
    acceptOffer();
    haptic('success');
    router.replace('/delivery');
  };

  const decline = () => {
    if (leaving) return;
    setLeaving(true);
    declineOffer();
    toast('Request declined.');
    close();
  };

  // Announced in 10-second steps so a screen reader is not interrupted every second.
  const spoken = seconds > 20 ? 'About 30 seconds to respond' : seconds > 10 ? 'About 20 seconds left' : seconds > 5 ? '10 seconds left' : '5 seconds left';

  return (
    <View style={{ flex: 1, backgroundColor: chrome.bg }}>
      <StatusBar style="light" />
      <View style={{ paddingTop: insets.top + spacing.base, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
        <Row gap="base" justify="space-between" align="flex-start">
          <View style={{ flex: 1 }}>
            <Text variant="titleMd" accessibilityRole="header" style={{ color: chrome.sub }}>
              New order request
            </Text>
            <Text variant="caption" style={{ color: chrome.sub, marginTop: spacing.base }}>
              You earn
            </Text>
            <Text variant="etaDisplay" style={{ color: chrome.fg, fontSize: 64, lineHeight: 68, letterSpacing: -1.5 }} accessibilityLabel={`You earn ${formatPrice(offer.payout)}`}>
              {formatPrice(offer.payout)}
            </Text>
            {offer.tip > 0 ? (
              <Text variant="titleMd" style={{ color: chrome.fg, marginTop: 2 }}>
                Plus {formatPrice(offer.tip)} tip from the customer
              </Text>
            ) : null}
          </View>
          <Countdown endsAt={endsAt} seconds={seconds} fg={chrome.fg} track={chrome.line} />
        </Row>
        <Text variant="bodySm" style={{ color: chrome.sub, marginTop: spacing.sm }} accessibilityLiveRegion="polite">
          {spoken}
        </Text>
      </View>

      <View style={{ flex: 1, backgroundColor: colors.canvas, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, overflow: 'hidden' }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.base }} showsVerticalScrollIndicator={false}>
          <Row gap="base">
            <View style={{ flex: 1, backgroundColor: colors.surfaceSoft, borderRadius: radius.md, padding: spacing.md }} accessible accessibilityLabel={`Distance ${offer.distanceKm} kilometres`}>
              <Text variant="caption" color="body">
                Distance
              </Text>
              <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
                {offer.distanceKm} km
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.surfaceSoft, borderRadius: radius.md, padding: spacing.md }} accessible accessibilityLabel={`Estimated time ${offer.etaMin} minutes`}>
              <Text variant="caption" color="body">
                Estimated time
              </Text>
              <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
                {offer.etaMin} min
              </Text>
            </View>
          </Row>
          <Detail icon="Storefront" label="Pick up from" value={offer.storeName} sub={offer.storeAddress} />
          <Detail icon="MapPin" label="Deliver to" value={offer.dropArea} sub={pluralize(offer.itemCount, 'item')} />
          {offer.cashToCollect > 0 ? (
            <Detail icon="Money" label="Cash on delivery" value={`Collect ${formatPrice(offer.cashToCollect)}`} sub="The customer pays you in cash at the door." />
          ) : (
            <Detail icon="CheckCircle" label="Payment" value="Paid online" sub="Nothing to collect from the customer." />
          )}
        </ScrollView>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.md), borderTopWidth: 1, borderTopColor: colors.hairlineSoft, gap: spacing.xs }}>
          <BigButton title="Accept order" onPress={accept} disabled={leaving} style={{ height: 68 }} />
          <Button title="Decline" variant="ghost" onPress={decline} disabled={leaving} />
        </View>
      </View>
    </View>
  );
}
