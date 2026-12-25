import { MIN_PAYOUT, formatPrice, useT } from '@freshlyhub/core';
import { Badge, Icon, LogoMark, Row, Tap, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigButton, TOUCH } from '@/components/ui';
import { useChrome } from '@/lib/chrome';
import { DAILY_BONUS } from '@/lib/constants';
import { useLocalStore } from '@/store/local';

/** A piece of the real interface on a card, so each promise is shown and not just described. */
function PropCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={{ backgroundColor: colors.canvas, borderRadius: radius.lg, padding: spacing.base, alignSelf: 'stretch' }}>{children}</View>;
}

function PayoutProp() {
  return (
    <PropCard>
      <Text variant="caption" color="body">
        You earn for this delivery
      </Text>
      <Row gap="md" align="flex-end" style={{ marginTop: 2 }}>
        <Text variant="etaDisplay">{formatPrice(38)}</Text>
        <Text variant="titleMd" style={{ marginBottom: 6 }}>
          plus {formatPrice(20)} tip
        </Text>
      </Row>
      <View style={{ marginTop: spacing.md }}>
        <Badge label={`${formatPrice(DAILY_BONUS)} extra after 18 deliveries today`} tone="deal" icon="Target" />
      </View>
    </PropCard>
  );
}

function BankProp() {
  const { colors } = useTheme();
  return (
    <PropCard>
      <Row gap="md">
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="Bank" size={24} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
            {formatPrice(4820)}
          </Text>
          <Text variant="bodySm" color="body">
            Sent to your bank account
          </Text>
        </View>
      </Row>
      <View style={{ marginTop: spacing.md }}>
        <Badge label="Paid" tone="success" icon="CheckCircle" />
      </View>
    </PropCard>
  );
}

function HoursProp() {
  const { colors } = useTheme();
  return (
    <PropCard>
      <Row gap="md" style={{ backgroundColor: colors.primary, borderRadius: radius.md, padding: spacing.base }}>
        <Icon name="Power" size={28} color={colors.onPrimary} weight="bold" />
        <View style={{ flex: 1 }}>
          <Text variant="displaySm" color="onPrimary">
            You are online
          </Text>
          <Text variant="bodySm" color="onPrimary">
            Tap to go offline
          </Text>
        </View>
      </Row>
      <Text variant="bodySm" color="body" style={{ marginTop: spacing.md }}>
        Online today: 3 h 40 min
      </Text>
    </PropCard>
  );
}

const SLIDES: { key: string; title: string; body: string; prop: () => ReactNode }[] = [
  { key: 'earn', title: 'Earn on every delivery', body: 'You see the payout before you accept. Customer tips are yours in full, and daily incentives add to it.', prop: () => <PayoutProp /> },
  { key: 'bank', title: 'Paid to your bank every week', body: `Earnings are settled weekly to your bank account. You can also withdraw any time once you have ${formatPrice(MIN_PAYOUT)}.`, prop: () => <BankProp /> },
  { key: 'hours', title: 'Work the hours you choose', body: 'Go online when you want to deliver and offline when you are done. There are no fixed shifts.', prop: () => <HoursProp /> },
];

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const chrome = useChrome();
  const router = useRouter();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const setIntroSeen = useLocalStore((s) => s.setIntroSeen);
  const last = index === SLIDES.length - 1;
  const heroHeight = Math.min(height * 0.46, 420);

  const finish = () => {
    setIntroSeen();
    router.push('/login');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar style="light" />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          if (i !== index) setIndex(i);
        }}
        scrollEventThrottle={64}
        style={{ flex: 1 }}
      >
        {SLIDES.map((slide, i) => (
          <View key={slide.key} style={{ width }} accessibilityLabel={`${i + 1} of ${SLIDES.length}`}>
            <View
              style={{
                height: heroHeight, backgroundColor: chrome.bg, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl,
                paddingTop: insets.top + spacing.xxl + spacing.base, paddingHorizontal: spacing.lg, justifyContent: 'center',
              }}
            >
              {slide.prop()}
            </View>
            <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.sm }}>
              <Text variant="displayXl" accessibilityRole="header">
                {slide.title}
              </Text>
              <Text variant="bodyMd" color="body">
                {slide.body}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <Row justify="space-between" style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.lg, right: spacing.sm }}>
        <Row gap="sm" accessibilityLabel="FreshlyHub Partner">
          <LogoMark size={28} color={chrome.fg} />
          <Text variant="titleMd" style={{ color: chrome.fg }}>
            FreshlyHub Partner
          </Text>
        </Row>
        <Tap onPress={finish} hitSlop={0} label={t('common.skip')} style={{ paddingHorizontal: spacing.base, height: TOUCH, justifyContent: 'center' }}>
          <Text variant="titleSm" style={{ color: chrome.fg, textDecorationLine: 'underline' }}>
            {t('common.skip')}
          </Text>
        </Tap>
      </Row>

      <View style={{ paddingHorizontal: spacing.lg, paddingBottom: Math.max(insets.bottom, spacing.base) + spacing.sm, paddingTop: spacing.base, gap: spacing.lg }}>
        <Row gap="xs" accessibilityLabel={`Step ${index + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <View key={s.key} style={{ height: 4, width: i === index ? 28 : 10, borderRadius: 2, backgroundColor: i === index ? colors.ink : colors.hairline }} />
          ))}
        </Row>
        <BigButton title={last ? 'Start earning' : t('common.next')} onPress={() => (last ? finish() : pager.current?.scrollTo({ x: width * (index + 1), animated: true }))} />
      </View>
    </View>
  );
}
